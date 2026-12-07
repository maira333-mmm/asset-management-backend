<div align="center">

<h1>📦 Asset Management System - Backend API</h1>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=22&duration=3000&pause=1000&color=FF6B9D&center=true&vCenter=true&width=800&lines=Node.js+%2B+Express+%2B+PostgreSQL+Backend;4-Tier+Role-Based+Access+Control+%28RBAC%29;Dockerized+Asset+%26+Fine+Management+API;Multi-Level+Approval+%26+Return+Workflows" alt="Typing SVG" />

<h3>🛡️ Enterprise Backend Architecture &amp; Lifecycle API</h3>

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger"/>
</p>

</div>

<hr/>

<h2>📖 Overview</h2>

<p>
A complete, production-ready <strong>Backend API</strong> for an enterprise <strong>Asset Management System</strong>.
</p>

<p>
Built with <strong>Node.js</strong>, <strong>Express</strong>, and <strong>PostgreSQL</strong>, fully dockerized for seamless deployment, and engineered with a strict <strong>4-tier Role-Based Access Control (RBAC)</strong> architecture covering asset requests, escalations, provisioning, return inspections, and damage fines.
</p>

<h3>💡 Architecture Philosophy</h3>

<blockquote>
  <strong>Strict Role Boundaries → Traceable State Transitions → Automated Inventory Sync → Audit-Ready Records</strong>
</blockquote>

<hr/>

<h2>🚀 Technologies Used</h2>

<div align="center">

<h3>⚙️ Backend &amp; Database Stack</h3>

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Bcrypt.js-003B57?style=for-the-badge&logo=auth0&logoColor=white" alt="Bcrypt.js"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger"/>
</p>

</div>

<hr/>

<h2>👥 User Roles &amp; Permissions</h2>

<p>The system operates on a strict <strong>4-tier role hierarchy</strong>. Each role has dedicated privileges and workflow responsibilities:</p>

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>👑 1. Admin (Super User)</h3>
      <p>Complete authority over the system.</p>
      <ul>
        <li>✅ Full <strong>CRUD</strong> on Assets, Categories, Vendors &amp; Locations</li>
        <li>✅ Create, suspend, or activate Employees &amp; Managers</li>
        <li>✅ Assign assets directly to employees</li>
        <li>✅ Approve or reject requests forwarded by Reporting Manager</li>
        <li>✅ Create a new asset &amp; auto-assign when unavailable</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🎯 2. Reporting Manager (RM) (Department Head)</h3>
      <p>Manages specific departments (e.g., IT, Sales).</p>
      <ul>
        <li>✅ Approve or reject asset requests forwarded by Managers</li>
        <li>✅ Escalate (<code>admin_asset_request</code>) to Admin when out of stock</li>
        <li>✅ Accept returns, inspect damage &amp; apply fines to employees</li>
        <li>✅ <strong>Cannot</strong> make self-requests (only <strong>Managers</strong> can)</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>👔 3. Manager (Team Lead)</h3>
      <p>Manages a team of employees.</p>
      <ul>
        <li>✅ Approve or reject asset requests raised by direct team members</li>
        <li>✅ Request assets for self (auto-approved &amp; routed to RM)</li>
        <li>✅ Review return requests and forward to Reporting Manager</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>👤 4. Employee</h3>
      <p>End-user requesting and using company assets.</p>
      <ul>
        <li>✅ Raise requests for assets (e.g., Laptops, Chairs)</li>
        <li>✅ View assigned assets and initiate return requests</li>
        <li>✅ View applied fines and complete fine payments</li>
      </ul>
    </td>
  </tr>
</table>

<hr/>

<h2>🔄 System Workflow (How It Works)</h2>

<h3>1️⃣ Asset Request Flow</h3>

<pre><code>Employee Raises Request (Pending)
        │
        ▼
Manager Reviews Request
   ├── ❌ Rejected ──────► Status: Rejected (Employee Notified)
   └── ✅ Approved ──────► Status: Approved_By_Manager ──► Forwarded to RM
                                                               │
                                                               ▼
                                                    RM Checks Dept Inventory
                                                       ├── ✅ Available ────► Status: Approved_By_RM (Assigned &amp; Done)
                                                       └── ❌ Unavailable ─► Escalates admin_asset_request (Pending Admin)
                                                                                     │
                                                                                     ▼
                                                                           Admin Processes Request
                                                                              ├── Create New Asset &amp; Auto-Assign
                                                                              └── Assign from Central Pool
                                                                                     │
                                                                                     ▼
                                                                         Status: Approved_by_Admin</code></pre>

<ul>
  <li><strong>Step 1: Employee Requests</strong> — An Employee requests an asset; status is marked as <code>Pending</code>.</li>
  <li><strong>Step 2: Manager Approval</strong> — The Manager reviews the request:
    <ul>
      <li>❌ If <strong>Rejected</strong>, status changes to <code>Rejected</code> and the employee is notified.</li>
      <li>✅ If <strong>Approved</strong>, status changes to <code>Approved_By_Manager</code> and forwards to the Reporting Manager (RM).</li>
    </ul>
  </li>
  <li><strong>Step 3: RM Processing</strong> — The RM checks department inventory:
    <ul>
      <li>✅ If <strong>Asset is Available</strong>, RM approves (<code>Approved_By_RM</code>), assigns the asset, and completes the request.</li>
      <li>❌ If <strong>Asset is NOT Available</strong>, RM forwards an <code>admin_asset_request</code> to the Admin (<code>Pending Admin</code>).</li>
    </ul>
  </li>
  <li><strong>Step 4: Admin Processing</strong> — The Admin views the forwarded request, <strong>creates a new asset</strong> if needed or assigns from the central pool, auto-assigns to the requestor, and updates status to <code>Approved_by_Admin</code>.</li>
  <li><em>(Note: Only Managers can request assets for themselves—these are auto-approved by the system and sent directly to the RM for fulfillment. Reporting Managers cannot make self-requests.)</em></li>
</ul>

<br/>

<h3>2️⃣ Asset Return &amp; Fine Flow</h3>

<pre><code>Employee Requests Return (Good / Damaged / Needs Repair)
        │
        ▼
Manager Reviews &amp; Forwards to RM
        │
        ▼
RM Inspects Asset Condition
   ├── ✅ Good ─────► Return Accepted ──► Asset Marked Available
   └── ⚠️ Damaged ──► Fine Applied (e.g., Rs. 5000) ──► Status: Approved_By_RM
                                                               │
                                                               ▼
                                                    Employee Pays Fine
                                                               │
                                                               ▼
                                                    Status: Completed</code></pre>

<ul>
  <li><strong>Step 1: Employee Return</strong> — Employee requests to return an assigned asset and specifies condition (<code>Good</code>, <code>Damaged</code>, <code>Needs Repair</code>).</li>
  <li><strong>Step 2: Manager Review</strong> — Manager reviews the return request and forwards it to the Reporting Manager.</li>
  <li><strong>Step 3: RM &amp; Fine Application</strong> — Reporting Manager has final inspection authority:
    <ul>
      <li>✅ If <strong>Good</strong>, RM accepts the return and marks the asset <code>Available</code> in inventory.</li>
      <li>⚠️ If <strong>Damaged</strong>, RM applies a <strong>Fine Amount</strong> (e.g., <code>Rs. 5000</code>) and updates status to <code>Approved_By_RM</code>.</li>
    </ul>
  </li>
  <li><strong>Step 4: Fine Payment</strong> — Employee logs in, views the assigned fine, and clicks <strong>Pay Fine</strong>, changing the return status to <code>Completed</code>.</li>
</ul>

<hr/>

<h2>🗄️ Database Architecture</h2>

<p>The database is relational and uses <strong>UUIDs</strong> for primary keys across all core entities[cite: 1].</p>

<div align="center">

<table>
  <thead>
    <tr>
      <th align="left">Table Name</th>
      <th align="left">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>users &amp; employees</code></td>
      <td>Stores authentication and employee details; <code>manager_id</code> and <code>reporting_manager_id</code> define hierarchy</td>
    </tr>
    <tr>
      <td><code>asset_requests</code></td>
      <td>Tracks employee requests, status transitions, <code>manager_comment</code>, and <code>rm_comment</code></td>
    </tr>
    <tr>
      <td><code>admin_asset_requests</code></td>
      <td>Stores requests escalated to the Admin by the Reporting Manager</td>
    </tr>
    <tr>
      <td><code>assets</code></td>
      <td>Central inventory tracking asset tags, serial numbers, and availability (<code>Available</code>, <code>Assigned</code>, <code>Under Maintenance</code>)</td>
    </tr>
    <tr>
      <td><code>asset_assignments</code></td>
      <td>Records asset-to-employee assignments and who approved each assignment</td>
    </tr>
    <tr>
      <td><code>asset_returns</code></td>
      <td>Tracks return requests, reported conditions, and <code>fine_amount</code></td>
    </tr>
    <tr>
      <td><code>fines</code></td>
      <td>Stores specific fines issued by managers/RMs and payment tracking</td>
    </tr>
    <tr>
      <td><code>asset_categories, vendors, locations, departments</code></td>
      <td>Normalized lookup and organizational reference tables[cite: 1]</td>
    </tr>
  </tbody>
</table>

</div>

<hr/>

<h2>📁 Folder Structure</h2>

<pre><code>asset-management-backend/
├── config/             # Database connection setup
├── controllers/        # Business logic for APIs
├── db/                 
│   └── init.sql        # PostgreSQL schema &amp; dummy data
├── middleware/         # JWT Auth &amp; Role verification
├── routes/             # Express API routes (assets, requests, returns, etc.)
├── .env                # Environment variables (Ignored in Git)
├── Dockerfile          # Docker image for Node.js backend
├── docker-compose.yml  # Orchestrates Node.js + PostgreSQL
├── server.js           # Entry point
└── README.md           # Project Documentation</code></pre>

<hr/>

<h2>🛠️ Installation &amp; Setup (Dockerized)</h2>

<p>To run this backend locally, ensure <strong>Docker</strong> is installed on your machine.</p>

<h3>1️⃣ Clone the Repository</h3>

<pre><code class="language-bash">git clone https://github.com/maira333-mmm/asset-management-backend.git
cd asset-management-backend</code></pre>

<h3>2️⃣ Environment Variables</h3>

<p>Create a <code>.env</code> file in the root directory and configure the following variables:</p>

<pre><code class="language-env">PORT=5000
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=db
DB_PORT=5432
DB_NAME=asset_management_db
JWT_SECRET=your_super_secret_jwt_key</code></pre>

<h3>3️⃣ Run with Docker Compose</h3>

<pre><code class="language-bash">docker-compose up --build</code></pre>

<blockquote>
  Automatically creates the <strong>PostgreSQL</strong> database, executes <code>init.sql</code> to populate dummy data, and starts the <strong>Node.js</strong> server.
</blockquote>

<h3>4️⃣ Access the API</h3>

<ul>
  <li><strong>API Base URL:</strong> <code>http://localhost:5000/api</code></li>
  <li><strong>Swagger Documentation:</strong> <code>http://localhost:5000/api-docs</code> <em>(when Swagger is enabled)</em></li>
</ul>

<hr/>

<div align="center">

<h2>🌟 Developed by Maira Alam</h2>

<h3>Backend Developer Intern</h3>

<p>
  <a href="https://github.com/maira333-mmm">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/>
  </a>
  <a href="https://www.linkedin.com/in/maira-a-48699630b/">
    <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"/>
  </a>
</p>

<br/>

<p>⭐ <strong>If you like this project, don't forget to star this repository!</strong></p>

<br/>

<p>❤️ <strong>Made with passion by Maira Alam</strong></p>

</div>
