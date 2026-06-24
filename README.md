# Sri Ruthra Kaliamman Temple Website

A clean, modern, and responsive website built for the **Sri Ruthra Kaliamman Temple**. The site features detailed information about the temple, its community programs, and includes interactive forms for volunteers, bursary applications, hall bookings, and Navarathiri performance bookings.

---

## 🚀 Originating Point & Project Structure

If you are a developer looking at this codebase for the first time, start with:

1. **[index.html](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/index.html)**: The main landing page and entry point of the application. It acts as the navigation hub, linking to all sub-pages and styling assets.
2. **[temple.css](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/temple.css)**: The global stylesheet containing the visual design system, including typography, standard layout variables (colors, fonts), and responsive utility classes.

### Sub-pages & Booking Forms:
- **[hall-booking.html](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/hall-booking.html)**: Interactive request form for booking the temple's wedding and event hall.
- **[navarathiri-booking.html](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/navarathiri-booking.html)**: Application form for artists/groups wishing to perform during the 9-day Navarathiri festival.
- **[volunteer.html](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/volunteer.html)**: Registration form for joining the temple's volunteer crew.
- **[bursary-application.html](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/bursary-application.html)**: Multi-section application form for student bursaries.

---

## 💻 How to Launch the Site on Your Laptop

Since the project is built using standard HTML5 and CSS3, you do not need complex compilation steps. You can run it on your macOS personal laptop using any of the following methods:

### Method 1: Using Python (Simplest & Recommended)
macOS comes with Python or has easy access to it. Open your Terminal, navigate to the project directory, and run:
```bash
# Start a local development server on port 8000
python3 -m http.server 8000
```
Then, open your web browser and navigate to:
👉 **[http://localhost:8000](http://localhost:8000)**

### Method 2: Using Node.js (npx)
If you have Node.js installed, you can launch a local server without globally installing any packages:
```bash
# Run a quick HTTP server
npx http-server . -p 8000
```
Then, open your web browser and navigate to:
👉 **[http://localhost:8000](http://localhost:8000)**

### Method 3: Live Server Extension (VS Code)
If you are using Visual Studio Code:
1. Open the project folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Click the **Go Live** button in the status bar at the bottom right, or right-click `index.html` and select **Open with Live Server**.

### Method 4: Double-Click (Offline File)
You can directly double-click the `index.html` file in Finder. It will open in your default browser (using the `file://` protocol). 
*Note: Some browser security rules (CORS) might restrict certain asynchronous JavaScript resources when opened via `file://`. Using Methods 1, 2, or 3 is recommended for testing all interactive components.*

---

## 📝 Booking Forms & Database Architecture

The website includes four active forms (`volunteerForm`, `bursaryForm`, `hallForm`, and `navForm`). In their current state, these forms use **client-side Javascript** to validate input and simulate success upon submission. 

To transition the site to a live environment and support storage of booking data (with a maximum expected active load of **25,000 records**), a backend storage system is required.

### Recommended Backend Solutions for <= 25,000 Records:

For a volume of up to 25,000 records, the following lightweight architectures are recommended:

#### 1. Serverless / BaaS (Supabase) — *Easiest Setup*
- **Why**: You can read and write data directly from frontend Javascript using secure APIs without configuring or hosting a dedicated backend server.
- **Scale**: The free tier of Supabase accommodates up to 50,000 records and 1GB of database storage, making it completely free and highly reliable for this project.
- **Project SQL Script**: We have included the database schema script **[supabase-setup.sql](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/supabase-setup.sql)** in the root folder. It defines the tables, indexes, Row Level Security (RLS) policies, and public access rights for all booking pages.

##### 🛠️ How to Create & Configure Your Supabase Database:
1. **Create a Supabase Account & Project**:
   - Go to [Supabase](https://supabase.com/) and sign in.
   - Click **New Project** and select/create your organization.
   - Name your project (e.g., `SRK-Amman Temple Web`), set a secure Database Password, choose a hosting region closest to your audience (e.g., Singapore for Singapore temples), and select the Free tier. Click **Create new project**.

2. **Initialize Database Tables (Using the Setup Script)**:
   - Wait for the project instance to be provisioned (usually takes 1–2 minutes).
   - In the left sidebar dashboard, click on the **SQL Editor** tab (represented by a `SQL` icon).
   - Click **New Query** to open a blank editor.
   - Open the **[supabase-setup.sql](file:///Users/sathiya/Library/CloudStorage/OneDrive-Personal/101-Labs/SRK-Amman%20Web/supabase-setup.sql)** file from this project repository, copy its entire contents, and paste it into the Supabase SQL editor.
   - Click the **Run** button (or press `Ctrl+Enter` / `Cmd+Enter`).
   - You should see a success message (`Success. No rows returned.`). In the **Table Editor** sidebar tab, you will now see 4 newly created tables: `volunteers`, `bursary_applications`, `hall_bookings`, and `navarathiri_bookings`.

3. **Get API Credentials**:
   - Go to **Project Settings** (gear icon in bottom left) -> **API**.
   - Copy the following values to configure your client application:
     * **Project URL** (e.g., `https://xxxxxx.supabase.co`)
     * **Project API anon key** (public API key)

4. **Connect the HTML Frontend Forms to Supabase**:
   - Add the Supabase JS SDK client library in the `<head>` of your HTML files:
     ```html
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     ```
   - In your `<script>` logic, initialize the Supabase client:
     ```javascript
     const supabaseUrl = 'YOUR_SUPABASE_URL';
     const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
     const supabase = supabase.createClient(supabaseUrl, supabaseKey);
     ```
   - Change your form event listener logic to insert the values:
     ```javascript
     document.getElementById('navForm').addEventListener('submit', async function (e) {
         e.preventDefault();
         const formData = new FormData(this);
         
         // Extract values (handle array check fields appropriately)
         const payload = {
             group_name: formData.get('groupName'),
             contact_name: formData.get('contactName'),
             contact_phone: formData.get('contactPhone'),
             contact_email: formData.get('contactEmail'),
             num_performers: parseInt(formData.get('numPerformers')),
             performance_types: formData.getAll('performanceType'),
             other_performance: formData.get('otherPerformance'),
             performance_title: formData.get('performanceTitle'),
             duration: formData.get('duration'),
             preferred_days: formData.getAll('preferredDay'),
             equipment: formData.getAll('equipment'),
             equipment_other: formData.get('equipmentOther'),
             bio: formData.get('bio'),
             portfolio_link: formData.get('portfolioLink'),
             declaration: formData.get('declaration') === 'on'
         };

         const { data, error } = await supabase
             .from('navarathiri_bookings')
             .insert([payload]);

         if (error) {
             alert('Error submitting application: ' + error.message);
         } else {
             document.getElementById('successMsg').classList.add('show');
             document.getElementById('successMsg').scrollIntoView({ behavior: 'smooth' });
             this.reset();
         }
     });
     ```

#### 2. Node.js (Express) + SQLite Database — *Self-Hosted & Standard*
- **Why**: SQLite is a file-based SQL database that is zero-config, serverless, and extremely fast. It can easily handle millions of rows and is highly optimized. A lightweight Express server can handle the routing and store the data file locally.
- **Scale**: Perfect for 25,000 records; it will generate a database file of only a few megabytes.
- **Structure**:
  ```text
  SRK-Amman Web/
  ├── server.js            # Node/Express backend routing
  ├── database.db          # SQLite local database file
  ├── public/              # Static frontend assets (index.html, temple.css, etc.)
  ```

#### 3. Google Sheets API / Apps Script — *Easy Admin Access*
- **Why**: If the temple administrative staff prefers a familiar spreadsheet-like interface to view applications without logging into a technical dashboard.
- **Integration**: Send form submissions to a Google Sheets endpoint.
- **Scale**: Google Sheets supports up to 10 million cells (approx. 500,000 rows for simple tables), which fits 25,000 records perfectly.
