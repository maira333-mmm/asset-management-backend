
<div align="center">

<h1>📦 Asset Management System – Backend API</h1>

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger"/>
</p>

<h3>Enterprise Asset Management System with Role-Based Access Control (RBAC)</h3>

<p>
A comprehensive backend API designed to manage organizational assets, employee requests, departmental inventory, procurement, financial approvals, asset assignments, returns, and fines.
</p>

<p>
Built using <b>Node.js, Express.js, and PostgreSQL</b>, the system provides a structured asset management process with multi-level approvals, department-based access restrictions, and role-specific operations.
</p>

</div>

---

<div>

<h2>📑 Table of Contents</h2>

<ul>
  <li><a href="#technologies">Technologies Used</a></li>
  <li><a href="#roles">User Roles & Permissions</a></li>
  <li><a href="#workflow">System Workflow</a></li>
  <li><a href="#request-flow">Complete Asset Request Lifecycle</a></li>
  <li><a href="#returns">Asset Return & Fine Management</a></li>
  <li><a href="#visibility">Department-Based Asset Visibility</a></li>
  <li><a href="#categories">Asset Category Hierarchy</a></li>
  <li><a href="#database">Database Architecture</a></li>
  <li><a href="#rbac">Role-Based Access Control</a></li>
  <li><a href="#installation">Installation & Setup</a></li>
  <li><a href="#structure">Project Structure</a></li>
</ul>

</div>

---

<div id="technologies">

<h2>🚀 Technologies Used</h2>

<p>
The backend is developed using a collection of technologies that support API development, database management, authentication, authorization, containerization, and API documentation.
</p>

<table>
  <thead>
    <tr>
      <th>Technology</th>
      <th>Purpose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Node.js</b></td>
      <td>JavaScript runtime environment used to execute backend application logic.</td>
    </tr>
    <tr>
      <td><b>Express.js</b></td>
      <td>Backend framework used to build RESTful APIs, define routes, and handle HTTP requests and responses.</td>
    </tr>
    <tr>
      <td><b>PostgreSQL</b></td>
      <td>Relational database used to store employee information, assets, requests, assignments, returns, and related records.</td>
    </tr>
    <tr>
      <td><b>JWT</b></td>
      <td>JSON Web Tokens used for authenticated access to protected API endpoints.</td>
    </tr>
    <tr>
      <td><b>Bcrypt.js</b></td>
      <td>Password hashing library used to securely store user passwords.</td>
    </tr>
    <tr>
      <td><b>Docker</b></td>
      <td>Containerization platform used to package and run the application and its dependencies.</td>
    </tr>
    <tr>
      <td><b>Docker Compose</b></td>
      <td>Used to configure and run the backend application and PostgreSQL database services together.</td>
    </tr>
    <tr>
      <td><b>Swagger UI</b></td>
      <td>Interactive API documentation for exploring and testing available endpoints.</td>
    </tr>
  </tbody>
</table>

</div>

---

<div id="roles">

<h2>👥 User Roles & Permissions</h2>

<p>
The application follows a multi-role Role-Based Access Control (RBAC) architecture. Each user is assigned a role that determines which dashboards, records, and operations they are permitted to access.
</p>

<p>
The system includes seven roles, each responsible for a specific part of the organizational asset lifecycle.
</p>

<h3>👑 1. Super Admin</h3>

<p>
The Super Admin has organization-wide administrative authority and manages the overall asset management system.
</p>

<ul>
  <li>Manage users and employee records.</li>
  <li>Create, update, and delete departments.</li>
  <li>Manage asset categories, vendors, and locations.</li>
  <li>Perform CRUD operations on organizational assets.</li>
  <li>View assets across all departments.</li>
  <li>Monitor asset requests, assignments, and returns.</li>
  <li>Access organization-wide inventory information.</li>
</ul>

<h3>🏢 2. Asset Admin (Department Head)</h3>

<p>
The Asset Admin manages asset inventory and employee asset requests within their assigned department. Departmental responsibilities may include IT, HR, Finance, Sales, Operations, and Procurement.
</p>

<ul>
  <li>View assets belonging to their assigned department.</li>
  <li>View available departmental inventory.</li>
  <li>Review requests approved by Managers.</li>
  <li>Check whether the requested asset is available in departmental stock.</li>
  <li>Assign existing available assets to employees.</li>
  <li>Forward requests to Procurement when stock is unavailable.</li>
  <li>Receive newly purchased assets and register them in the inventory.</li>
  <li>Generate or edit asset tags and register asset information.</li>
  <li>Assign newly registered assets to requesting employees.</li>
  <li>Inspect returned assets and update their condition.</li>
  <li>Apply fines when applicable.</li>
</ul>

<h3>🎯 3. Manager (Reporting Manager)</h3>

<p>
The Manager supervises their assigned team and is responsible for reviewing asset requests submitted by employees reporting to them.
</p>

<ul>
  <li>View asset requests submitted by their team members.</li>
  <li>Review the employee's requested asset and reason.</li>
  <li>Approve or reject employee asset requests.</li>
  <li>Provide approval comments or rejection reasons.</li>
  <li>Forward approved requests to the Asset Admin.</li>
  <li>Submit personal asset requests.</li>
  <li>Personal requests are automatically forwarded to the Asset Admin without requiring self-approval.</li>
</ul>

<h3>👤 4. Employee</h3>

<p>
Employees use the system to request organizational assets, view their assigned inventory, confirm receipt, and manage asset returns.
</p>

<ul>
  <li>Submit new asset requests.</li>
  <li>Select an asset category and provide a request reason.</li>
  <li>Track the progress and status of submitted requests.</li>
  <li>View assigned assets.</li>
  <li>Confirm receipt of assigned assets.</li>
  <li>Submit return requests for assigned assets.</li>
  <li>Specify the asset condition and reason for return.</li>
  <li>View return history.</li>
  <li>View applicable fines and outstanding payment information.</li>
  <li>Pay outstanding fines.</li>
</ul>

<h3>🛒 5. Procurement Officer</h3>

<p>
The Procurement Officer handles purchasing activities when the requested asset is not available in the relevant department's inventory.
</p>

<ul>
  <li>View requests forwarded by Asset Admin.</li>
  <li>Collect quotations from vendors.</li>
  <li>Enter estimated procurement costs.</li>
  <li>Add relevant procurement comments.</li>
  <li>Forward cost estimates to Finance for budget approval.</li>
  <li>View requests approved for purchasing.</li>
  <li>Select an appropriate vendor.</li>
  <li>Place purchase orders and update order information.</li>
  <li>Coordinate the purchasing process until the asset is delivered.</li>
</ul>

<h3>💰 6. Finance Manager</h3>

<p>
The Finance Manager reviews procurement estimates and determines whether a purchase can be approved within the defined financial threshold or requires additional approval.
</p>

<ul>
  <li>View requests awaiting financial review.</li>
  <li>Review estimated procurement costs.</li>
  <li>Add financial approval comments.</li>
  <li>Approve requests costing up to Rs. 50,000.</li>
  <li>Forward requests exceeding Rs. 50,000 to Senior Management.</li>
  <li>Reject requests when necessary.</li>
</ul>

<h3>🏛️ 7. Senior Management</h3>

<p>
Senior Management handles high-value procurement decisions that exceed the financial approval limit assigned to Finance.
</p>

<ul>
  <li>View requests forwarded by Finance.</li>
  <li>Review requests exceeding Rs. 50,000.</li>
  <li>Evaluate high-value procurement requests.</li>
  <li>Approve or reject requests.</li>
  <li>Forward approved requests to Procurement for purchasing.</li>
</ul>

</div>

---

<div id="workflow">

<h2>🔄 System Workflow (How It Works)</h2>

<p>
The system follows a structured asset request lifecycle. The process starts when an employee requests an asset and continues through managerial approval, inventory verification, procurement, financial approval, asset registration, assignment, and employee confirmation.
</p>

<h3>1. Employee Asset Request</h3>

<p><b>Step 1 – Submit an Asset Request</b></p>

<p>
An employee initiates the process by submitting a request for an organizational asset through the Employee Dashboard.
</p>

<ul>
  <li>Employee selects the required asset category.</li>
  <li>Provides the reason for requesting the asset.</li>
  <li>Submits the request for managerial review.</li>
</ul>

<p><b>Initial Request Status:</b> <code>Pending</code></p>

<h3>2. Manager Approval</h3>

<p>
After submission, the request is made available to the employee's Reporting Manager. The Manager reviews the request and decides whether it should proceed.
</p>

<table>
  <thead>
    <tr>
      <th>Manager Decision</th>
      <th>System Action</th>
      <th>Request Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Approve</td>
      <td>Request is forwarded to Asset Admin.</td>
      <td><code>Approved_By_Manager</code></td>
    </tr>
    <tr>
      <td>Reject</td>
      <td>Request is rejected.</td>
      <td><code>Rejected</code></td>
    </tr>
  </tbody>
</table>

<p><b>Manager Self-Request:</b></p>

<p>
When a Manager submits a request for themselves, the system automatically forwards it to the Asset Admin. This prevents the Manager from approving their own request.
</p>

<h3>3. Asset Admin – Departmental Stock Verification</h3>

<p>
Once a request receives managerial approval, the Asset Admin checks the availability of the requested asset within the relevant department.
</p>

<p><b>Scenario A – Asset Available</b></p>

<ul>
  <li>Asset Admin checks the departmental inventory.</li>
  <li>Identifies an available asset matching the request.</li>
  <li>Selects the available asset for the employee.</li>
  <li>Creates the asset assignment record.</li>
  <li>The request moves to the assigned stage.</li>
</ul>

<p><b>Request Status:</b> <code>Assigned</code></p>

<p><b>Scenario B – Asset Not Available</b></p>

<ul>
  <li>Asset Admin verifies that the requested asset is unavailable.</li>
  <li>The request is forwarded to Procurement.</li>
  <li>Procurement begins the purchasing process.</li>
</ul>

<p><b>Request Status:</b> <code>Pending_Procurement</code></p>

<p><i>Important: Asset Admin does not reject requests during the stock verification stage. The decision at this stage is whether an existing asset can be assigned or a new one needs to be purchased.</i></p>

<h3>4. Procurement – Vendor Quotations and Cost Estimation</h3>

<p>
When a request is forwarded to Procurement, the Procurement Officer reviews the required asset and collects quotations from relevant vendors.
</p>

<ul>
  <li>Reviews the request forwarded by Asset Admin.</li>
  <li>Collects vendor quotations.</li>
  <li>Evaluates the estimated purchase cost.</li>
  <li>Enters the estimated cost into the request record.</li>
  <li>Adds relevant comments.</li>
  <li>Forwards the request to Finance for budget approval.</li>
</ul>

<p><b>Request Status:</b> <code>Pending_Finance</code></p>

<p>
The estimated procurement cost is stored in the <code>cost</code> field of the <code>asset_requests</code> table.
</p>

<h3>5. Finance – Financial Approval</h3>

<p>
The Finance Manager reviews the estimated procurement cost and decides whether the request falls within the approved financial threshold.
</p>

<p><b>Financial Approval Threshold: Rs. 50,000</b></p>

<table>
  <thead>
    <tr>
      <th>Estimated Cost</th>
      <th>Responsible Role</th>
      <th>Action</th>
      <th>Request Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Up to Rs. 50,000</td>
      <td>Finance Manager</td>
      <td>Approve purchase</td>
      <td><code>Approved_to_Buy</code></td>
    </tr>
    <tr>
      <td>Above Rs. 50,000</td>
      <td>Finance Manager</td>
      <td>Forward to Senior Management</td>
      <td><code>Pending_Senior_Management</code></td>
    </tr>
  </tbody>
</table>

<p>
Finance can also reject a procurement request when it does not meet the financial requirements.
</p>

<h3>6. Senior Management – High-Value Purchase Approval</h3>

<p>
Requests exceeding Rs. 50,000 require additional approval from Senior Management.
</p>

<ul>
  <li><b>Approve:</b> The request status changes to <code>Approved_to_Buy</code> and the request proceeds to Procurement.</li>
  <li><b>Reject:</b> The request status changes to <code>Rejected</code>.</li>
</ul>

<h3>7. Procurement – Vendor Selection and Purchase Order</h3>

<p>
After receiving financial approval, Procurement proceeds with purchasing the requested asset.
</p>

<ul>
  <li>Reviews the approved purchase request.</li>
  <li>Selects the appropriate vendor.</li>
  <li>Records relevant order information and comments.</li>
  <li>Places the purchase order.</li>
</ul>

<p><b>Request Status:</b> <code>Ordered</code></p>

<p>
At this stage, the request has passed the required approval process and is awaiting asset delivery.
</p>

<h3>8. Asset Admin – Asset Receiving and Registration</h3>

<p>
After the purchased asset is delivered, the Asset Admin opens the corresponding ordered request and registers the received asset in the inventory.
</p>

<p><b>Asset Registration Form:</b></p>

<table>
  <thead>
    <tr>
      <th>Field</th>
      <th>Behavior</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Asset Tag</td>
      <td>Automatically generated and editable.</td>
    </tr>
    <tr>
      <td>Serial Number</td>
      <td>Automatically generated.</td>
    </tr>
    <tr>
      <td>Purchase Date</td>
      <td>Defaults to the current date.</td>
    </tr>
    <tr>
      <td>Vendor</td>
      <td>Prefilled from the purchase order.</td>
    </tr>
    <tr>
      <td>Location</td>
      <td>Selected from available organizational locations.</td>
    </tr>
    <tr>
      <td>Department</td>
      <td>Locked to the department associated with the original request.</td>
    </tr>
  </tbody>
</table>

<p>
After registration, a new asset record is inserted into the <code>assets</code> table. This makes the received asset part of the organization's inventory.
</p>

<p><b>Request Status:</b> <code>Ready_to_Assign</code></p>

<h3>9. Asset Admin – Asset Assignment</h3>

<p>
Once the newly purchased asset is registered, the Asset Admin completes the assignment process.
</p>

<ul>
  <li>Opens the request with status <code>Ready_to_Assign</code>.</li>
  <li>Selects the registered asset.</li>
  <li>Assigns the asset to the employee who originally requested it.</li>
  <li>Creates a corresponding record in the <code>asset_assignments</code> table.</li>
  <li>Updates the asset and request statuses.</li>
</ul>

<p><b>Request Status:</b> <code>Assigned</code></p>

<h3>10. Employee – Confirmation of Asset Receipt</h3>

<p>
After assignment, the employee receives the asset and confirms its receipt through the Employee Dashboard.
</p>

<ul>
  <li>Employee opens the assigned asset information.</li>
  <li>Reviews the asset details.</li>
  <li>Confirms that the asset has been received.</li>
  <li>The system updates the request and asset statuses.</li>
</ul>

<p><b>Request Status:</b> <code>In_Use</code></p>
<p><b>Asset Status:</b> <code>In Use</code></p>

</div>

---

<div id="request-flow">

<h2>📊 Complete Asset Request Lifecycle</h2>

<p>
The following diagram illustrates the complete request lifecycle, including the existing-stock assignment path and the procurement path.
</p>

<pre>
                   EMPLOYEE REQUEST
                         |
                         v
                       Pending
                         |
                         v
                   MANAGER REVIEW
                    /         \
               Reject        Approve
                 |               |
                 v               v
              Rejected    Approved_By_Manager
                                 |
                                 v
                         ASSET ADMIN CHECK
                           /           \
                    Stock Available   No Stock
                         |               |
                         v               v
                      Assigned    Pending_Procurement
                         |               |
                         |               v
                         |          PROCUREMENT
                         |        Collect Quotations
                         |        Enter Estimated Cost
                         |               |
                         |               v
                         |         Pending_Finance
                         |               |
                         |               v
                         |            FINANCE
                         |               |
                         |        +------+------+
                         |        |             |
                         |      <= 50K         > 50K
                         |        |             |
                         |        v             v
                         |   Approved_to_Buy  Pending_Senior_Management
                         |                          |
                         |                          v
                         |                   SENIOR MANAGEMENT
                         |                     /         \
                         |                 Approve      Reject
                         |                    |            |
                         |                    v            v
                         |              Approved_to_Buy  Rejected
                         |                    |
                         |                    v
                         |                  Ordered
                         |                    |
                         |                    v
                         |            RECEIVE & REGISTER
                         |                    |
                         |                    v
                         |              Ready_to_Assign
                         |                    |
                         |                    v
                         |                  Assigned
                         |                    |
                         +--------------------+
                                      |
                                      v
                            EMPLOYEE CONFIRMATION
                                      |
                                      v
                                    In_Use
</pre>

<h3>❌ Request Rejection Points</h3>

<table>
  <thead>
    <tr>
      <th>Approval Stage</th>
      <th>Responsible Role</th>
      <th>Resulting Status</th>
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

<p><b>Important:</b> Asset Admin does not reject requests during departmental stock verification.</p>

</div>

---

<div id="returns">

<h2>🔙 Asset Return & Fine Management</h2>

<p>
In addition to asset requests and assignments, the system manages the return of organizational assets. Employees can submit return requests, while Asset Admin is responsible for inspecting returned assets, updating their condition, and applying fines when necessary.
</p>

<h3>1. Employee – Submit Asset Return Request</h3>

<p>
An employee can request the return of an asset that is currently assigned to them.
</p>

<ul>
  <li>Selects an assigned asset.</li>
  <li>Submits a return request.</li>
  <li>Specifies the current asset condition.</li>
  <li>Provides a reason for returning the asset.</li>
</ul>

<p><b>Available Return Conditions:</b></p>

<ul>
  <li>Good</li>
  <li>Damaged</li>
  <li>Needs Repair</li>
</ul>

<p><b>Initial Return Status:</b> <code>Pending</code></p>

<h3>2. Asset Admin – Return Inspection</h3>

<p>
After the employee submits the return request, the Asset Admin inspects the returned asset and determines its condition.
</p>

<table>
  <thead>
    <tr>
      <th>Inspected Condition</th>
      <th>Updated Asset Status</th>
      <th>Next Action</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Good</td>
      <td><code>Available</code></td>
      <td>Asset can return to available inventory.</td>
    </tr>
    <tr>
      <td>Damaged / Needs Repair</td>
      <td><code>Under Maintenance</code></td>
      <td>Asset requires maintenance or repair.</td>
    </tr>
    <tr>
      <td>Beyond Repair</td>
      <td><code>Retired</code></td>
      <td>Asset is removed from active inventory.</td>
    </tr>
  </tbody>
</table>

<p>
The Asset Admin can also enter inspection comments and specify a fine amount when applicable.
</p>

<h3>3. Fine Application</h3>

<p>
If the inspection results in a fine, the system records the fine information and tracks the person responsible for applying it.
</p>

<ul>
  <li>If no fine is applied, the return can be marked as <code>Completed</code>.</li>
  <li>If the fine amount is greater than zero, the return status becomes <code>Approved_By_RM</code>.</li>
  <li>The fine amount is recorded for the employee.</li>
  <li>The system tracks the person who applied the fine through the fine-related record.</li>
  <li>The employee can view the outstanding fine.</li>
</ul>

<h3>4. Employee – Fine Payment</h3>

<p>
When a fine has been applied, the employee can review and pay the outstanding amount through the Returns & Fines section.
</p>

<ul>
  <li>Opens the returns and fines section.</li>
  <li>Views the fine associated with the returned asset.</li>
  <li>Reviews the outstanding amount.</li>
  <li>Selects the Pay Fine action.</li>
  <li>After payment, the return status changes to <code>Completed</code>.</li>
</ul>

<h3>🔄 Return Status Lifecycle</h3>

<pre>
             EMPLOYEE RETURN REQUEST
                       |
                       v
                    Pending
                       |
                       v
             ASSET ADMIN INSPECTION
                       |
                 +-----+-----+
                 |           |
               No Fine     Fine > 0
                 |           |
                 v           v
             Completed   Approved_By_RM
                             |
                             v
                      EMPLOYEE PAYS FINE
                             |
                             v
                          Completed
</pre>

</div>

---

<div id="visibility">

<h2>🏢 Department-Based Asset Visibility</h2>

<p>
The application uses department-based access restrictions to ensure that users can access the assets and information relevant to their responsibilities.
</p>

<p>
Super Admin has organization-wide asset visibility, while departmental users are restricted to their respective departments. Procurement, Finance, and Senior Management work with centralized requests relevant to their approval responsibilities.
</p>

<table>
  <thead>
    <tr>
      <th>User Role</th>
      <th>Asset / Request Visibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Super Admin</td>
      <td>Assets across all departments.</td>
    </tr>
    <tr>
      <td>Asset Admin</td>
      <td>Assets belonging to their assigned department.</td>
    </tr>
    <tr>
      <td>Manager</td>
      <td>Assets within their department.</td>
    </tr>
    <tr>
      <td>Employee</td>
      <td>Assigned assets and relevant departmental asset information.</td>
    </tr>
    <tr>
      <td>Procurement Officer</td>
      <td>Centralized procurement requests.</td>
    </tr>
    <tr>
      <td>Finance Manager</td>
      <td>Requests awaiting financial approval.</td>
    </tr>
    <tr>
      <td>Senior Management</td>
      <td>High-value requests awaiting senior approval.</td>
    </tr>
  </tbody>
</table>

<h3>Available Asset Visibility</h3>

<ul>
  <li><b>Super Admin:</b> Can view available assets across all departments.</li>
  <li><b>Asset Admin:</b> Can view available assets belonging to their department.</li>
  <li><b>Manager:</b> Can view available assets within their department.</li>
  <li><b>Employee:</b> Can view their assigned assets.</li>
</ul>

<p>
The available-assets endpoint follows these department-based restrictions. In particular, <code>GET /api/assignments/available</code> provides department-specific available assets for Asset Admin and Manager roles, while Super Admin can access available assets across departments.
</p>

</div>

---

<div id="categories">

<h2>🗂️ Asset Category Hierarchy</h2>

<p>
The system uses a hierarchical category structure to organize different types of organizational assets. Categories are grouped under parent categories to make asset selection easier and more consistent.
</p>

<h3>Parent Categories (Non-Selectable)</h3>

<p>
Parent categories act as organizational headings. They group related assets and are not directly selectable when an employee submits an asset request.
</p>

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
      <th>Selectable Subcategories</th>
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
The dropdown interface uses grouped options so that parent categories appear as headings and only their child categories can be selected.
</p>

</div>

---

<div id="database">

<h2>🗄️ Database Architecture</h2>

<p>
The application uses PostgreSQL as its relational database. The database stores employee information, departmental structures, asset inventory, request records, procurement information, assignments, returns, and fines.
</p>

<p>
The following tables represent the key database entities used in the system.
</p>

<table>
  <thead>
    <tr>
      <th>Table</th>
      <th>Purpose and Responsibilities</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>users</code></td>
      <td>Stores user authentication information and account-related details.</td>
    </tr>
    <tr>
      <td><code>employees</code></td>
      <td>Stores employee profiles, department associations, and reporting hierarchy information, including manager relationships.</td>
    </tr>
    <tr>
      <td><code>departments</code></td>
      <td>Maintains the organizational department structure.</td>
    </tr>
    <tr>
      <td><code>asset_requests</code></td>
      <td>Stores employee asset requests, approval statuses, request comments, and procurement cost information.</td>
    </tr>
    <tr>
      <td><code>assets</code></td>
      <td>Stores organizational asset inventory, including asset tags, serial numbers, departments, locations, and asset availability.</td>
    </tr>
    <tr>
      <td><code>asset_assignments</code></td>
      <td>Maintains records of assets assigned to employees and supports assignment tracking.</td>
    </tr>
    <tr>
      <td><code>asset_returns</code></td>
      <td>Stores employee return requests, reported conditions, inspection information, and return-related details.</td>
    </tr>
    <tr>
      <td><code>fines</code></td>
      <td>Maintains fine-related information, including applied fines and payment records.</td>
    </tr>
    <tr>
      <td><code>asset_categories</code></td>
      <td>Stores parent and child asset categories for hierarchical asset classification.</td>
    </tr>
    <tr>
      <td><code>vendors</code></td>
      <td>Stores vendor information used during procurement and purchasing.</td>
    </tr>
    <tr>
      <td><code>locations</code></td>
      <td>Stores organizational locations where assets can be registered and maintained.</td>
    </tr>
  </tbody>
</table>

<h3>🔗 Employee Reporting Hierarchy</h3>

<p>
The employee structure maintains reporting relationships so that asset requests can be routed to the appropriate Manager.
</p>

<p>
The employee records include manager relationship fields such as <code>manager_id</code> and <code>reporting_manager_id</code>. These relationships support team-based request review and managerial approval.
</p>

<h3>📦 Asset Request and Inventory Relationship</h3>

<p>
The asset request and inventory processes are connected through the asset lifecycle:
</p>

<ul>
  <li>An employee submits an asset request.</li>
  <li>The request passes through the required approval stages.</li>
  <li>If stock is available, an existing asset can be assigned.</li>
  <li>If stock is unavailable, procurement is initiated.</li>
  <li>After delivery, the new asset is registered in the <code>assets</code> table.</li>
  <li>The assignment process creates a record in <code>asset_assignments</code>.</li>
  <li>Return requests and applicable fines are maintained separately through their respective records.</li>
</ul>

<p>
This separation helps maintain a record of requests, physical assets, assignments, returns, and fine-related information throughout the asset lifecycle.
</p>

</div>

---

<div id="rbac">

<h2>🔐 Role-Based Access Control (RBAC)</h2>

<p>
The backend uses role-based authorization to control access to protected API routes and operations. Each authenticated user is associated with a role, and permissions are checked before allowing access to restricted functionality.
</p>

<h3>Authentication and Authorization</h3>

<ul>
  <li><b>JWT Authentication:</b> Used to authenticate users and provide access to protected endpoints.</li>
  <li><b>Password Security:</b> Bcrypt.js is used for password hashing.</li>
  <li><b>Role Verification:</b> Role-based middleware restricts access to authorized operations.</li>
  <li><b>Department-Level Restrictions:</b> Departmental users are limited to relevant department assets.</li>
  <li><b>Managerial Approval:</b> Asset requests are routed through the appropriate reporting hierarchy.</li>
  <li><b>Controlled Asset Assignment:</b> Assignment operations are restricted according to role permissions.</li>
  <li><b>Procurement and Finance Controls:</b> Procurement and financial approval actions are handled by their respective roles.</li>
  <li><b>Employee-Specific Operations:</b> Employees can access their relevant requests, assigned assets, returns, and fines.</li>
</ul>

<p>
These controls help maintain separation of responsibilities between employees, Managers, Asset Admin, Procurement, Finance, and Senior Management.
</p>

</div>

---

<div id="installation">

<h2>🛠️ Installation & Setup</h2>

<p>
Follow these steps to run the backend application locally using Docker and Docker Compose.
</p>

<h3>Prerequisites</h3>

<ul>
  <li>Node.js</li>
  <li>Docker Desktop or Docker Engine</li>
  <li>Docker Compose</li>
  <li>Git</li>
</ul>

<h3>1️⃣ Clone the Repository</h3>

<pre>
git clone https://github.com/maira333-mmm/asset-management-backend.git

cd asset-management-backend
</pre>

<h3>2️⃣ Configure Environment Variables</h3>

<p>
Create a <code>.env</code> file in the root directory of the project and configure the required environment variables.
</p>

<pre>
PORT=5000

DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=db
DB_PORT=5432
DB_NAME=asset_management_db

JWT_SECRET=your_super_secret_jwt_key
</pre>

<p>
Update the database password and JWT secret according to your local environment. Keep the actual <code>.env</code> file private and do not commit production credentials to GitHub.
</p>

<h3>3️⃣ Build and Start the Application</h3>

<p>
Run the following command from the project root directory:
</p>

<pre>
docker-compose up --build
</pre>

<p>
Docker Compose builds the application image and starts the configured backend and PostgreSQL services.
</p>

<p>
The project includes a database initialization script at <code>db/init.sql</code>. Its execution depends on the database initialization configuration in the Docker Compose setup.
</p>

<h3>4️⃣ Access the Backend API</h3>

<p><b>API Base URL:</b></p>

<pre>
http://localhost:5000/api
</pre>

<p><b>Swagger API Documentation:</b></p>

<pre>
http://localhost:5000/api-docs
</pre>

<p>
The Swagger URL is available when Swagger documentation is configured and enabled in the application.
</p>

<h3>5️⃣ Stop the Application</h3>

<p>
To stop the running Docker Compose services, use:
</p>

<pre>
docker-compose down
</pre>

</div>

---

<div id="structure">

<h2>📁 Project Structure</h2>

<p>
The backend follows a modular folder structure that separates database configuration, business logic, middleware, and API routes.
</p>

<pre>
asset-management-backend/
│
├── config/
│   └── Database connection setup
│
├── controllers/
│   └── Business logic and request handling
│
├── db/
│   └── init.sql
│
├── middleware/
│   └── JWT authentication and role verification
│
├── routes/
│   └── API routes for application modules
│
├── .env
│
├── Dockerfile
│
├── docker-compose.yml
│
├── server.js
│
└── README.md
</pre>

<h3>📂 Directory Responsibilities</h3>

<table>
  <thead>
    <tr>
      <th>Directory / File</th>
      <th>Responsibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>config/</code></td>
      <td>Contains database connection configuration.</td>
    </tr>
    <tr>
      <td><code>controllers/</code></td>
      <td>Contains application business logic and request-handling functions.</td>
    </tr>
    <tr>
      <td><code>db/</code></td>
      <td>Contains database initialization resources, including <code>init.sql</code>.</td>
    </tr>
    <tr>
      <td><code>middleware/</code></td>
      <td>Contains authentication and role-verification middleware.</td>
    </tr>
    <tr>
      <td><code>routes/</code></td>
      <td>Defines API endpoints and connects them to the relevant controllers.</td>
    </tr>
    <tr>
      <td><code>.env</code></td>
      <td>Stores environment-specific configuration and credentials.</td>
    </tr>
    <tr>
      <td><code>Dockerfile</code></td>
      <td>Defines the backend application container image.</td>
    </tr>
    <tr>
      <td><code>docker-compose.yml</code></td>
      <td>Defines the services used to run the application and database.</td>
    </tr>
    <tr>
      <td><code>server.js</code></td>
      <td>Application entry point used to start the backend server.</td>
    </tr>
    <tr>
      <td><code>README.md</code></td>
      <td>Contains project documentation and setup instructions.</td>
    </tr>
  </tbody>
</table>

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

<p><i>Building structured, reliable, and secure backend solutions.</i></p>

</div>
