# Sri Ruthra Kaliamman Temple Website — Operations Runbook

This document provides complete instructions, environment requirements, and commands to run, share, deploy, and manage the backend database for the **Sri Ruthra Kaliamman Temple Website**.

---

## 1. Environment Requirements

| Tool | Minimum Version | Check Command | Purpose |
|---|---|---|---|
| **macOS** | 12.0 (Monterey) or newer | `sw_vers` | Host operating system |
| **Python 3** | 3.8+ (comes pre-installed on macOS) | `python3 --version` | Zero-dependency local web server |
| **Node.js & npm** *(Optional)* | v18.0+ | `node -v` && `npm -v` | Alternative web server (`npx`) & CLI tools |
| **Git** | 2.30+ | `git --version` | Version control & deployment triggers |
| **Modern Browser** | Chrome, Safari, Firefox, Edge | — | Testing & preview |

---

## 2. Launching & Running the Website

### 2.1 Local MacBook (Development & Testing)

The website is built with clean HTML5, CSS3, and standard client-side JavaScript. There are no heavy build tools, Webpack, or compilers required.

#### Option A: Using Python 3 (Simplest & Built-in — Recommended)
Open your Terminal, navigate to the project directory, and run:
```bash
cd "/Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman Web"
python3 -m http.server 8080
```
Open your browser and navigate to:
👉 **`http://localhost:8080`**

*(Press `Ctrl + C` in Terminal to stop the server).*

#### Option B: Using Node.js (`npx`)
If you have Node.js installed and want automatic caching disabled during development:
```bash
npx http-server . -p 8080 -c-1
```
Open your browser and visit **`http://localhost:8080`**.

#### Option C: Antigravity IDE / VS Code "Live Server"
1. Open the project folder in your editor.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` and click **"Open with Live Server"**.
4. The site will open at `http://127.0.0.1:5500` with auto-reload whenever you save a file.

> [!NOTE]
> Avoid double-clicking `index.html` to open it as `file:///...`. Browsers enforce strict Cross-Origin (CORS) rules on `file://` URLs, which can break JavaScript dynamic imports, fonts, or future API calls. Always run a local HTTP server.

---

### 2.2 Remote Preview for Colleagues & Stakeholders

When you need colleagues or temple committee members to test the site and explore functionalities before it goes live, choose one of the following methods:

#### Method 1: Instant Tunnel (Zero-Deploy, Direct from MacBook)
You can securely expose your local MacBook server to the internet with a temporary HTTPS link.

- **Using Cloudflare Tunnel (Free, no account needed):**
  ```bash
  # If you have Homebrew installed:
  brew install cloudflare/cloudflare/cloudflared
  cloudflared tunnel --url http://localhost:8080
  ```
  *Output will display a temporary public URL like `https://random-words.trycloudflare.com` that anyone in the world can open on mobile or desktop.*

- **Using ngrok:**
  ```bash
  npx ngrok http 8080
  ```
  *Generates a secure HTTPS forwarding link for quick sharing.*

- **Using localtunnel:**
  ```bash
  npx localtunnel --port 8080
  ```

#### Method 2: Staging / Preview Deployment (Always Available, No MacBook Running)
Link your GitHub repository to a free hosting provider for instant previews on every commit:
- **Cloudflare Pages / Vercel / Netlify:**
  1. Push code to GitHub.
  2. Connect your repository to [Cloudflare Pages](https://pages.cloudflare.com/) or [Vercel](https://vercel.com/).
  3. Set Framework preset to **"None / Static HTML"** and build command to **empty** (or root `./`).
  4. Every branch and pull request automatically generates a live preview URL (e.g., `https://temple-staging.pages.dev`).

---

### 2.3 Making the Website Live for Public Users

To launch the website on the internet with 99.99% uptime, global CDN, and zero maintenance:

#### Recommended Architecture: Cloudflare Pages or Vercel (100% Free)
1. **GitHub Setup**: Ensure this repository is committed and pushed to GitHub:
   ```bash
   git add .
   git commit -m "Prepare production release"
   git push origin main
   ```
2. **Deploy on Cloudflare Pages (Recommended for Singapore & global speed):**
   - Log into [dash.cloudflare.com](https://dash.cloudflare.com/).
   - Navigate to **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
   - Select your repository `git-sathiya/Temple-Website-Sri-Rudhra-kaaliamman`.
   - Build settings:
     - **Build command**: *(Leave blank)*
     - **Build output directory**: `.` (or `/`)
   - Click **Save and Deploy**.
   - Your site is immediately live at `https://<your-project-name>.pages.dev`.

3. **Custom Domain & SSL Setup (`ruthrakaliamman.org` or similar):**
   - In Cloudflare Pages, go to **Custom Domains** → **Set up a domain**.
   - Enter your domain name (e.g., `www.ruthrakali.org.sg`).
   - If your domain DNS is managed on Cloudflare, it automatically provisions the DNS CNAME record and generates a **free SSL Certificate** with automatic renewal.
   - If using GoDaddy / Namecheap / SingNet: Add a `CNAME` record pointing `www` to `<your-project-name>.pages.dev`.

---

## 3. Database & Document / Attachment Storage Architecture

### 3.1 The Architectural Distinction: Form Data vs. Document Files

When users submit forms:
1. **Metadata / Records (Document Data)**: Form text fields (name, NRIC, contact, dates, choices, emergency contacts) are structured or semi-structured data.
2. **Binary Attachments (PDFs, Images, Audio, Video)**:
   - *Bursary*: Birth certificates, exam result slips, PSLE/O-level certificates, income statements, endorsement letters.
   - *Navarathiri*: Audio/video performance sample media.
   - *Hall Booking*: Event specifications/floor plans (if uploaded).

> [!WARNING]
> **Best Practice Rule:** Never store raw binary files directly inside database tables (such as base64 in MongoDB or bytea in SQL). This inflates database size, slows down queries, and degrades performance.
> **Correct Pattern:**
> 1. Upload the physical document file to an **Object Storage Bucket** (e.g., Supabase Storage / Cloudflare R2 / AWS S3).
> 2. The storage bucket returns a secured/signed file URL or storage path.
> 3. Save the form metadata along with the file URLs in your **Document/Record Database**.

---

### 3.2 Database Options Comparison (For <= 20,000 Records)

| Feature / Criteria | **Option 1: Supabase (Postgres + JSONB + Storage)** | **Option 2: Google Firebase (Firestore + Cloud Storage)** | **Option 3: MongoDB Atlas + Cloudflare R2** |
|---|---|---|---|
| **Data Model** | Relational + NoSQL Document (JSONB support) | Native NoSQL Document Store (Collections & Docs) | Native NoSQL Document Store (JSON/BSON) |
| **Attachment Storage** | Built-in **Supabase Storage** (S3-compatible) | Built-in **Firebase Cloud Storage** | Separate service needed (Cloudflare R2 or S3) |
| **Client-Side Direct Upload** | Built-in JS SDK with Row Level Security (RLS) | Built-in JS SDK with Security Rules | Requires backend server (Direct writes from browser are insecure) |
| **Free Tier Allowance** | **500MB DB (~200,000 records)** + **1GB File Storage** | **1GB DB (~150,000 records)** + **5GB File Storage** | 512MB DB only (Files must be hosted elsewhere) |
| **Estimated Monthly Cost** | **$0.00 / month (Free)** | **$0.00 / month (Free)** | $0.00 (M0 Free cluster) |
| **Singapore Region Latency** | **Ultra-Low (<15ms)** (`ap-southeast-1` AWS SG) | **Low (<20ms)** (`asia-southeast1` SG) | Low (~25ms) |
| **PDPA Security & Access** | Row Level Security (Public can insert, only Admin can read) | Firebase Security Rules | Requires custom API middleware |
| **Current Project Alignment** | **Already prepared:** `supabase-setup.sql` in repo | Needs custom rewrite of client logic | Needs a backend Node/Express server |

---

## 4. Recommended Database Solution: Supabase (PostgreSQL + JSONB + Storage)

For the temple's requirements (maximum 20,000 records, secure attachments, Singapore low-latency, and zero server maintenance), **Supabase** is the top recommendation.

### Why it is ideal:
1. **Low Latency in Singapore**: The database and storage buckets can be provisioned in the AWS Singapore (`ap-southeast-1`) region.
2. **PDPA / NRIC Security**: SingPass/NRIC and income documents are sensitive. Supabase uses **Row-Level Security (RLS)**:
   - *Public visitors*: Allowed **ONLY to INSERT** (submit forms and upload files). They can never query or read other applicants' data.
   - *Temple Administrators*: Authenticated via Supabase Auth to view, filter, download, and export applications to Excel/CSV.
3. **Zero Maintenance**: No servers to patch, backup, or maintain.
4. **Document Store Capability**: PostgreSQL natively supports `JSONB` columns, providing identical flexibility to MongoDB while retaining relational integrity.

---

## 5. Step-by-Step Implementation Guide for Database & Attachments

### Step 1: Create Supabase Project
1. Go to [https://supabase.com/](https://supabase.com/) and sign up.
2. Click **New Project**:
   - **Name**: `SRK-Temple-Production`
   - **Database Password**: Generate and store securely.
   - **Region**: Select **Singapore (ap-southeast-1)**.
   - **Pricing Plan**: Free Tier.

### Step 2: Initialize Database Tables
1. Open the project dashboard in Supabase.
2. Click on the **SQL Editor** icon in the left menu.
3. Paste the contents of `supabase-setup.sql` from your project folder.
4. Click **Run**. All 4 tables (`volunteers`, `hall_bookings`, `navarathiri_bookings`, `bursary_applications`) will be created with indexing and RLS.

### Step 3: Create Storage Bucket for Attachments
1. In the Supabase dashboard, click on **Storage** in the left navigation.
2. Click **New Bucket**:
   - **Name**: `temple-attachments`
   - **Public bucket**: Toggle **OFF** (Keep it private so public users cannot browse files directly without permission).
3. Under **Storage Policies**, add the following policies:
   - **Allow Public Uploads (INSERT)**:
     - Target role: `anon` (public)
     - Allowed operation: `INSERT`
     - Check expression: `bucket_id = 'temple-attachments'`
   - **Allow Admin Read/Download (SELECT)**:
     - Target role: `authenticated`
     - Allowed operation: `SELECT`
     - Policy: `bucket_id = 'temple-attachments' AND auth.role() = 'authenticated'`

### Step 4: Connecting the Frontend Forms (Example for Bursary & Navarathiri)
In your HTML files, include the Supabase CDN in the `<head>`:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
  const SUPABASE_URL = "https://your-project-ref.supabase.co";
  const SUPABASE_ANON_KEY = "your-public-anon-key";
  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
</script>
```

When an applicant submits files (e.g. Bursary):
```javascript
// 1. Upload attachment to Storage Bucket
async function uploadFile(file, folder) {
  if (!file) return null;
  const fileName = `${folder}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
  const { data, error } = await supabase.storage
    .from('temple-attachments')
    .upload(fileName, file);

  if (error) throw error;
  return data.path; // Return the path in bucket
}

// 2. Insert form record with file references
async function handleBursarySubmit(event) {
  event.preventDefault();
  const birthCertFile = document.querySelector('input[name="docBirthCert"]').files[0];
  
  // Upload document first
  const birthCertPath = await uploadFile(birthCertFile, 'bursary/birth_certs');

  // Insert into bursary_applications
  const { data, error } = await supabase
    .from('bursary_applications')
    .insert([{
      applicant_name: document.getElementById('applicantName').value,
      applicant_nric: document.getElementById('applicantNric').value,
      doc_birth_cert_url: birthCertPath,
      // ... other fields
    }]);
    
  if (!error) {
    alert("Application submitted successfully!");
  }
}
```

---

## 6. Summary Checklist

- [ ] Run locally with `python3 -m http.server 8080`
- [ ] Share temporary link with colleagues via `cloudflared tunnel --url http://localhost:8080`
- [ ] Deploy live to Cloudflare Pages connected to GitHub
- [ ] Set up custom domain and DNS CNAME
- [ ] Provision Supabase in Singapore region (`ap-southeast-1`)
- [ ] Create `temple-attachments` private bucket with insert-only policy for public
- [ ] Link Supabase credentials to frontend JavaScript forms
