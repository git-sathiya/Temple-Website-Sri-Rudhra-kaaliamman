/**
 * Admin Portal logic for SRK-Amman Temple.
 * Uses Supabase Auth (email/password) so RLS allows authenticated reads
 * and generates 60-second Signed URLs for private bucket downloads.
 */
(function () {
    const TABLE_CONFIG = {
        bursary_applications: {
            label: 'Bursary Applications',
            columns: [
                { key: 'created_at', label: 'Submitted', format: formatDate },
                { key: 'applicant_name', label: 'Applicant' },
                { key: 'applicant_nric', label: 'NRIC' },
                { key: 'school_name', label: 'School' },
                { key: 'student_email', label: 'Email' },
            ],
            fileColumns: [
                { key: 'doc_birth_cert_url', label: 'Birth Cert' },
                { key: 'doc_exam_results_urls', label: 'Exam Results' },
                { key: 'doc_psle_url', label: 'PSLE' },
                { key: 'doc_o_level_urls', label: 'O-Level' },
                { key: 'doc_tertiary_url', label: 'Tertiary' },
                { key: 'doc_income_proof_urls', label: 'Income Proof' },
                { key: 'doc_other_urls', label: 'Other Docs' },
                { key: 'doc_endorsement_url', label: 'Endorsement' },
            ],
        },
        volunteers: {
            label: 'Volunteers',
            columns: [
                { key: 'created_at', label: 'Submitted', format: formatDate },
                { key: 'full_name', label: 'Full Name' },
                { key: 'phone', label: 'Phone' },
                { key: 'email', label: 'Email' },
                { key: 'commitment', label: 'Commitment' },
            ],
            fileColumns: [],
        },
        hall_bookings: {
            label: 'Hall Bookings',
            columns: [
                { key: 'created_at', label: 'Submitted', format: formatDate },
                { key: 'contact_name', label: 'Contact' },
                { key: 'contact_phone', label: 'Phone' },
                { key: 'event_date', label: 'Event Date' },
                { key: 'guest_count', label: 'Guests' },
            ],
            fileColumns: [],
        },
        navarathiri_bookings: {
            label: 'Navarathiri Bookings',
            columns: [
                { key: 'created_at', label: 'Submitted', format: formatDate },
                { key: 'group_name', label: 'Group / Artist' },
                { key: 'contact_name', label: 'Contact' },
                { key: 'contact_email', label: 'Email' },
                { key: 'duration', label: 'Duration' },
            ],
            fileColumns: [
                { key: 'sample_media_urls', label: 'Sample Media' },
            ],
        },
    };

    const cfg = window.SUPABASE_CONFIG;
    if (!cfg || !cfg.url || !cfg.publishableKey || !window.supabase) {
        alert('Missing Supabase configuration or SDK.');
        return;
    }

    const client = window.supabase.createClient(cfg.url, cfg.publishableKey);
    const bucket = cfg.storageBucket || 'temple-attachments';

    let activeTable = 'bursary_applications';
    let allRows = [];

    const loginSection = document.getElementById('loginSection');
    const dashboardSection = document.getElementById('dashboardSection');
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');
    const dashError = document.getElementById('dashError');
    const dashStatus = document.getElementById('dashStatus');
    const cleanupFrom = document.getElementById('cleanupFrom');
    const cleanupTo = document.getElementById('cleanupTo');
    const cleanupBtn = document.getElementById('cleanupBtn');
    const cleanupPreview = document.getElementById('cleanupPreview');
    const logoutBtn = document.getElementById('logoutBtn');
    const adminUserEmail = document.getElementById('adminUserEmail');
    const searchInput = document.getElementById('searchInput');
    const rowCountLabel = document.getElementById('rowCountLabel');
    const tableHead = document.getElementById('tableHead');
    const tableBody = document.getElementById('tableBody');
    const detailModal = document.getElementById('detailModal');
    const modalContent = document.getElementById('modalContent');

    function formatDate(iso) {
        if (!iso) return '—';
        return new Date(iso).toLocaleString('en-SG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    function showError(el, msg) {
        el.textContent = msg;
        el.style.display = msg ? 'block' : 'none';
    }

    async function downloadAttachment(path, btn) {
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Preparing...';
        try {
            const { data, error } = await client.storage.from(bucket).createSignedUrl(path, 60, {
                download: true,
            });
            if (error || !data || !data.signedUrl) {
                throw new Error(error ? error.message : 'Could not generate download link.');
            }
            window.open(data.signedUrl, '_blank', 'noopener');
        } catch (err) {
            showError(dashError, 'Download failed: ' + err.message);
        } finally {
            btn.disabled = false;
            btn.textContent = original;
        }
    }

    function collectFileButtons(row, fileColumns) {
        const items = [];
        for (const fc of fileColumns) {
            const val = row[fc.key];
            if (!val) continue;
            const paths = Array.isArray(val) ? val : [val];
            paths.forEach((p, idx) => {
                if (!p) return;
                const suffix = paths.length > 1 ? ` #${idx + 1}` : '';
                items.push({ label: `${fc.label}${suffix}`, path: p });
            });
        }
        return items;
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderTable() {
        const meta = TABLE_CONFIG[activeTable];
        const q = searchInput.value.trim().toLowerCase();
        const filtered = q
            ? allRows.filter((row) => JSON.stringify(row).toLowerCase().includes(q))
            : allRows;

        rowCountLabel.textContent = `${filtered.length} record${filtered.length === 1 ? '' : 's'}`;

        const hasFiles = meta.fileColumns.length > 0;
        tableHead.innerHTML =
            '<tr>' +
            meta.columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('') +
            (hasFiles ? '<th>Attachments</th>' : '') +
            '<th>Details</th></tr>';

        if (filtered.length === 0) {
            const colSpan = meta.columns.length + (hasFiles ? 2 : 1);
            tableBody.innerHTML = `<tr><td colspan="${colSpan}" class="muted">No records found.</td></tr>`;
            return;
        }

        tableBody.innerHTML = '';
        filtered.forEach((row) => {
            const tr = document.createElement('tr');
            meta.columns.forEach((col) => {
                const td = document.createElement('td');
                const raw = row[col.key];
                td.textContent = col.format ? col.format(raw) : raw ?? '—';
                tr.appendChild(td);
            });

            if (hasFiles) {
                const td = document.createElement('td');
                const files = collectFileButtons(row, meta.fileColumns);
                if (files.length === 0) {
                    td.innerHTML = '<span class="muted">None</span>';
                } else {
                    const wrap = document.createElement('div');
                    wrap.className = 'file-list';
                    files.forEach((f) => {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'admin-btn small';
                        btn.textContent = `Download ${f.label}`;
                        btn.addEventListener('click', () => downloadAttachment(f.path, btn));
                        wrap.appendChild(btn);
                    });
                    td.appendChild(wrap);
                }
                tr.appendChild(td);
            }

            const actionTd = document.createElement('td');
            const viewBtn = document.createElement('button');
            viewBtn.type = 'button';
            viewBtn.className = 'admin-btn secondary small';
            viewBtn.textContent = 'View';
            viewBtn.addEventListener('click', () => openDetails(row, meta));
            actionTd.appendChild(viewBtn);
            tr.appendChild(actionTd);

            tableBody.appendChild(tr);
        });
    }

    function openDetails(row, meta) {
        document.getElementById('modalTitle').textContent = `${meta.label} — Details`;
        modalContent.innerHTML = '';
        Object.entries(row).forEach(([key, value]) => {
            const kEl = document.createElement('div');
            kEl.className = 'detail-key';
            kEl.textContent = key;

            const vEl = document.createElement('div');
            vEl.textContent = Array.isArray(value) ? value.join(', ') : value ?? '—';

            modalContent.appendChild(kEl);
            modalContent.appendChild(vEl);
        });
        detailModal.classList.add('open');
    }

    async function loadActiveTable() {
        showError(dashError, '');
        showError(dashStatus, '');
        tableBody.innerHTML = '<tr><td colspan="6" class="muted">Loading...</td></tr>';
        const { data, error } = await client
            .from(activeTable)
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            showError(dashError, 'Failed to load records: ' + error.message);
            allRows = [];
            renderTable();
            return;
        }
        allRows = data || [];
        renderTable();
        updateCleanupPreview();
    }

    function getCleanupMatches() {
        const fromVal = cleanupFrom.value;
        const toVal = cleanupTo.value;
        if (!fromVal || !toVal || fromVal > toVal) {
            return { valid: false, fromVal, toVal, rows: [], filePaths: [] };
        }
        const startMs = new Date(`${fromVal}T00:00:00`).getTime();
        const endMs = new Date(`${toVal}T23:59:59.999`).getTime();
        const rows = allRows.filter((row) => {
            const t = new Date(row.created_at).getTime();
            return t >= startMs && t <= endMs;
        });
        const meta = TABLE_CONFIG[activeTable];
        const filePaths = [];
        rows.forEach((row) => {
            collectFileButtons(row, meta.fileColumns).forEach((f) => filePaths.push(f.path));
        });
        return { valid: true, fromVal, toVal, rows, filePaths };
    }

    function updateCleanupPreview() {
        const { valid, fromVal, toVal, rows, filePaths } = getCleanupMatches();
        if (!fromVal || !toVal) {
            cleanupPreview.style.display = 'none';
            cleanupPreview.textContent = '';
            return;
        }
        if (!valid) {
            cleanupPreview.style.display = 'block';
            cleanupPreview.textContent = 'Warning: "From" date cannot be after "To" date.';
            return;
        }
        cleanupPreview.style.display = 'block';
        if (rows.length === 0) {
            cleanupPreview.textContent = `0 records match ${fromVal} to ${toVal} in ${TABLE_CONFIG[activeTable].label}.`;
        } else {
            const fileNote =
                filePaths.length > 0
                    ? ` (and ${filePaths.length} attached file${filePaths.length === 1 ? '' : 's'})`
                    : '';
            cleanupPreview.textContent = `Warning: ${rows.length} record${rows.length === 1 ? '' : 's'}${fileNote} will be permanently deleted in this cleanup.`;
        }
    }

    function exportCsv() {
        if (allRows.length === 0) return;
        const headers = Object.keys(allRows[0]);
        const escapeCsv = (val) => {
            const str = Array.isArray(val) ? val.join('; ') : String(val ?? '');
            return '"' + str.replace(/"/g, '""') + '"';
        };
        const lines = [
            headers.join(','),
            ...allRows.map((row) => headers.map((h) => escapeCsv(row[h])).join(',')),
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeTable}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function setSignedInUI(user) {
        if (user) {
            loginSection.style.display = 'none';
            dashboardSection.style.display = 'block';
            logoutBtn.style.display = 'inline-block';
            adminUserEmail.textContent = user.email || '';
            loadActiveTable();
        } else {
            loginSection.style.display = 'block';
            dashboardSection.style.display = 'none';
            logoutBtn.style.display = 'none';
            adminUserEmail.textContent = '';
        }
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showError(loginError, '');
        const btn = document.getElementById('loginSubmitBtn');
        btn.disabled = true;
        btn.textContent = 'Signing in...';
        try {
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const { data, error } = await client.auth.signInWithPassword({ email, password });
            if (error) throw error;
            setSignedInUI(data.user);
        } catch (err) {
            showError(loginError, err.message || 'Sign in failed.');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Sign In';
        }
    });

    logoutBtn.addEventListener('click', async () => {
        await client.auth.signOut();
        setSignedInUI(null);
    });

    document.getElementById('tableTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('.tab-btn');
        if (!btn) return;
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeTable = btn.dataset.table;
        searchInput.value = '';
        loadActiveTable();
    });

    async function cleanupByDateRange() {
        showError(dashError, '');
        showError(dashStatus, '');

        const { valid, fromVal, toVal, rows: matchingRows, filePaths } = getCleanupMatches();
        if (!fromVal || !toVal) {
            showError(dashError, 'Please select both From and To dates for cleanup.');
            return;
        }
        if (!valid) {
            showError(dashError, '"From" date cannot be after "To" date.');
            return;
        }

        if (matchingRows.length === 0) {
            showError(dashError, `No records found in ${TABLE_CONFIG[activeTable].label} between ${fromVal} and ${toVal}.`);
            return;
        }

        const meta = TABLE_CONFIG[activeTable];

        const confirmed = window.confirm(
            `Permanently delete ${matchingRows.length} record(s) and ${filePaths.length} attached file(s) from "${meta.label}" (${fromVal} to ${toVal})?\n\nThis cannot be undone. Make sure you have exported CSV / downloaded files first.`
        );
        if (!confirmed) return;

        const originalText = cleanupBtn.textContent;
        cleanupBtn.disabled = true;
        cleanupBtn.textContent = 'Deleting...';

        try {
            if (filePaths.length > 0) {
                for (let i = 0; i < filePaths.length; i += 100) {
                    const batch = filePaths.slice(i, i + 100);
                    const { error: storageErr } = await client.storage.from(bucket).remove(batch);
                    if (storageErr) {
                        throw new Error(`Storage delete failed: ${storageErr.message}`);
                    }
                }
            }

            const ids = matchingRows.map((r) => r.id);
            const { error: dbErr } = await client.from(activeTable).delete().in('id', ids);
            if (dbErr) {
                throw new Error(`Database delete failed: ${dbErr.message}`);
            }

            await loadActiveTable();
            showError(
                dashStatus,
                `Deleted ${matchingRows.length} record(s) and ${filePaths.length} file(s) from ${meta.label}.`
            );
        } catch (err) {
            showError(dashError, err.message || 'Cleanup failed.');
        } finally {
            cleanupBtn.disabled = false;
            cleanupBtn.textContent = originalText;
        }
    }

    searchInput.addEventListener('input', renderTable);
    cleanupFrom.addEventListener('change', updateCleanupPreview);
    cleanupTo.addEventListener('change', updateCleanupPreview);
    document.getElementById('refreshBtn').addEventListener('click', loadActiveTable);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
    cleanupBtn.addEventListener('click', cleanupByDateRange);
    document.getElementById('closeModalBtn').addEventListener('click', () => {
        detailModal.classList.remove('open');
    });
    detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) detailModal.classList.remove('open');
    });

    client.auth.getSession().then(({ data }) => {
        setSignedInUI(data.session ? data.session.user : null);
    });
})();
