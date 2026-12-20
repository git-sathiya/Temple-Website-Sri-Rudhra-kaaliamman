/**
 * Shared Supabase client and form-submission helper for SRK-Amman Temple forms.
 * Requires:
 *   1. @supabase/supabase-js@2 (loaded from CDN)
 *   2. config.js (defining window.SUPABASE_CONFIG)
 */
(function () {
    const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per file

    function getConfig() {
        const cfg = window.SUPABASE_CONFIG;
        if (!cfg || !cfg.url || !cfg.publishableKey) {
            throw new Error(
                'Missing Supabase configuration. Ensure config.js is present (copy from config.example.js).'
            );
        }
        return {
            url: cfg.url,
            publishableKey: cfg.publishableKey,
            storageBucket: cfg.storageBucket || 'temple-attachments',
        };
    }

    let cachedClient = null;
    function getClient() {
        if (cachedClient) return cachedClient;
        if (!window.supabase || typeof window.supabase.createClient !== 'function') {
            throw new Error('Supabase SDK failed to load. Please check your internet connection.');
        }
        const { url, publishableKey } = getConfig();
        cachedClient = window.supabase.createClient(url, publishableKey);
        return cachedClient;
    }

    function sanitizeFilename(name) {
        return name.replace(/[^a-zA-Z0-9._-]/g, '_');
    }

    function createSubmissionId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }
        return Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    }

    async function uploadFileList(fileList, folderPath) {
        const files = Array.from(fileList || []);
        if (files.length === 0) return [];

        const client = getClient();
        const { storageBucket } = getConfig();
        const uploadedPaths = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (file.size > MAX_FILE_SIZE_BYTES) {
                throw new Error(
                    `"${file.name}" exceeds the 10 MB file size limit. Please upload a smaller file.`
                );
            }
            const path = `${folderPath}/${Date.now()}-${i}-${sanitizeFilename(file.name)}`;
            const { error } = await client.storage.from(storageBucket).upload(path, file, {
                cacheControl: '3600',
                upsert: false,
            });
            if (error) {
                throw new Error(`Failed to upload "${file.name}": ${error.message}`);
            }
            uploadedPaths.push(path);
        }

        return uploadedPaths;
    }

    function val(form, name) {
        const elements = form.elements[name];
        if (!elements) return null;
        // RadioNodeList or single element
        const raw = elements.value !== undefined ? elements.value : '';
        const trimmed = String(raw).trim();
        return trimmed === '' ? null : trimmed;
    }

    function checkedValues(form, name) {
        return Array.from(form.querySelectorAll(`input[name="${name}"]:checked`)).map(
            (el) => el.value
        );
    }

    function isChecked(form, name) {
        const el = form.elements[name];
        return Boolean(el && el.checked);
    }

    function getOrCreateErrorBanner(form) {
        let banner = document.getElementById('formErrorMsg');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'formErrorMsg';
            banner.setAttribute('role', 'alert');
            banner.style.cssText = [
                'display:none',
                'background:#fef2f2',
                'border:1px solid #fecaca',
                'color:#991b1b',
                'padding:14px 18px',
                'border-radius:8px',
                'margin-bottom:20px',
                'font-size:0.95rem',
                'line-height:1.5',
            ].join(';');
            form.parentNode.insertBefore(banner, form);
        }
        return banner;
    }

    function wireForm({ formId, table, storageFolder, fileFields = [], buildPayload, onReset }) {
        const form = document.getElementById(formId);
        if (!form) return;

        const successMsg = document.getElementById('successMsg');
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.textContent : 'Submit';

        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            const errorBanner = getOrCreateErrorBanner(form);
            errorBanner.style.display = 'none';
            errorBanner.textContent = '';
            if (successMsg) successMsg.classList.remove('show');

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Submitting... Please wait';
                submitBtn.style.opacity = '0.7';
                submitBtn.style.cursor = 'not-allowed';
            }

            try {
                const client = getClient();
                const submissionId = createSubmissionId();
                const uploadedFiles = {};

                for (const field of fileFields) {
                    const input = form.elements[field.inputName];
                    const paths = await uploadFileList(
                        input ? input.files : [],
                        `${storageFolder || table}/${submissionId}/${field.inputName}`
                    );
                    uploadedFiles[field.column] = field.multiple ? paths : paths[0] || null;
                }

                const payload = Object.assign({}, buildPayload(form, { val, checkedValues, isChecked }), uploadedFiles);
                const { error } = await client.from(table).insert([payload]);

                if (error) {
                    throw new Error(error.message || 'Database submission failed.');
                }

                if (successMsg) {
                    successMsg.classList.add('show');
                    successMsg.scrollIntoView({ behavior: 'smooth' });
                }
                form.reset();
                if (typeof onReset === 'function') onReset();
            } catch (err) {
                console.error('Form submission error:', err);
                errorBanner.textContent =
                    'Submission failed: ' +
                    (err && err.message ? err.message : 'Unexpected error. Please try again.');
                errorBanner.style.display = 'block';
                errorBanner.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                    submitBtn.style.opacity = '';
                    submitBtn.style.cursor = '';
                }
            }
        });
    }

    window.TempleSupabase = {
        wireForm,
        val,
        checkedValues,
        isChecked,
    };
})();
