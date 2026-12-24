 <div align="center">

<h1>📦 Asset Management System - Backend API</h1>

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger"/>
</p>

<h3>Enterprise Asset Management System with Role-Based Access Control</h3>

<p>
  A comprehensive Backend API designed to manage organizational assets, employee requests, departmental inventory, procurement, financial approvals, assignments, returns, and fines.
</p>

<p>
  Built using <b>Node.js, Express.js, and PostgreSQL</b>, with Docker-based deployment and a multi-role RBAC architecture.
</p>

</div>

---

<div>

<h2>🚀 Technologies Used</h2>

<ul>
  <li>⚡ <b>Node.js</b> - Runtime Environment</li>
  <li>🛣️ <b>Express.js</b> - Backend Framework</li>
  <li>🐘 <b>PostgreSQL</b> - Relational Database</li>
  <li>🔐 <b>JWT</b> - Authentication & Authorization</li>
  <li>🔑 <b>Bcrypt.js</b> - Password Hashing</li>
  <li>🐳 <b>Docker & Docker Compose</b> - Containerization</li>
  <li>📖 <b>Swagger UI</b> - API Documentation</li>
</ul>

</div>

---

<div>

<h2>👥 User Roles & Permissions</h2>

<p>
  The system implements seven distinct user roles. Each role has specific permissions, responsibilities, and access restrictions.
</p>

<h3>👑 1. Super Admin (System Administrator)</h3>

<p>Has complete administrative authority across the organization.</p>

<ul>
  <li>Manage users and employees.</li>
  <li>Perform CRUD operations on assets, categories, vendors, locations, and departments.</li>
  <li>View and manage assets across all departments.</li>
  <li>Monitor asset requests, assignments, and returns.</li>
  <li>Access organization-wide inventory information.</li>
</ul>

<h3>🏢 2. Asset Admin (Department Head)</h3>

<p>Manages assets within their assigned department, including IT, HR, Finance, Sales, Operations, and Procurement.</p>

<ul>
  <li>View departmental assets and available inventory.</li>
  <li>Review requests approved by Managers.</li>
  <li>Check departmental stock availability.</li>
  <li>Assign available assets to employees.</li>
  <li>Forward requests to Procurement when stock is unavailable.</li>
  <li>Receive and register newly purchased assets.</li>
  <li>Inspect returned assets and update their conditions.</li>
  <li>Apply fines when applicable.</li>
</ul>

<h3>🎯 3. Manager (Reporting Manager)</h3>

<p>Manages employees and asset requests within their assigned team.</p>

<ul>
  <li>View requests submitted by direct team members.</li>
  <li>Approve or reject employee asset requests.</li>
  <li>Provide approval comments and rejection reasons.</li>
  <li>Forward approved requests to Asset Admin.</li>
  <li>Submit personal asset requests.</li>
  <li>Personal requests are automatically forwarded to Asset Admin without self-approval.</li>
</ul>

<h3>👤 4. Employee</h3>

<p>Manages personal asset requests and assigned assets.</p>

<ul>
  <li>Submit new asset requests.</li>
  <li>Select asset categories and provide request reasons.</li>
  <li>Track request statuses.</li>
  <li>View assigned assets.</li>
  <li>Confirm receipt of assigned assets.</li>
  <li>Submit asset return requests.</li>
  <li>Specify asset condition and return reason.</li>
  <li>View return history and applicable fines.</li>
  <li>Pay outstanding fines.</li>
</ul>

<h3>🛒 5. Procurement Officer</h3>

<p>Handles purchasing requests when departmental inventory is unavailable.</p>

<ul>
  <li>View requests forwarded by Asset Admin.</li>
  <li>Collect vendor quotations.</li>
  <li>Enter estimated procurement costs.</li>
  <li>Forward estimates to Finance.</li>
  <li>View financially approved purchase requests.</li>
  <li>Select vendors and place purchase orders.</li>
</ul>

<h3>💰 6. Finance Manager</h3>

<p>Reviews procurement estimates and evaluates budget requirements.</p>

<ul>
  <li>View requests awaiting financial review.</li>
  <li>Review estimated procurement costs.</li>
  <li>Add financial approval comments.</li>
  <li>Approve requests costing up to Rs. 50,000.</li>
  <li>Forward requests exceeding Rs. 50,000 to Senior Management.</li>
  <li>Reject requests when necessary.</li>
</ul>

<h3>🏛️ 7. Senior Management</h3>

<p>Handles high-value procurement approvals.</p>

<ul>
  <li>View requests forwarded by Finance.</li>
  <li>Review requests exceeding Rs. 50,000.</li>
  <li>Approve or reject high-value purchase requests.</li>
  <li>Forward approved requests to Procurement.</li>
</ul>

</div>

---

<div>

<h2>🔄 System Workflow (How It Works)</h2>

<h3>1. Employee Asset Request</h3>

<p><b>Step 1 - Employee Requests an Asset</b></p>

<ul>
  <li>Employee logs into the Employee Dashboard.</li>
  <li>Selects an asset category.</li>
  <li>Provides a request reason.</li>
  <li>Submits the request.</li>
</ul>

<p><b>Initial Status:</b> <code>Pending</code></p>

<h3>2. Manager Approval</h3>

<p>The Manager reviews the employee's request.</p>

<ul>
  <li>❌ <b>Reject:</b> Status changes to <code>Rejected</code> and the employee is notified.</li>
  <li>✅ <b>Approve:</b> Status changes to <code>Approved_By_Manager</code> and the request is forwarded to Asset Admin.</li>
</ul>

<p><b>Manager Self-Request:</b></p>

<p>
  When a Manager requests an asset for themselves, the system automatically forwards the request to Asset Admin without requiring self-approval.
</p>

<p><b>Status:</b> <code>Approved_By_Manager</code></p>

<h3>3. Asset Admin - Stock Verification</h3>

<p>The Asset Admin checks the requested asset's availability within their department.</p>

<p><b>✅ If Stock Is Available:</b></p>

<ul>
  <li>Select an available departmental asset.</li>
  <li>Approve and assign the asset.</li>
  <li>Request status becomes <code>Assigned</code>.</li>
</ul>

<p><b>❌ If Stock Is Unavailable:</b></p>

<ul>
  <li>Forward the request to Procurement.</li>
  <li>Request status becomes <code>Pending_Procurement</code>.</li>
</ul>

<p><i>Note: Asset Admin does not reject requests during the stock verification stage.</i></p>

<h3>4. Procurement - Collect Quotations</h3>

<p>The Procurement Officer receives requests with status <code>Pending_Procurement</code>.</p>

<ul>
  <li>Collect vendor quotations.</li>
  <li>Enter the estimated procurement cost.</li>
  <li>Add relevant comments.</li>
  <li>Forward the request to Finance.</li>
</ul>

<p><b>Status:</b> <code>Pending_Finance</code></p>

<p>The estimated cost is stored in the <code>asset_requests</code> table.</p>

<h3>5. Finance - Budget Approval</h3>

<p>The Finance Manager reviews the procurement estimate.</p>

<p><b>Financial Approval Threshold: Rs. 50,000</b></p>

<table>
  <thead>
    <tr>
      <th>Estimated Cost</th>
      <th>Action</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Up to Rs. 50,000</td>
      <td>Finance approves</td>
      <td><code>Approved_to_Buy</code></td>
    </tr>
    <tr>
      <td>Above Rs. 50,000</td>
      <td>Forward to Senior Management</td>
      <td><code>Pending_Senior_Management</code></td>
    </tr>
  </tbody>
</table>

<p>Finance can also reject the request.</p>

<h3>6. Senior Management - High-Value Approval</h3>

<p>Requests exceeding Rs. 50,000 are forwarded to Senior Management.</p>

<ul>
  <li>✅ <b>Approve:</b> Status changes to <code>Approved_to_Buy</code>.</li>
  <li>❌ <b>Reject:</b> Status changes to <code>Rejected</code>.</li>
</ul>

<h3>7. Procurement - Place Order</h3>

<p>Procurement receives requests with status <code>Approved_to_Buy</code>.</p>

<ul>
  <li>Select a vendor.</li>
  <li>Add order comments.</li>
  <li>Place the purchase order.</li>
</ul>

<p><b>Status:</b> <code>Ordered</code></p>

<h3>8. Asset Admin - Receive & Register</h3>

<p>After delivery, Asset Admin completes the asset registration form.</p>

<ul>
  <li>Asset Tag - Auto-generated and editable.</li>
  <li>Serial Number - Auto-generated.</li>
  <li>Purchase Date - Defaults to today.</li>
  <li>Vendor - Prefilled from purchase order.</li>
  <li>Location - Selected from available locations.</li>
  <li>Department - Locked to the requesting department.</li>
</ul>

<p>
  A new asset record is created in the <code>assets</code> table.
</p>

<p><b>Status:</b> <code>Ready_to_Assign</code></p>

<h3>9. Asset Admin - Assign Asset</h3>

<ul>
  <li>Open the request with status <code>Ready_to_Assign</code>.</li>
  <li>Select an available registered asset.</li>
  <li>Assign it to the requesting employee.</li>
  <li>Create an asset assignment record.</li>
</ul>

<p><b>Status:</b> <code>Assigned</code></p>

<h3>10. Employee - Confirm Receipt</h3>

<ul>
  <li>Employee receives an assignment notification.</li>
  <li>Opens the Employee Dashboard.</li>
  <li>Reviews the assigned asset.</li>
  <li>Confirms receipt.</li>
</ul>

<p><b>Request Status:</b> <code>In_Use</code></p>
<p><b>Asset Status:</b> <code>In Use</code></p>

</div>

---

<div>

<h2>📊 Complete Asset Request Status Flow</h2>

<p>The following diagram represents the complete asset request lifecycle.</p>

<pre>
Employee Request
       |
       v
    Pending
       |
       v
 Manager Review
    /      \
 Reject   Approve
   |         |
   v         v
Rejected  Approved_By_Manager
              |
              v
       Asset Admin Check
          /       \
     Available   No Stock
         |          |
         v          v
      Assigned  Pending_Procurement
         |          |
         |      Procurement Quotes
         |          |
         |          v
         |     Pending_Finance
         |          |
         |        Finance
         |          |
         |    +-----+-----+
         |    |           |
         |  <= 50K      > 50K
         |    |           |
         |    v           v
         | Approved_to_Buy
         |          |
         |   Pending_Senior_Management
         |          |
         |    Senior Management
         |       /       \
         |   Approve    Reject
         |      |         |
         |      v         v
         | Approved_to_Buy Rejected
         |      |
         |      v
         |    Ordered
         |      |
         |      v
         | Receive & Register
         |      |
         |      v
         | Ready_to_Assign
         |      |
         |      v
         |   Assigned
         |      |
         +------+
                |
                v
        Employee Confirmation
                |
                v
              In_Use
</pre>

<h3>❌ Rejection Points</h3>

<table>
  <thead>
    <tr>
      <th>Approval Stage</th>
      <th>Responsible Role</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Manager Review</td>
      <td>Manager</td>
      <td><code>Rejected</code></td>
    </tr>
    <tr>
      <td>Financial Review</td>
      <td>Finance Manager</td>
      <td><code>Rejected</code></td>
    </tr>
    <tr>
      <td>High-Value Approval</td>
      <td>Senior Management</td>
      <td><code>Rejected</code></td>
    </tr>
  </tbody>
</table>

<p><b>Note:</b> Asset Admin does not reject asset requests during stock verification.</p>

</div>

---

<div>

<h2>🔙 Asset Return & Fine Management</h2>

<h3>1. Employee Return Request</h3>

<p>The employee selects an assigned asset and submits a return request.</p>

<p><b>Available Conditions:</b></p>

<ul>
  <li>Good</li>
  <li>Damaged</li>
  <li>Needs Repair</li>
</ul>

<p>The employee also provides a return reason.</p>

<p><b>Return Status:</b> <code>Pending</code></p>

<h3>2. Asset Admin - Return Inspection</h3>

<p>The Asset Admin reviews the return request and determines the asset's next condition.</p>

<table>
  <thead>
    <tr>
      <th>Condition</th>
      <th>Asset Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Good</td>
      <td>Available</td>
    </tr>
    <tr>
      <td>Damaged / Needs Repair</td>
      <td>Under Maintenance</td>
    </tr>
    <tr>
      <td>Beyond Repair</td>
      <td>Retired</td>
    </tr>
  </tbody>
</table>

<p>The Asset Admin can specify an optional fine amount and inspection comments.</p>

<h3>3. Fine Application</h3>

<ul>
  <li>If no fine is applied, the return can be completed directly.</li>
  <li>If the fine is greater than zero, the return status becomes <code>Approved_By_RM</code>.</li>
  <li>The system records the fine and the person who applied it.</li>
  <li>The employee can view the outstanding fine.</li>
</ul>

<h3>4. Employee - Fine Payment</h3>

<ul>
  <li>Employee opens the Returns & Fines section.</li>
  <li>Views the applied fine.</li>
  <li>Selects Pay Fine.</li>
  <li>The return status changes to <code>Completed</code>.</li>
</ul>

<h3>🔄 Return Status Flow</h3>

<pre>
Employee Return Request
          |
          v
        Pending
          |
          v
  Asset Admin Inspection
          |
      +---+---+
      |       |
   No Fine  Fine > 0
      |       |
      v       v
  Completed Approved_By_RM
                  |
                  v
           Employee Pays Fine
                  |
                  v
               Completed
</pre>

</div>

---

<div>

<h2>🏢 Department-Based Asset Visibility</h2>

<p>The system enforces department-level access restrictions through RBAC.</p>

<table>
  <thead>
    <tr>
      <th>User Role</th>
      <th>Asset Visibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Super Admin</td>
      <td>All departmental assets</td>
    </tr>
    <tr>
      <td>Asset Admin</td>
      <td>Own department assets</td>
    </tr>
    <tr>
      <td>Manager</td>
      <td>Own department assets</td>
    </tr>
    <tr>
      <td>Employee</td>
      <td>Own department assets and assigned assets</td>
    </tr>
    <tr>
      <td>Procurement Officer</td>
      <td>Central procurement requests</td>
    </tr>
    <tr>
      <td>Finance Manager</td>
      <td>Central financial approval requests</td>
    </tr>
    <tr>
      <td>Senior Management</td>
      <td>Central high-value approval requests</td>
    </tr>
  </tbody>
</table>

<h3>Available Asset Visibility</h3>

<ul>
  <li>Super Admin can view available assets across all departments.</li>
  <li>Asset Admin can view available assets within their department.</li>
  <li>Managers can view available assets within their department.</li>
  <li>Employees can view their assigned assets.</li>
</ul>

</div>

---

<div>

<h2>🗂️ Asset Category Hierarchy</h2>

<p>The system uses hierarchical categories to organize assets and simplify asset selection.</p>

<h3>Parent Categories (Non-Selectable)</h3>

<ul>
  <li>Electronics</li>
  <li>Furniture</li>
  <li>Stationery</li>
  <li>IT Equipment</li>
  <li>Vehicles</li>
  <li>Software & Licenses</li>
</ul>

<h3>Selectable Subcategories</h3>

<table>
  <thead>
    <tr>
      <th>Parent Category</th>
      <th>Subcategories</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Electronics</td>
      <td>Laptop, Monitors, Mouse, Keyboard, Charger, Projector, Printer, Headphones, Webcam, Docking Station</td>
    </tr>
    <tr>
      <td>Furniture</td>
      <td>Chairs, Desks, Table, Cabinet, Locker, Sofa</td>
    </tr>
    <tr>
      <td>Stationery</td>
      <td>Pen, Notebook, Paper Ream, Stapler, File Folder</td>
    </tr>
    <tr>
      <td>IT Equipment</td>
      <td>Router, Switch, Server, Firewall, NAS</td>
    </tr>
    <tr>
      <td>Vehicles</td>
      <td>Car, Van, Motorbike, Truck</td>
    </tr>
    <tr>
      <td>Software & Licenses</td>
      <td>Antivirus, Office Suite, Design Tool, Cloud Subscription</td>
    </tr>
  </tbody>
</table>

<p>
  Parent categories appear as grouped headings, while only their child categories are selectable in dropdowns.
</p>

</div>

---

<div>

<h2>🗄️ Database Architecture</h2>

<p>
  The database is relational and uses UUIDs for primary keys. The following tables support the asset management workflow.
</p>

<table>
  <thead>
    <tr>
      <th>Table Name</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>users</code> & <code>employees</code></td>
      <td>Authentication, employee information, and reporting hierarchy.</td>
    </tr>
    <tr>
      <td><code>departments</code></td>
      <td>Stores organizational departments.</td>
    </tr>
    <tr>
      <td><code>asset_requests</code></td>
      <td>Employee requests, statuses, comments, and procurement estimates.</td>
    </tr>
    <tr>
      <td><code>assets</code></td>
      <td>Central inventory, asset tags, serial numbers, availability, and departmental ownership.</td>
    </tr>
    <tr>
      <td><code>asset_assignments</code></td>
      <td>Tracks asset assignments and employee ownership.</td>
    </tr>
    <tr>
      <td><code>asset_returns</code></td>
      <td>Stores return requests, conditions, inspection information, and fine amounts.</td>
    </tr>
    <tr>
      <td><code>fines</code></td>
      <td>Stores employee fines and payment information.</td>
    </tr>
    <tr>
      <td><code>asset_categories</code></td>
      <td>Stores parent and child asset categories.</td>
    </tr>
    <tr>
      <td><code>vendors</code></td>
      <td>Stores procurement vendor information.</td>
    </tr>
    <tr>
      <td><code>locations</code></td>
      <td>Stores organizational asset locations.</td>
    </tr>
  </tbody>
</table>

</div>

---

<div>

<h2>🔐 Role-Based Access Control (RBAC)</h2>

<p>The backend implements role-based authorization to ensure users can access only permitted resources and operations.</p>

<ul>
  <li>JWT-based authentication.</li>
  <li>Role-specific route protection.</li>
  <li>Department-level asset visibility.</li>
  <li>Restricted asset assignment permissions.</li>
  <li>Controlled approval and rejection operations.</li>
  <li>Employee-specific asset and return access.</li>
  <li>Centralized procurement and financial approval workflows.</li>
</ul>

</div>

---

<div>

<h2>🛠️ Installation & Setup (Dockerized)</h2>

<p>To run this backend locally, Docker and Docker Compose must be installed.</p>

<h3>1️⃣ Clone the Repository</h3>

<pre>
git clone https://github.com/maira333-mmm/asset-management-backend.git

cd asset-management-backend
</pre>

<h3>2️⃣ Environment Variables</h3>

<p>Create a <code>.env</code> file in the root directory and configure the following variables:</p>

<pre>
PORT=5000

DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=db
DB_PORT=5432
DB_NAME=asset_management_db

JWT_SECRET=your_super_secret_jwt_key
</pre>

<h3>3️⃣ Run with Docker Compose</h3>

<pre>
docker-compose up --build
</pre>

<p>
  This command builds and starts the Node.js backend and PostgreSQL database using Docker Compose. The database initialization script creates the schema and initial data if configured in the project.
</p>

<h3>4️⃣ Access the API</h3>

<p><b>API Base URL:</b></p>

<pre>http://localhost:5000/api</pre>

<p><b>Swagger Documentation:</b></p>

<pre>http://localhost:5000/api-docs</pre>

<p><i>Available if Swagger is configured and enabled.</i></p>

</div>

---

<div>

<h2>📁 Folder Structure</h2>

<pre>
asset-management-backend/
│
├── config/             # Database connection setup
│
├── controllers/        # Business logic and request handling
│
├── db/
│   └── init.sql        # PostgreSQL schema and initial data
│
├── middleware/         # JWT authentication and role verification
│
├── routes/             # API routes (assets, requests, returns, etc.)
│
├── .env                # Environment variables (Ignored in Git)
│
├── Dockerfile          # Docker image for Node.js backend
│
├── docker-compose.yml  # Node.js and PostgreSQL orchestration
│
├── server.js           # Application entry point
│
└── README.md           # Project documentation
</pre>

</div>

---

<div align="center">

<h2>🌟 Developed by Maira Alam</h2>

<h4>Backend Developer Intern</h4>

<p>
  <a href="https://github.com/maira333-mmm">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/>
  </a>
  <a href="https://www.linkedin.com/in/maira-a-48699630b/">
    <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"/>
  </a>
</p>

<p><i>Building structured, scalable, and secure backend solutions.</i></p>

</div>