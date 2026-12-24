

\<div align="center">

\<h1>📦 Asset Management System – Backend API\</h1>

\<p>
&#x20; \<img src="[https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" alt="Node.js"/>
&#x20; \<img src="[https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-000000?style=for-the-badge\&logo=express\&logoColor=white)" alt="Express.js"/>
&#x20; \<img src="[https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge\&logo=postgresql\&logoColor=white)" alt="PostgreSQL"/>
&#x20; \<img src="[https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge\&logo=docker\&logoColor=white)" alt="Docker"/>
&#x20; \<img src="[https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white](https://img.shields.io/badge/JWT-000000?style=for-the-badge\&logo=jsonwebtokens\&logoColor=white)" alt="JWT"/>
&#x20; \<img src="[https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge\&logo=swagger\&logoColor=black)" alt="Swagger"/>
\</p>

\<h3>Enterprise Asset Management System with Role-Based Access Control (RBAC)\</h3>

\<p>
A backend API for managing organizational assets, employee requests, departmental inventory, procurement, financial approvals, asset assignments, returns, and fines.
\</p>

\<p>
Built with \<b>Node.js, Express.js, and PostgreSQL\</b>, the system implements a multi-stage asset lifecycle with role-based authorization, department-level access restrictions, and approval workflows.
\</p>

\</div>

---

\<div>

\<h2>📑 Table of Contents\</h2>

\<ul>
&#x20; \<li>\<a href="#overview">Project Overview\</a>\</li>
&#x20; \<li>\<a href="#technologies">Technologies Used\</a>\</li>
&#x20; \<li>\<a href="#roles">User Roles & Responsibilities\</a>\</li>
&#x20; \<li>\<a href="#request-workflow">Complete Asset Request Workflow\</a>\</li>
&#x20; \<li>\<a href="#status-flow">Asset Request Status Flow\</a>\</li>
&#x20; \<li>\<a href="#return-workflow">Asset Return & Fine Management\</a>\</li>
&#x20; \<li>\<a href="#visibility">Department-Based Asset Visibility\</a>\</li>
&#x20; \<li>\<a href="#categories">Asset Category Hierarchy\</a>\</li>
&#x20; \<li>\<a href="#database">Database Architecture\</a>\</li>
&#x20; \<li>\<a href="#rbac">Authentication & Authorization\</a>\</li>
&#x20; \<li>\<a href="#routes">Dashboard Routes\</a>\</li>
&#x20; \<li>\<a href="#test-accounts">Test Accounts\</a>\</li>
&#x20; \<li>\<a href="#installation">Installation & Setup\</a>\</li>
&#x20; \<li>\<a href="#structure">Project Structure\</a>\</li>
&#x20; \<li>\<a href="#testing">End-to-End Testing Checklist\</a>\</li>
\</ul>

\</div>

---

\<div id="overview">

\<h2>📌 Project Overview\</h2>

\<p>
The Asset Management System manages the complete lifecycle of organizational assets, starting from an employee's request and ending with asset assignment, usage, return, and inventory updates.
\</p>

\<p>
The application supports seven user roles. Each role has its own dashboard and responsibilities within the asset management process.
\</p>

\<h3>Core Modules\</h3>

\<ul>
&#x20; \<li>\<b>User & Employee Management:\</b> Manage user accounts, employee information, departments, and reporting relationships.\</li>
&#x20; \<li>\<b>Asset Management:\</b> Create, update, view, and manage organizational assets.\</li>
&#x20; \<li>\<b>Asset Requests:\</b> Submit, review, approve, reject, and track employee asset requests.\</li>
&#x20; \<li>\<b>Departmental Inventory:\</b> Check available assets within the relevant department.\</li>
&#x20; \<li>\<b>Procurement:\</b> Collect vendor quotations, enter estimated costs, and place purchase orders.\</li>
&#x20; \<li>\<b>Financial Approval:\</b> Review procurement costs and apply the Rs. 50,000 approval threshold.\</li>
&#x20; \<li>\<b>Asset Registration:\</b> Register newly delivered assets in the inventory.\</li>
&#x20; \<li>\<b>Asset Assignment:\</b> Assign available assets to employees and track receipt confirmation.\</li>
&#x20; \<li>\<b>Asset Returns:\</b> Submit and inspect asset return requests.\</li>
&#x20; \<li>\<b>Fine Management:\</b> Apply, track, and process employee fines.\</li>
&#x20; \<li>\<b>Category Management:\</b> Organize assets using parent categories and selectable subcategories.\</li>
\</ul>

\</div>

---

\<div id="technologies">

\<h2>🚀 Technologies Used\</h2>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Technology\</th>
&#x20;     \<th>Purpose\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>\<b>Node.js\</b>\</td>
&#x20;     \<td>JavaScript runtime used to execute backend application logic.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>Express.js\</b>\</td>
&#x20;     \<td>Backend framework used to build REST APIs, define routes, and handle HTTP requests.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>PostgreSQL\</b>\</td>
&#x20;     \<td>Relational database for storing users, employees, assets, requests, assignments, returns, and related records.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>JWT\</b>\</td>
&#x20;     \<td>JSON Web Token-based authentication for protected API access.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>Bcrypt.js\</b>\</td>
&#x20;     \<td>Password hashing for user account security.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>Docker\</b>\</td>
&#x20;     \<td>Containerization of the backend application and its dependencies.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>Docker Compose\</b>\</td>
&#x20;     \<td>Configuration and execution of the backend and database services.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<b>Swagger UI\</b>\</td>
&#x20;     \<td>Interactive API documentation and endpoint testing.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\</div>

---

\<div id="roles">

\<h2>👥 User Roles & Responsibilities\</h2>

\<p>
The system contains seven roles. Each role has specific responsibilities, dashboard access, and permissions.
\</p>

\<h3>1. 👑 Super Admin\</h3>

\<p>\<b>Dashboard:\</b> \<code>/admin/dashboard\</code>\</p>

\<p>
The Super Admin has organization-wide administrative access and manages the overall system.
\</p>

\<ul>
&#x20; \<li>Manage users and employee records.\</li>
&#x20; \<li>Create, update, and delete departments.\</li>
&#x20; \<li>Manage vendors, asset categories, and locations.\</li>
&#x20; \<li>Perform asset CRUD operations.\</li>
&#x20; \<li>View assets across all departments.\</li>
&#x20; \<li>Monitor requests, assignments, and returns.\</li>
&#x20; \<li>Access organization-wide inventory information.\</li>
\</ul>

\<h3>2. 🏢 Asset Admin (Department Head)\</h3>

\<p>\<b>Dashboard:\</b> \<code>/asset-admin/dashboard\</code>\</p>

\<p>
The Asset Admin manages inventory and asset-related operations within their assigned department. Examples include IT Head, HR Head, Finance Head, Sales Head, Operations Head, and Procurement Head.
\</p>

\<ul>
&#x20; \<li>View assets belonging to their department.\</li>
&#x20; \<li>Check departmental asset availability.\</li>
&#x20; \<li>Review requests approved by Managers.\</li>
&#x20; \<li>Assign available departmental assets to employees.\</li>
&#x20; \<li>Forward requests to Procurement when stock is unavailable.\</li>
&#x20; \<li>Receive and register newly purchased assets.\</li>
&#x20; \<li>Generate or edit asset tags and register asset details.\</li>
&#x20; \<li>Assign newly registered assets to employees.\</li>
&#x20; \<li>Inspect returned assets.\</li>
&#x20; \<li>Update asset condition and availability.\</li>
&#x20; \<li>Apply fines when applicable.\</li>
\</ul>

\<p>\<b>Important:\</b> Asset Admin does not reject asset requests during stock verification. They either assign available stock or forward the request to Procurement.\</p>

\<h3>3. 🎯 Manager (Reporting Manager)\</h3>

\<p>\<b>Dashboard:\</b> \<code>/manager/dashboard\</code>\</p>

\<p>
The Manager supervises their assigned team and reviews requests submitted by employees reporting to them.
\</p>

\<ul>
&#x20; \<li>View requests submitted by their team members.\</li>
&#x20; \<li>Review requested asset details and reasons.\</li>
&#x20; \<li>Approve or reject employee requests.\</li>
&#x20; \<li>Provide approval comments or rejection reasons.\</li>
&#x20; \<li>Forward approved requests to Asset Admin.\</li>
&#x20; \<li>Submit personal asset requests.\</li>
&#x20; \<li>Personal requests are automatically forwarded to Asset Admin without self-approval.\</li>
\</ul>

\<h3>4. 👤 Employee\</h3>

\<p>\<b>Dashboard:\</b> \<code>/employee/dashboard\</code>\</p>

\<p>
Employees use the system to request assets, confirm receipt, view assigned assets, and submit return requests.
\</p>

\<ul>
&#x20; \<li>Submit new asset requests.\</li>
&#x20; \<li>Select asset categories and provide request reasons.\</li>
&#x20; \<li>Track request status.\</li>
&#x20; \<li>View assigned assets.\</li>
&#x20; \<li>Confirm receipt of assigned assets.\</li>
&#x20; \<li>Submit asset return requests.\</li>
&#x20; \<li>Specify asset condition and return reason.\</li>
&#x20; \<li>View return history.\</li>
&#x20; \<li>View applicable fines.\</li>
&#x20; \<li>Pay outstanding fines.\</li>
\</ul>

\<h3>5. 🛒 Procurement Officer\</h3>

\<p>\<b>Dashboard:\</b> \<code>/procurement/dashboard\</code>\</p>

\<p>
The Procurement Officer handles purchasing when the requested asset is unavailable in departmental inventory.
\</p>

\<ul>
&#x20; \<li>View requests forwarded by Asset Admin.\</li>
&#x20; \<li>Collect quotations from vendors.\</li>
&#x20; \<li>Enter estimated procurement costs.\</li>
&#x20; \<li>Add procurement comments.\</li>
&#x20; \<li>Forward estimates to Finance.\</li>
&#x20; \<li>View requests approved for purchasing.\</li>
&#x20; \<li>Select vendors.\</li>
&#x20; \<li>Place purchase orders.\</li>
&#x20; \<li>Update order information.\</li>
\</ul>

\<h3>6. 💰 Finance Manager\</h3>

\<p>\<b>Dashboard:\</b> \<code>/finance/dashboard\</code>\</p>

\<p>
The Finance Manager reviews estimated procurement costs and determines whether a request can be approved within the defined financial threshold.
\</p>

\<ul>
&#x20; \<li>View requests awaiting financial review.\</li>
&#x20; \<li>Review procurement estimates.\</li>
&#x20; \<li>Add financial comments.\</li>
&#x20; \<li>Approve purchases costing up to Rs. 50,000.\</li>
&#x20; \<li>Forward requests exceeding Rs. 50,000 to Senior Management.\</li>
&#x20; \<li>Reject requests when necessary.\</li>
\</ul>

\<h3>7. 🏛️ Senior Management\</h3>

\<p>\<b>Dashboard:\</b> \<code>/senior-management/dashboard\</code>\</p>

\<p>
Senior Management reviews high-value procurement requests that exceed the Finance approval threshold.
\</p>

\<ul>
&#x20; \<li>View requests forwarded by Finance.\</li>
&#x20; \<li>Review requests exceeding Rs. 50,000.\</li>
&#x20; \<li>Evaluate high-value purchase requests.\</li>
&#x20; \<li>Approve or reject requests.\</li>
&#x20; \<li>Forward approved requests to Procurement for purchasing.\</li>
\</ul>

\</div>

---

\<div id="request-workflow">

\<h2>🔄 Complete Asset Request Workflow\</h2>

\<p>
This section explains the actual end-to-end process implemented in the system, including the dashboard actions, responsible roles, and request status changes.
\</p>

\<h3>Step 1 — Employee Submits an Asset Request\</h3>

\<p>\<b>Role:\</b> Employee\</p>

\<p>\<b>Dashboard:\</b> \<code>/employee/dashboard\</code>\</p>

\<ol>
&#x20; \<li>Employee logs in to the Employee Dashboard.\</li>
&#x20; \<li>Opens the \<b>Request New Asset\</b> section.\</li>
&#x20; \<li>Selects an asset from the grouped category dropdown.\</li>
&#x20; \<li>Enters the reason for requesting the asset.\</li>
&#x20; \<li>Submits the request.\</li>
\</ol>

\<p>\<b>Initial Status:\</b> \<code>Pending\</code>\</p>

\<p>
After successful submission, the system displays a confirmation message:
\</p>

\<blockquote>
Request submitted successfully!
\</blockquote>

\<h3>Step 2 — Manager Reviews the Request\</h3>

\<p>\<b>Role:\</b> Manager / Reporting Manager\</p>

\<p>\<b>Dashboard:\</b> \<code>/manager/requests\</code>\</p>

\<p>
The request appears in the Manager's \<b>Waiting for You\</b> section. The Manager reviews the employee's request and decides whether it should proceed.
\</p>

\<p>\<b>Option A — Approve\</b>\</p>

\<ol>
&#x20; \<li>Manager opens the employee request.\</li>
&#x20; \<li>Reviews the requested asset and reason.\</li>
&#x20; \<li>Enters an approval comment.\</li>
&#x20; \<li>Confirms the approval.\</li>
&#x20; \<li>The request is forwarded to Asset Admin.\</li>
\</ol>

\<p>\<b>Status:\</b> \<code>Approved_By_Manager\</code>\</p>

\<p>\<b>Option B — Reject\</b>\</p>

\<ol>
&#x20; \<li>Manager selects Reject.\</li>
&#x20; \<li>Enters a rejection reason.\</li>
&#x20; \<li>Confirms the rejection.\</li>
&#x20; \<li>The request is marked as rejected.\</li>
\</ol>

\<p>\<b>Status:\</b> \<code>Rejected\</code>\</p>

\<p>
The employee can see the rejection notification. The notification's read state is tracked through \<code>is_read\</code>.
\</p>

\<p>\<b>Manager Self-Request\</b>\</p>

\<p>
When a Manager submits a request for themselves, the system automatically forwards it to Asset Admin. The Manager does not approve their own request.
\</p>

\<p>\<b>Status:\</b> \<code>Approved_By_Manager\</code>\</p>

\<p>
The request is marked as auto-forwarded to Asset Admin.
\</p>

\<h3>Step 3 — Asset Admin Checks Departmental Stock\</h3>

\<p>\<b>Role:\</b> Asset Admin\</p>

\<p>\<b>Dashboard:\</b> \<code>/asset-admin/requests\</code>\</p>

\<p>
After Manager approval, the request appears in the Asset Admin's \<b>Waiting for Your Decision\</b> section.
\</p>

\<p>
The Asset Admin checks whether the requested asset is available in the employee's department.
\</p>

\<p>\<b>Option A — Asset Available\</b>\</p>

\<ol>
&#x20; \<li>Asset Admin opens the request.\</li>
&#x20; \<li>Checks available assets in the relevant department.\</li>
&#x20; \<li>Selects an available matching asset from the dropdown.\</li>
&#x20; \<li>Selects \<b>Approve & Assign\</b>.\</li>
&#x20; \<li>The system creates the assignment and updates the request status.\</li>
\</ol>

\<p>\<b>Status:\</b> \<code>Assigned\</code>\</p>

\<p>\<b>Option B — Asset Not Available\</b>\</p>

\<ol>
&#x20; \<li>Asset Admin checks the available asset list.\</li>
&#x20; \<li>If no suitable asset is available, the dropdown remains empty.\</li>
&#x20; \<li>Asset Admin selects \<b>Send to Procurement\</b>.\</li>
&#x20; \<li>The request is forwarded to Procurement.\</li>
\</ol>

\<p>\<b>Status:\</b> \<code>Pending_Procurement\</code>\</p>

\<p>\<b>Important:\</b> Asset Admin does not have a rejection action at this stage. The available actions are assigning existing stock or forwarding the request to Procurement.\</p>

\<h3>Step 4 — Procurement Collects Quotations\</h3>

\<p>\<b>Role:\</b> Procurement Officer\</p>

\<p>\<b>Dashboard:\</b> \<code>/procurement/dashboard\</code>\</p>

\<p>
Requests with \<code>Pending_Procurement\</code> appear in the \<b>Requests Needing Procurement\</b> section.
\</p>

\<ol>
&#x20; \<li>Procurement Officer opens the request.\</li>
&#x20; \<li>Selects \<b>Collect Quotes\</b>.\</li>
&#x20; \<li>Reviews the required asset.\</li>
&#x20; \<li>Collects vendor quotations.\</li>
&#x20; \<li>Enters the estimated cost in Pakistani Rupees.\</li>
&#x20; \<li>Adds a procurement comment if required.\</li>
&#x20; \<li>Selects \<b>Forward to Finance\</b>.\</li>
\</ol>

\<p>\<b>Status:\</b> \<code>Pending_Finance\</code>\</p>

\<p>
The estimated procurement cost is saved in the \<code>cost\</code> field of the \<code>asset_requests\</code> table.
\</p>

\<h3>Step 5 — Finance Reviews the Budget\</h3>

\<p>\<b>Role:\</b> Finance Manager\</p>

\<p>\<b>Dashboard:\</b> \<code>/finance/dashboard\</code>\</p>

\<p>
Requests with \<code>Pending_Finance\</code> appear in the \<b>Requests Waiting for Budget Check\</b> section.
\</p>

\<p>
The Finance dashboard displays the estimated cost entered by Procurement.
\</p>

\<p>\<b>Financial Approval Threshold: Rs. 50,000\</b>\</p>

\<ol>
&#x20; \<li>Finance Manager opens the request.\</li>
&#x20; \<li>Selects \<b>Review Budget\</b>.\</li>
&#x20; \<li>Reviews the procurement estimate.\</li>
&#x20; \<li>The estimate is displayed in the review form and can be edited.\</li>
&#x20; \<li>Enters a financial comment if required.\</li>
&#x20; \<li>Approves or rejects the request.\</li>
\</ol>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Estimated Cost\</th>
&#x20;     \<th>Finance Decision\</th>
&#x20;     \<th>Resulting Status\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Rs. 50,000 or less\</td>
&#x20;     \<td>Approve\</td>
&#x20;     \<td>\<code>Approved_to_Buy\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Above Rs. 50,000\</td>
&#x20;     \<td>Forward to Senior Management\</td>
&#x20;     \<td>\<code>Pending_Senior_Management\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Any amount\</td>
&#x20;     \<td>Reject\</td>
&#x20;     \<td>\<code>Rejected\</code>\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>
The approval decision is based on the cost threshold handled by the backend.
\</p>

\<h3>Step 6 — Senior Management Reviews High-Value Requests\</h3>

\<p>\<b>Role:\</b> Senior Management\</p>

\<p>\<b>Dashboard:\</b> \<code>/senior-management/dashboard\</code>\</p>

\<p>
Requests exceeding Rs. 50,000 are forwarded to Senior Management for additional approval.
\</p>

\<ol>
&#x20; \<li>Senior Management opens the request with status \<code>Pending_Senior_Management\</code>.\</li>
&#x20; \<li>Selects \<b>Review\</b>.\</li>
&#x20; \<li>Reviews the request and procurement estimate.\</li>
&#x20; \<li>Approves or rejects the request.\</li>
\</ol>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Decision\</th>
&#x20;     \<th>Resulting Status\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Approve\</td>
&#x20;     \<td>\<code>Approved_to_Buy\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Reject\</td>
&#x20;     \<td>\<code>Rejected\</code>\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<h3>Step 7 — Procurement Places the Order\</h3>

\<p>\<b>Role:\</b> Procurement Officer\</p>

\<p>\<b>Dashboard:\</b> \<code>/procurement/dashboard\</code>\</p>

\<p>
Once the request reaches \<code>Approved_to_Buy\</code>, Procurement can proceed with purchasing.
\</p>

\<ol>
&#x20; \<li>Procurement Officer opens the approved request.\</li>
&#x20; \<li>Selects \<b>Place Order\</b>.\</li>
&#x20; \<li>Selects a vendor from the available vendor list.\</li>
&#x20; \<li>Adds an order comment if required.\</li>
&#x20; \<li>Confirms the purchase order.\</li>
\</ol>

\<p>\<b>Example Vendors:\</b>\</p>

\<ul>
&#x20; \<li>Dell\</li>
&#x20; \<li>HP\</li>
&#x20; \<li>Apple\</li>
&#x20; \<li>Tech Solutions\</li>
&#x20; \<li>Local Furniture Mart\</li>
\</ul>

\<p>\<b>Status:\</b> \<code>Ordered\</code>\</p>

\<p>
The employee can see that the request has been ordered and is waiting for delivery.
\</p>

\<h3>Step 8 — Asset Admin Receives and Registers the Asset\</h3>

\<p>\<b>Role:\</b> Asset Admin\</p>

\<p>\<b>Dashboard:\</b> \<code>/asset-admin/requests\</code>\</p>

\<p>
After the purchased asset is delivered, Asset Admin opens the request with status \<code>Ordered\</code> and selects \<b>Receive & Register\</b>.
\</p>

\<p>\<b>Asset Registration Form\</b>\</p>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Field\</th>
&#x20;     \<th>Behavior\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Asset Tag\</td>
&#x20;     \<td>Automatically generated and editable. Example: \<code>IT-LAP-001\</code>.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Serial Number\</td>
&#x20;     \<td>Automatically generated. Example: \<code>SN-LAP-XXXXXX\</code>.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Purchase Date\</td>
&#x20;     \<td>Defaults to the current date.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Vendor\</td>
&#x20;     \<td>Prefilled from the purchase order.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Location\</td>
&#x20;     \<td>Selected from the available location dropdown.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Department\</td>
&#x20;     \<td>Locked to the department associated with the original request.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>
After the form is submitted, a new asset record is created in the \<code>assets\</code> table.
\</p>

\<p>\<b>Status:\</b> \<code>Ready_to_Assign\</code>\</p>

\<h3>Step 9 — Asset Admin Assigns the Registered Asset\</h3>

\<p>\<b>Role:\</b> Asset Admin\</p>

\<p>
After registration, the request appears in the ready-to-assign stage.
\</p>

\<ol>
&#x20; \<li>Asset Admin opens the request with status \<code>Ready_to_Assign\</code>.\</li>
&#x20; \<li>Selects \<b>Assign\</b>.\</li>
&#x20; \<li>Opens the assignment modal.\</li>
&#x20; \<li>Selects the registered available asset.\</li>
&#x20; \<li>Confirms the assignment.\</li>
&#x20; \<li>The system inserts a record into \<code>asset_assignments\</code>.\</li>
&#x20; \<li>The asset status changes to \<code>Assigned\</code>.\</li>
\</ol>

\<p>\<b>Request Status:\</b> \<code>Assigned\</code>\</p>

\<h3>Step 10 — Employee Confirms Receipt\</h3>

\<p>\<b>Role:\</b> Employee\</p>

\<p>\<b>Dashboard:\</b> \<code>/employee/dashboard\</code>\</p>

\<p>
After assignment, the employee sees a notification asking them to confirm receipt of the asset.
\</p>

\<ol>
&#x20; \<li>Employee opens the Employee Dashboard.\</li>
&#x20; \<li>Views the assigned asset notification.\</li>
&#x20; \<li>Selects \<b>Confirm Receipt\</b>.\</li>
&#x20; \<li>The system updates the request and asset statuses.\</li>
\</ol>

\<p>\<b>Request Status:\</b> \<code>In_Use\</code>\</p>
\<p>\<b>Asset Status:\</b> \<code>In Use\</code>\</p>

\</div>

---

\<div id="status-flow">

\<h2>📊 Complete Asset Request Status Flow\</h2>

\<p>
The following diagram summarizes the complete request lifecycle, including the existing-stock path, procurement path, financial approval, and rejection points.
\</p>

\<h3>Asset Request Lifecycle\</h3>

\<pre>
&#x20;                EMPLOYEE / MANAGER REQUEST
&#x20;                           |
&#x20;                           v
&#x20;                        Pending
&#x20;                           |
&#x20;            +--------------+--------------+
&#x20;            \|                             |
&#x20;         Reject                         Approve
&#x20;            \|                             |
&#x20;            v                             v
&#x20;        Rejected                  Approved_By_Manager
&#x20;                                          |
&#x20;                                          v
&#x20;                                 ASSET ADMIN STOCK CHECK
&#x20;                                          |
&#x20;                        +-----------------+-----------------+
&#x20;                        \|                                   |
&#x20;                  Stock Available                      No Stock
&#x20;                        \|                                   |
&#x20;                        v                                   v
&#x20;                     Assigned                      Pending_Procurement
&#x20;                        \|                                   |
&#x20;                        \|                                   v
&#x20;                        \|                              PROCUREMENT
&#x20;                        \|                         Quotes + Estimated Cost
&#x20;                        \|                                   |
&#x20;                        \|                                   v
&#x20;                        \|                            Pending_Finance
&#x20;                        \|                                   |
&#x20;                        \|                                   v
&#x20;                        \|                                FINANCE
&#x20;                        \|                                   |
&#x20;                        \|                     +-------------+-------------+
&#x20;                        \|                     |                           |
&#x20;                        \|                 Cost <= 50K                 Cost > 50K
&#x20;                        \|                     |                           |
&#x20;                        \|                     v                           v
&#x20;                        \|              Approved_to_Buy          Pending_Senior_Management
&#x20;                        \|                                                 |
&#x20;                        \|                                                 v
&#x20;                        \|                                         SENIOR MANAGEMENT
&#x20;                        \|                                                 |
&#x20;                        \|                                      +----------+----------+
&#x20;                        \|                                      |                     |
&#x20;                        \|                                   Approve               Reject
&#x20;                        \|                                      |                     |
&#x20;                        \|                                      v                     v
&#x20;                        \|                              Approved_to_Buy           Rejected
&#x20;                        \|                                      |
&#x20;                        \|                                      v
&#x20;                        \|                                  PROCUREMENT
&#x20;                        \|                                Place Order
&#x20;                        \|                                      |
&#x20;                        \|                                      v
&#x20;                        \|                                   Ordered
&#x20;                        \|                                      |
&#x20;                        \|                                      v
&#x20;                        \|                            ASSET ADMIN
&#x20;                        \|                          Receive & Register
&#x20;                        \|                                      |
&#x20;                        \|                                      v
&#x20;                        \|                              Ready_to_Assign
&#x20;                        \|                                      |
&#x20;                        \|                                      v
&#x20;                        \|                              ASSET ADMIN
&#x20;                        \|                                  Assign
&#x20;                        \|                                      |
&#x20;                        +------------------+-------------------+
&#x20;                                           |
&#x20;                                           v
&#x20;                                  EMPLOYEE CONFIRMATION
&#x20;                                           |
&#x20;                                           v
&#x20;                                         In_Use
\</pre>

\<h3>Rejection Points\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Approval Stage\</th>
&#x20;     \<th>Responsible Role\</th>
&#x20;     \<th>Resulting Status\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Manager Review\</td>
&#x20;     \<td>Manager\</td>
&#x20;     \<td>\<code>Rejected\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Financial Review\</td>
&#x20;     \<td>Finance Manager\</td>
&#x20;     \<td>\<code>Rejected\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>High-Value Approval\</td>
&#x20;     \<td>Senior Management\</td>
&#x20;     \<td>\<code>Rejected\</code>\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>\<b>Asset Admin does not reject requests during stock verification.\</b> They assign available stock or forward the request to Procurement.\</p>

\<h3>Request Status Reference\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Status\</th>
&#x20;     \<th>Meaning / Current Stage\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>\<code>Pending\</code>\</td>
&#x20;     \<td>Employee request submitted; awaiting Manager review.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Approved_By_Manager\</code>\</td>
&#x20;     \<td>Manager approved the request; forwarded to Asset Admin.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Pending_Procurement\</code>\</td>
&#x20;     \<td>Departmental stock unavailable; awaiting Procurement.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Pending_Finance\</code>\</td>
&#x20;     \<td>Procurement estimate submitted; awaiting Finance review.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Pending_Senior_Management\</code>\</td>
&#x20;     \<td>Cost exceeds Rs. 50,000; awaiting Senior Management approval.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Approved_to_Buy\</code>\</td>
&#x20;     \<td>Purchase approved; Procurement can place the order.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Ordered\</code>\</td>
&#x20;     \<td>Vendor order placed; awaiting delivery and registration.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Ready_to_Assign\</code>\</td>
&#x20;     \<td>New asset registered; awaiting assignment.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Assigned\</code>\</td>
&#x20;     \<td>Asset assigned to the employee; awaiting receipt confirmation.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>In_Use\</code>\</td>
&#x20;     \<td>Employee confirmed receipt of the asset.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Rejected\</code>\</td>
&#x20;     \<td>Request rejected by Manager, Finance, or Senior Management.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<h3>Quick Status Flow\</h3>

\<pre>
Pending
&#x20; → Approved_By_Manager
&#x20; → [Stock Available: Assigned → In_Use]

&#x20; → [Stock Unavailable:
&#x20;      Pending_Procurement
&#x20;      → Pending_Finance
&#x20;      → (Approved_to_Buy
&#x20;         OR Pending_Senior_Management → Approved_to_Buy)
&#x20;      → Ordered
&#x20;      → Ready_to_Assign
&#x20;      → Assigned
&#x20;      → In_Use]

Rejected: Manager / Finance / Senior Management

Return:
Pending → Completed
OR
Pending → Approved_By_RM → Pay Fine → Completed
\</pre>

\</div>

---

\<div id="return-workflow">

\<h2>🔙 Asset Return & Fine Management\</h2>

\<p>
After an employee has received and used an assigned asset, they can submit a return request. Asset Admin inspects the returned asset, updates its condition, and applies a fine when necessary.
\</p>

\<h3>Step 11 — Employee Submits a Return Request\</h3>

\<p>\<b>Role:\</b> Employee\</p>

\<p>\<b>Dashboard:\</b> \<code>/employee/dashboard\</code>\</p>

\<ol>
&#x20; \<li>Employee opens \<b>My Assigned Assets\</b>.\</li>
&#x20; \<li>Selects the asset they want to return.\</li>
&#x20; \<li>Selects \<b>Return\</b>.\</li>
&#x20; \<li>Chooses the asset condition.\</li>
&#x20; \<li>Enters a reason for returning the asset.\</li>
&#x20; \<li>Confirms the return request.\</li>
\</ol>

\<p>\<b>Available Return Conditions:\</b>\</p>

\<ul>
&#x20; \<li>Good\</li>
&#x20; \<li>Damaged\</li>
&#x20; \<li>Needs Repair\</li>
\</ul>

\<p>\<b>Return Status:\</b> \<code>Pending\</code>\</p>

\<p>
A new return record is inserted into the \<code>asset_returns\</code> table.
\</p>

\<h3>Step 12 — Asset Admin Inspects the Returned Asset\</h3>

\<p>\<b>Role:\</b> Asset Admin\</p>

\<p>\<b>Dashboard:\</b> \<code>/asset-admin/returns\</code>\</p>

\<p>
The return request appears in the Asset Admin's \<b>Waiting for Your Decision\</b> section.
\</p>

\<ol>
&#x20; \<li>Asset Admin opens the return request.\</li>
&#x20; \<li>Selects \<b>Process Return\</b>.\</li>
&#x20; \<li>Reviews the reported condition.\</li>
&#x20; \<li>Selects the asset's next status.\</li>
&#x20; \<li>Enters a fine amount if applicable.\</li>
&#x20; \<li>Adds inspection comments.\</li>
&#x20; \<li>Selects \<b>Confirm & Apply\</b>.\</li>
\</ol>

\<h3>Asset Condition and Status\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Inspected Condition\</th>
&#x20;     \<th>Asset Status\</th>
&#x20;     \<th>Action\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Good\</td>
&#x20;     \<td>\<code>Available\</code>\</td>
&#x20;     \<td>Asset returns to available inventory.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Damaged / Needs Repair\</td>
&#x20;     \<td>\<code>Under Maintenance\</code>\</td>
&#x20;     \<td>Asset requires repair or maintenance.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Beyond Repair\</td>
&#x20;     \<td>\<code>Retired\</code>\</td>
&#x20;     \<td>Asset is removed from active inventory.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>
During return processing, the system updates the asset status and removes the corresponding active assignment record.
\</p>

\<h3>Step 13 — Fine Application and Payment\</h3>

\<p>
The Asset Admin can optionally apply a fine during return inspection.
\</p>

\<p>\<b>When No Fine Is Applied\</b>\</p>

\<ul>
&#x20; \<li>Fine amount remains zero.\</li>
&#x20; \<li>The return request is marked as \<code>Completed\</code>.\</li>
\</ul>

\<p>\<b>When a Fine Is Applied\</b>\</p>

\<ul>
&#x20; \<li>Fine amount is greater than zero.\</li>
&#x20; \<li>Return status changes to \<code>Approved_By_RM\</code>.\</li>
&#x20; \<li>Fine information is recorded.\</li>
&#x20; \<li>The system tracks the person who applied the fine through \<code>fine_applied_by\</code>.\</li>
&#x20; \<li>The employee can view the outstanding fine.\</li>
\</ul>

\<h3>Employee Pays the Fine\</h3>

\<p>\<b>Dashboard:\</b> \<code>/employee/dashboard\</code>\</p>

\<ol>
&#x20; \<li>Employee opens \<b>My Returns & Fines\</b>.\</li>
&#x20; \<li>Views the fine associated with the returned asset.\</li>
&#x20; \<li>Reviews the outstanding amount.\</li>
&#x20; \<li>Selects \<b>Pay Fine\</b>.\</li>
&#x20; \<li>After payment processing, the return status changes to \<code>Completed\</code>.\</li>
\</ol>

\<h3>Return Status Flow\</h3>

\<pre>
&#x20;             EMPLOYEE RETURN REQUEST
&#x20;                        |
&#x20;                        v
&#x20;                     Pending
&#x20;                        |
&#x20;                        v
&#x20;              ASSET ADMIN INSPECTION
&#x20;                        |
&#x20;                 +------+------+
&#x20;                 \|             |
&#x20;               No Fine       Fine > 0
&#x20;                 \|             |
&#x20;                 v             v
&#x20;             Completed   Approved_By_RM
&#x20;                               |
&#x20;                               v
&#x20;                      EMPLOYEE PAYS FINE
&#x20;                               |
&#x20;                               v
&#x20;                           Completed
\</pre>

\<p>
The return lifecycle maintains the relationship between the employee, assigned asset, return request, inspection result, and any applicable fine.
\</p>

\</div>

---

\<div id="visibility">

\<h2>🏢 Department-Based Asset Visibility\</h2>

\<p>
The system applies department-level restrictions so that users can access assets relevant to their department and responsibilities.
\</p>

\<h3>Asset Visibility by Role\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Role\</th>
&#x20;     \<th>Asset Visibility\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Super Admin\</td>
&#x20;     \<td>Assets across all departments.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Asset Admin\</td>
&#x20;     \<td>Assets belonging to their assigned department.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Manager\</td>
&#x20;     \<td>Assets within their department.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Employee\</td>
&#x20;     \<td>Assets within their department and their assigned assets.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Procurement Officer\</td>
&#x20;     \<td>Centralized procurement requests across departments.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Finance Manager\</td>
&#x20;     \<td>Requests awaiting financial approval across departments.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Senior Management\</td>
&#x20;     \<td>High-value requests awaiting senior approval across departments.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<h3>Available Assets Endpoint\</h3>

\<p>\<code>GET /api/assignments/available\</code>\</p>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Role\</th>
&#x20;     \<th>Available Asset Access\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Super Admin\</td>
&#x20;     \<td>Available assets across all departments.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Asset Admin\</td>
&#x20;     \<td>Available assets within their department.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Manager\</td>
&#x20;     \<td>Available assets within their department.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>
Procurement, Finance, and Senior Management work with centralized requests and can review the relevant department information associated with those requests.
\</p>

\</div>

---

\<div id="categories">

\<h2>🗂️ Asset Category Hierarchy\</h2>

\<p>
The system uses parent categories and child subcategories to organize assets and make asset selection easier.
\</p>

\<h3>Parent Categories\</h3>

\<p>
Parent categories are displayed as headings in the dropdown and are not directly selectable.
\</p>

\<ul>
&#x20; \<li>Electronics\</li>
&#x20; \<li>Furniture\</li>
&#x20; \<li>Stationery\</li>
&#x20; \<li>IT Equipment\</li>
&#x20; \<li>Vehicles\</li>
&#x20; \<li>Software & Licenses\</li>
\</ul>

\<h3>Selectable Subcategories\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Parent Category\</th>
&#x20;     \<th>Selectable Subcategories\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Electronics\</td>
&#x20;     \<td>Laptop, Monitors, Mouse, Keyboard, Charger, Projector, Printer, Headphones, Webcam, Docking Station\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Furniture\</td>
&#x20;     \<td>Chairs, Desks, Table, Cabinet, Locker, Sofa\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Stationery\</td>
&#x20;     \<td>Pen, Notebook, Paper Ream, Stapler, File Folder\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>IT Equipment\</td>
&#x20;     \<td>Router, Switch, Server, Firewall, NAS\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Vehicles\</td>
&#x20;     \<td>Car, Van, Motorbike, Truck\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Software & Licenses\</td>
&#x20;     \<td>Antivirus, Office Suite, Design Tool, Cloud Subscription\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<h3>Grouped Dropdown Implementation\</h3>

\<p>
The category dropdown uses HTML \<code>\&lt;optgroup\&gt;\</code> elements to display parent categories as headings and their child categories as selectable options.
\</p>

\<p>
The grouped dropdown structure is used in the following interfaces:
\</p>

\<ul>
&#x20; \<li>Assets Page\</li>
&#x20; \<li>Employee Dashboard\</li>
&#x20; \<li>Manager Assign Page\</li>
\</ul>

\<p>\<b>Example:\</b>\</p>

\<pre>
\&lt;select\&gt;
&#x20; \&lt;optgroup label="Electronics"\&gt;
&#x20;   \&lt;option value="Laptop"\&gt;Laptop\&lt;/option\&gt;
&#x20;   \&lt;option value="Monitors"\&gt;Monitors\&lt;/option\&gt;
&#x20;   \&lt;option value="Mouse"\&gt;Mouse\&lt;/option\&gt;
&#x20; \&lt;/optgroup\&gt;

&#x20; \&lt;optgroup label="Furniture"\&gt;
&#x20;   \&lt;option value="Chairs"\&gt;Chairs\&lt;/option\&gt;
&#x20;   \&lt;option value="Desks"\&gt;Desks\&lt;/option\&gt;
&#x20;   \&lt;option value="Table"\&gt;Table\&lt;/option\&gt;
&#x20; \&lt;/optgroup\&gt;
\&lt;/select\&gt;
\</pre>

\</div>

---

\<div id="database">

\<h2>🗄️ Database Architecture\</h2>

\<p>
The system uses PostgreSQL as its relational database. The database maintains the information required for user authentication, employee reporting relationships, departmental inventory, procurement, asset assignments, returns, and fines.
\</p>

\<h3>Core Database Tables\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Table\</th>
&#x20;     \<th>Purpose\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>\<code>users\</code>\</td>
&#x20;     \<td>Stores user authentication information and account details.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>employees\</code>\</td>
&#x20;     \<td>Stores employee profiles, department associations, and reporting hierarchy information.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>departments\</code>\</td>
&#x20;     \<td>Maintains organizational department information.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>asset_requests\</code>\</td>
&#x20;     \<td>Stores employee requests, request statuses, approval comments, and procurement cost information.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>assets\</code>\</td>
&#x20;     \<td>Stores asset inventory, asset tags, serial numbers, departments, locations, and asset statuses.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>asset_assignments\</code>\</td>
&#x20;     \<td>Maintains asset assignment records and employee-asset relationships.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>asset_returns\</code>\</td>
&#x20;     \<td>Stores return requests, reported conditions, inspection information, and return statuses.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>fines\</code>\</td>
&#x20;     \<td>Maintains fine-related information and payment records.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>asset_categories\</code>\</td>
&#x20;     \<td>Stores parent and child asset categories.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>vendors\</code>\</td>
&#x20;     \<td>Stores vendor information used during procurement.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>locations\</code>\</td>
&#x20;     \<td>Stores organizational locations for asset registration.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<h3>Employee Reporting Hierarchy\</h3>

\<p>
The employee structure supports reporting relationships used to route asset requests to the appropriate Manager.
\</p>

\<p>
Employee records include relationship fields such as:
\</p>

\<ul>
&#x20; \<li>\<code>manager_id\</code>\</li>
&#x20; \<li>\<code>reporting_manager_id\</code>\</li>
\</ul>

\<p>
These relationships support team-based request review and managerial approval.
\</p>

\<h3>Asset Request and Inventory Relationship\</h3>

\<ol>
&#x20; \<li>Employee submits an asset request.\</li>
&#x20; \<li>The request passes through the relevant approval stages.\</li>
&#x20; \<li>If departmental stock is available, an existing asset is assigned.\</li>
&#x20; \<li>If stock is unavailable, the request moves to Procurement.\</li>
&#x20; \<li>After delivery, the new asset is registered in \<code>assets\</code>.\</li>
&#x20; \<li>The assignment process creates a record in \<code>asset_assignments\</code>.\</li>
&#x20; \<li>Return requests are maintained in \<code>asset_returns\</code>.\</li>
&#x20; \<li>Applicable fines are recorded in the fine-related records.\</li>
\</ol>

\</div>

---

\<div id="rbac">

\<h2>🔐 Authentication & Role-Based Access Control\</h2>

\<p>
The backend uses authentication and role-based authorization to protect application endpoints and restrict operations according to user responsibilities.
\</p>

\<h3>Authentication\</h3>

\<ul>
&#x20; \<li>\<b>JWT Authentication:\</b> JSON Web Tokens are used to authenticate users and provide access to protected endpoints.\</li>
&#x20; \<li>\<b>Password Hashing:\</b> Bcrypt.js is used to hash user passwords.\</li>
&#x20; \<li>\<b>Protected Routes:\</b> Authentication middleware verifies access to protected API endpoints.\</li>
\</ul>

\<h3>Authorization\</h3>

\<ul>
&#x20; \<li>\<b>Role Verification:\</b> Users can perform only the operations allowed for their assigned roles.\</li>
&#x20; \<li>\<b>Department Restrictions:\</b> Asset Admins and Managers are restricted to their respective departments for departmental asset operations.\</li>
&#x20; \<li>\<b>Managerial Approval:\</b> Employee requests are routed through the reporting hierarchy.\</li>
&#x20; \<li>\<b>Procurement Permissions:\</b> Procurement operations are handled by the Procurement role.\</li>
&#x20; \<li>\<b>Financial Approval:\</b> Finance and Senior Management handle their respective approval stages.\</li>
&#x20; \<li>\<b>Employee Operations:\</b> Employees access their own relevant requests, assignments, returns, and fines.\</li>
\</ul>

\<p>
The separation of responsibilities helps maintain controlled access throughout the asset lifecycle.
\</p>

\</div>

---

\<div id="routes">

\<h2>🧭 Dashboard Routes\</h2>

\<p>
The application provides separate dashboard routes for each role.
\</p>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Role\</th>
&#x20;     \<th>Dashboard Route\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Super Admin\</td>
&#x20;     \<td>\<code>/admin/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Asset Admin\</td>
&#x20;     \<td>\<code>/asset-admin/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Manager\</td>
&#x20;     \<td>\<code>/manager/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Employee\</td>
&#x20;     \<td>\<code>/employee/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Procurement Officer\</td>
&#x20;     \<td>\<code>/procurement/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Finance Manager\</td>
&#x20;     \<td>\<code>/finance/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Senior Management\</td>
&#x20;     \<td>\<code>/senior-management/dashboard\</code>\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>
The dashboard routes represent the role-specific application interfaces. API endpoints are defined separately in the backend routes.
\</p>

\</div>

---

\<div id="test-accounts">

\<h2>🧪 Test Accounts\</h2>

\<p>
The following accounts are provided for testing the different role-based workflows.
\</p>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Role\</th>
&#x20;     \<th>Test Account\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>Super Admin\</td>
&#x20;     \<td>\<code>maira\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Asset Admin (IT)\</td>
&#x20;     \<td>\<code>it.head\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Asset Admin (HR)\</td>
&#x20;     \<td>\<code>hr.head\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Manager (IT)\</td>
&#x20;     \<td>\<code>faisal.it\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Manager (HR)\</td>
&#x20;     \<td>\<code>ayesha.hr\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Employee (IT)\</td>
&#x20;     \<td>\<code>hira.it\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Procurement Officer\</td>
&#x20;     \<td>\<code>procurement\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Finance Manager\</td>
&#x20;     \<td>\<code>finance\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>Senior Management\</td>
&#x20;     \<td>\<code>senior\@techavenue.com\</code>\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\<p>\<b>Demo Password:\</b> \<code>Admin\@123\</code>\</p>

\<p>
These credentials are for the provided test environment only. Do not publish real user credentials or reuse demo passwords in a production environment. Change or remove public test credentials before sharing the repository.
\</p>

\</div>

---

\<div id="installation">

\<h2>🛠️ Installation & Setup\</h2>

\<p>
Follow the steps below to run the backend application locally using Docker and Docker Compose.
\</p>

\<h3>Prerequisites\</h3>

\<ul>
&#x20; \<li>Node.js\</li>
&#x20; \<li>Docker Desktop or Docker Engine\</li>
&#x20; \<li>Docker Compose\</li>
&#x20; \<li>Git\</li>
\</ul>

\<h3>1. Clone the Repository\</h3>

\<pre>
git clone [https://github.com/maira333-mmm/asset-management-backend.git](https://github.com/maira333-mmm/asset-management-backend.git)

cd asset-management-backend
\</pre>

\<h3>2. Configure Environment Variables\</h3>

\<p>
Create a \<code>.env\</code> file in the project root directory and configure the required environment variables.
\</p>

\<pre>
PORT=5000

DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=db
DB_PORT=5432
DB_NAME=asset_management_db

JWT_SECRET=your_super_secret_jwt_key
\</pre>

\<p>
Update the database password and JWT secret according to your environment. Keep actual credentials private and do not commit sensitive environment values to GitHub.
\</p>

\<h3>3. Build and Start the Application\</h3>

\<p>
Run the following command from the project root directory:
\</p>

\<pre>
docker-compose up --build
\</pre>

\<p>
Docker Compose builds the backend image and starts the configured application and PostgreSQL services.
\</p>

\<p>
The project contains a database initialization script at \<code>db/init.sql\</code>. Its execution depends on the database initialization configuration in Docker Compose.
\</p>

\<h3>4. Access the Backend API\</h3>

\<p>\<b>API Base URL:\</b>\</p>

\<pre>
[http://localhost:5000/api](http://localhost:5000/api)
\</pre>

\<p>\<b>Swagger Documentation:\</b>\</p>

\<pre>
[http://localhost:5000/api-docs](http://localhost:5000/api-docs)
\</pre>

\<p>
The Swagger URL is available when the documentation is configured and enabled in the application.
\</p>

\<h3>5. Stop the Application\</h3>

\<pre>
docker-compose down
\</pre>

\</div>

---

\<div id="structure">

\<h2>📁 Project Structure\</h2>

\<p>
The backend follows a modular structure that separates database configuration, business logic, middleware, and API routes.
\</p>

\<pre>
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
├── Dockerfile
├── docker-compose.yml
├── server.js
└── README.md
\</pre>

\<h3>Directory Responsibilities\</h3>

\<table>
&#x20; \<thead>
&#x20;   \<tr>
&#x20;     \<th>Directory / File\</th>
&#x20;     \<th>Responsibility\</th>
&#x20;   \</tr>
&#x20; \</thead>
&#x20; \<tbody>
&#x20;   \<tr>
&#x20;     \<td>\<code>config/\</code>\</td>
&#x20;     \<td>Database connection configuration.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>controllers/\</code>\</td>
&#x20;     \<td>Application business logic and request-handling functions.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>db/\</code>\</td>
&#x20;     \<td>Database initialization resources, including \<code>init.sql\</code>.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>middleware/\</code>\</td>
&#x20;     \<td>Authentication and role-verification middleware.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>routes/\</code>\</td>
&#x20;     \<td>API endpoint definitions and controller connections.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>.env\</code>\</td>
&#x20;     \<td>Environment-specific configuration and credentials.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>Dockerfile\</code>\</td>
&#x20;     \<td>Backend application container configuration.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>docker-compose.yml\</code>\</td>
&#x20;     \<td>Configuration for application and database services.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>server.js\</code>\</td>
&#x20;     \<td>Backend application entry point.\</td>
&#x20;   \</tr>
&#x20;   \<tr>
&#x20;     \<td>\<code>README.md\</code>\</td>
&#x20;     \<td>Project documentation and setup instructions.\</td>
&#x20;   \</tr>
&#x20; \</tbody>
\</table>

\</div>

---

\<div id="testing">

\<h2>✅ End-to-End Testing Checklist\</h2>

\<p>
Use the following checklist to verify the complete asset request and return workflows using the provided test accounts.
\</p>

\<h3>Asset Request Workflow\</h3>

\<ul>
&#x20; \<li>[ ] Employee (Hira) submits an asset request → \<code>Pending\</code>.\</li>
&#x20; \<li>[ ] Manager (Faisal) approves the request → \<code>Approved_By_Manager\</code>.\</li>
&#x20; \<li>[ ] Manager rejects a request → \<code>Rejected\</code>.\</li>
&#x20; \<li>[ ] Manager submits a personal request → automatically forwarded to Asset Admin.\</li>
&#x20; \<li>[ ] Asset Admin checks available departmental stock.\</li>
&#x20; \<li>[ ] Asset Admin assigns an available asset → \<code>Assigned\</code>.\</li>
&#x20; \<li>[ ] Asset Admin forwards an unavailable asset request to Procurement → \<code>Pending_Procurement\</code>.\</li>
&#x20; \<li>[ ] Procurement enters quotations and estimated cost → \<code>Pending_Finance\</code>.\</li>
&#x20; \<li>[ ] Finance approves a request costing up to Rs. 50,000 → \<code>Approved_to_Buy\</code>.\</li>
&#x20; \<li>[ ] Finance forwards a request above Rs. 50,000 → \<code>Pending_Senior_Management\</code>.\</li>
&#x20; \<li>[ ] Senior Management approves the high-value request → \<code>Approved_to_Buy\</code>.\</li>
&#x20; \<li>[ ] Finance or Senior Management rejects a request → \<code>Rejected\</code>.\</li>
&#x20; \<li>[ ] Procurement selects a vendor and places an order → \<code>Ordered\</code>.\</li>
&#x20; \<li>[ ] Asset Admin receives and registers the delivered asset → \<code>Ready_to_Assign\</code>.\</li>
&#x20; \<li>[ ] Asset Admin assigns the registered asset → \<code>Assigned\</code>.\</li>
&#x20; \<li>[ ] Employee confirms receipt → \<code>In_Use\</code>.\</li>
\</ul>

\<h3>Asset Return Workflow\</h3>

\<ul>
&#x20; \<li>[ ] Employee submits a return request → \<code>Pending\</code>.\</li>
&#x20; \<li>[ ] Asset Admin opens the return request.\</li>
&#x20; \<li>[ ] Asset Admin processes the inspection.\</li>
&#x20; \<li>[ ] Good condition → asset becomes \<code>Available\</code>.\</li>
&#x20; \<li>[ ] Damaged or repair condition → asset becomes \<code>Under Maintenance\</code>.\</li>
&#x20; \<li>[ ] Beyond repair → asset becomes \<code>Retired\</code>.\</li>
&#x20; \<li>[ ] No fine → return becomes \<code>Completed\</code>.\</li>
&#x20; \<li>[ ] Fine applied → return becomes \<code>Approved_By_RM\</code>.\</li>
&#x20; \<li>[ ] Employee pays the fine → return becomes \<code>Completed\</code>.\</li>
\</ul>

\<h3>Department and Category Verification\</h3>

\<ul>
&#x20; \<li>[ ] Super Admin can view assets across all departments.\</li>
&#x20; \<li>[ ] Asset Admin can view assets belonging to their department.\</li>
&#x20; \<li>[ ] Manager can view assets belonging to their department.\</li>
&#x20; \<li>[ ] Employee can view relevant departmental and assigned assets.\</li>
&#x20; \<li>[ ] Procurement, Finance, and Senior Management can access their centralized request workflows.\</li>
&#x20; \<li>[ ] Available-assets endpoint applies the correct department restrictions.\</li>
&#x20; \<li>[ ] Parent asset categories appear as dropdown headings.\</li>
&#x20; \<li>[ ] Child categories remain selectable.\</li>
\</ul>

\</div>

---

\<div align="center">

\<h2>🌟 Developed by Maira Alam\</h2>

\<h4>Backend Developer Intern\</h4>

\<p>   \<a href="[https://github.com/maira333-mmm](https://github.com/maira333-mmm)">     \<img src="[https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white](https://img.shields.io/badge/GitHub-181717?style=for-the-badge\&logo=github\&logoColor=white)" alt="GitHub"/>   \</a>   \<a href="[https://www.linkedin.com/in/maira-a-48699630b/](https://www.linkedin.com/in/maira-a-48699630b/)">     \<img src="[https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge\&logo=linkedin\&logoColor=white)" alt="LinkedIn"/>   \</a> \</p>

\<p>\<i>Building structured, reliable, and secure backend solutions.\</i>\</p>

\</div>
