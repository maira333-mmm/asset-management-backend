<<<<<<< HEAD
=======
 
<div align="center">

# 📦 Asset Management System
### Backend API

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger"/>
</p>

**Enterprise Asset Management | Role-Based Access Control | Automated Workflows**

A centralized backend system designed to manage organizational assets throughout their lifecycle — from employee requests and departmental inventory to procurement, financial approvals, assignments, returns, and fine management.

Built using **Node.js, Express.js, and PostgreSQL**, with JWT authentication, role-based authorization, and department-level access control.

</div>

---

<div align="center">

## ✨ System Highlights

</div>

| 🏢 Multi-Role Access | 📦 Asset Lifecycle | 🔐 Secure Authorization |
|:---:|:---:|:---:|
| Seven distinct user roles | Request to return management | JWT and RBAC |
| 💰 Financial Workflow | 🗂️ Departmental Inventory | 🐳 Containerized Setup |
| Cost-based approvals | Department-level visibility | Docker & PostgreSQL |

---

<div id="table-of-contents">

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Technologies Used](#-technologies-used)
3. [User Roles & Responsibilities](#-user-roles--responsibilities)
4. [Complete Asset Request Workflow](#-complete-asset-request-workflow)
5. [Asset Request Status Flow](#-asset-request-status-flow)
6. [Asset Return & Fine Management](#-asset-return--fine-management)
7. [Department-Based Asset Visibility](#-department-based-asset-visibility)
8. [Asset Category Hierarchy](#-asset-category-hierarchy)
9. [Database Architecture](#-database-architecture)
10. [Authentication & RBAC](#-authentication--rbac)
11. [Dashboard Routes](#-dashboard-routes)
12. [Test Accounts](#-test-accounts)
13. [Installation & Setup](#-installation--setup)
14. [Project Structure](#-project-structure)
15. [End-to-End Testing](#-end-to-end-testing)

</div>

---

<div id="overview">

## 📌 Project Overview

The Asset Management System provides a structured solution for managing organizational assets and their complete lifecycle.

It connects employees, managers, Asset Admins, Procurement, Finance, and Senior Management through a centralized request and approval process.

### 🎯 Core Modules

| Module | Description |
|---|---|
| 👥 User & Employee Management | User accounts, employee profiles, departments, and reporting relationships. |
| 📦 Asset Management | Create, update, view, and manage organizational assets. |
| 📝 Asset Requests | Submit, review, approve, reject, and track requests. |
| 🏢 Departmental Inventory | Check available assets within the relevant department. |
| 🛒 Procurement | Collect vendor quotations, enter estimated costs, and place orders. |
| 💰 Financial Approval | Review procurement costs using the Rs. 50,000 approval threshold. |
| 🏷️ Asset Registration | Register newly delivered assets in the inventory. |
| 🔄 Asset Assignment | Assign assets to employees and track receipt confirmation. |
| 🔙 Asset Returns | Submit and inspect asset return requests. |
| 💳 Fine Management | Apply, track, and process employee fines. |
| 🗂️ Category Management | Organize assets through parent categories and subcategories. |

</div>

---

<div id="technologies">

## 🚀 Technologies Used

| Technology | Purpose |
|---|---|
| **Node.js** | JavaScript runtime for backend application logic. |
| **Express.js** | REST API development, routing, and HTTP request handling. |
| **PostgreSQL** | Relational database for application records and relationships. |
| **JWT** | Authentication for protected API access. |
| **Bcrypt.js** | Secure password hashing. |
| **Docker** | Containerization of the backend application. |
| **Docker Compose** | Configuration and execution of application and database services. |
| **Swagger UI** | Interactive API documentation and endpoint testing. |

</div>

---

<div id="roles">

## 👥 User Roles & Responsibilities

The system supports **seven distinct roles**, each with separate responsibilities and access permissions.

### 1. 👑 Super Admin

**Dashboard:** `/admin/dashboard`

The Super Admin has organization-wide administrative access.

- Manage users and employee records.
- Create, update, and delete departments.
- Manage vendors, asset categories, and locations.
- Perform asset CRUD operations.
- View assets across all departments.
- Monitor requests, assignments, and returns.
- Access organization-wide inventory information.

### 2. 🏢 Asset Admin

**Dashboard:** `/asset-admin/dashboard`

The Asset Admin manages departmental inventory and performs asset-related operational tasks.

Examples include IT Head, HR Head, and other designated departmental Asset Admins.

**Responsibilities:**

- View assets belonging to their assigned department.
- Check departmental asset availability.
- Review requests approved by Managers.
- Assign available departmental assets to employees.
- Forward requests to Procurement when stock is unavailable.
- Receive and register newly purchased assets.
- Generate or edit asset tags and register asset details.
- Assign newly registered assets to employees.
- Inspect returned assets.
- Update asset condition and availability.
- Apply fines when applicable.

**Important:** Asset Admin and Manager are two different roles. Asset Admin handles inventory and asset operations; the Manager handles employee request approval.

### 3. 🎯 Manager / Reporting Manager

**Dashboard:** `/manager/dashboard`

The Manager supervises their assigned team and reviews requests submitted by employees reporting to them.

**Responsibilities:**

- View requests submitted by team members.
- Review requested asset details and reasons.
- Approve or reject employee requests.
- Provide approval comments or rejection reasons.
- Forward approved requests to Asset Admin.
- Submit personal asset requests.
- Personal requests are automatically forwarded to Asset Admin without self-approval.

### 4. 👤 Employee

**Dashboard:** `/employee/dashboard`

Employees use the system to request assets, confirm receipt, view assigned assets, and submit return requests.

- Submit new asset requests.
- Select asset categories and provide request reasons.
- Track request status.
- View assigned assets.
- Confirm receipt of assigned assets.
- Submit asset return requests.
- Specify asset condition and return reason.
- View return history.
- View applicable fines.
- Pay outstanding fines.

### 5. 🛒 Procurement Officer

**Dashboard:** `/procurement/dashboard`

The Procurement Officer handles purchases when requested assets are unavailable in departmental inventory.

- View requests forwarded by Asset Admin.
- Collect vendor quotations.
- Enter estimated procurement costs.
- Add procurement comments.
- Forward estimates to Finance.
- View requests approved for purchasing.
- Select vendors.
- Place purchase orders.
- Update order information.

### 6. 💰 Finance Manager

**Dashboard:** `/finance/dashboard`

The Finance Manager reviews procurement estimates and handles financial approval.

- View requests awaiting financial review.
- Review procurement estimates.
- Add financial comments.
- Approve purchases costing up to Rs. 50,000.
- Forward requests exceeding Rs. 50,000 to Senior Management.
- Reject requests when necessary.

### 7. 🏛️ Senior Management

**Dashboard:** `/senior-management/dashboard`

Senior Management reviews high-value procurement requests.

- View requests forwarded by Finance.
- Review requests exceeding Rs. 50,000.
- Evaluate high-value purchase requests.
- Approve or reject requests.
- Forward approved requests to Procurement for purchasing.

</div>

---

<div id="request-workflow">

## 🔄 Complete Asset Request Workflow

The asset request process follows a multi-stage approval and fulfillment lifecycle.

### Step 1 — Employee Submits an Asset Request

**Responsible Role:** Employee

1. Employee logs in to the Employee Dashboard.
2. Opens the **Request New Asset** section.
3. Selects an asset from the grouped category dropdown.
4. Enters the reason for requesting the asset.
5. Submits the request.

**Initial Status:** `Pending`

### Step 2 — Manager Reviews the Request

**Responsible Role:** Manager / Reporting Manager

The request appears in the Manager's **Waiting for You** section.

**Option A — Approve**

1. Manager opens the employee request.
2. Reviews the requested asset and reason.
3. Enters an approval comment.
4. Confirms approval.
5. The request is forwarded to Asset Admin.

**Status:** `Approved_By_Manager`

**Option B — Reject**

1. Manager selects Reject.
2. Enters a rejection reason.
3. Confirms rejection.

**Status:** `Rejected`

The employee can see the rejection notification. Its read state is tracked through `is_read`.

**Manager Self-Request**

When a Manager submits a request for themselves, the system automatically forwards it to Asset Admin without self-approval.

**Status:** `Approved_By_Manager`

### Step 3 — Asset Admin Checks Departmental Stock

**Responsible Role:** Asset Admin

The request appears in the Asset Admin's **Waiting for Your Decision** section.

**Option A — Asset Available**

1. Asset Admin opens the request.
2. Checks available assets in the relevant department.
3. Selects an available matching asset.
4. Selects **Approve & Assign**.
5. The system creates the assignment and updates the request.

**Status:** `Assigned`

**Option B — Asset Not Available**

1. Asset Admin checks the available asset list.
2. If no suitable asset is available, the dropdown remains empty.
3. Asset Admin selects **Send to Procurement**.
4. The request is forwarded to Procurement.

**Status:** `Pending_Procurement`

> **Important:** Asset Admin does not reject requests during stock verification. The available actions are assigning existing stock or forwarding the request to Procurement.

### Step 4 — Procurement Collects Quotations

**Responsible Role:** Procurement Officer

Requests with `Pending_Procurement` appear in the **Requests Needing Procurement** section.

1. Procurement Officer opens the request.
2. Selects **Collect Quotes**.
3. Reviews the required asset.
4. Collects vendor quotations.
5. Enters the estimated cost in Pakistani Rupees.
6. Adds a procurement comment if required.
7. Selects **Forward to Finance**.

**Status:** `Pending_Finance`

The estimated procurement cost is saved in the `cost` field of the `asset_requests` table.

### Step 5 — Finance Reviews the Budget

**Responsible Role:** Finance Manager

Requests with `Pending_Finance` appear in the **Requests Waiting for Budget Check** section.

**Financial Approval Threshold: Rs. 50,000**

| Estimated Cost | Finance Decision | Resulting Status |
|---|---|---|
| Rs. 50,000 or less | Approve | `Approved_to_Buy` |
| Above Rs. 50,000 | Forward to Senior Management | `Pending_Senior_Management` |
| Any amount | Reject | `Rejected` |

Finance reviews the procurement estimate, adds comments if required, and makes the appropriate decision.

### Step 6 — Senior Management Reviews High-Value Requests

**Responsible Role:** Senior Management

Requests exceeding Rs. 50,000 are forwarded to Senior Management.

| Decision | Resulting Status |
|---|---|
| Approve | `Approved_to_Buy` |
| Reject | `Rejected` |

Approved requests return to Procurement for purchasing.

### Step 7 — Procurement Places the Order

**Responsible Role:** Procurement Officer

Once a request reaches `Approved_to_Buy`:

1. Procurement Officer opens the approved request.
2. Selects **Place Order**.
3. Selects a vendor from the available vendor list.
4. Adds an order comment if required.
5. Confirms the purchase order.

**Status:** `Ordered`

Example vendors include Dell, HP, Apple, Tech Solutions, and Local Furniture Mart.

### Step 8 — Asset Admin Receives and Registers the Asset

**Responsible Role:** Asset Admin

After delivery, Asset Admin opens the request with status `Ordered` and selects **Receive & Register**.

**Asset Registration Form**

| Field | Behavior |
|---|---|
| Asset Tag | Automatically generated and editable. Example: `IT-LAP-001`. |
| Serial Number | Automatically generated. Example: `SN-LAP-XXXXXX`. |
| Purchase Date | Defaults to the current date. |
| Vendor | Prefilled from the purchase order. |
| Location | Selected from the available location dropdown. |
| Department | Locked to the department associated with the original request. |

After submission, a new asset record is created in the `assets` table.

**Status:** `Ready_to_Assign`

### Step 9 — Asset Admin Assigns the Registered Asset

**Responsible Role:** Asset Admin

1. Asset Admin opens the request with status `Ready_to_Assign`.
2. Selects **Assign**.
3. Opens the assignment modal.
4. Selects the registered available asset.
5. Confirms the assignment.
6. The system inserts a record into `asset_assignments`.
7. The asset status changes to `Assigned`.

**Request Status:** `Assigned`

### Step 10 — Employee Confirms Receipt

**Responsible Role:** Employee

1. Employee opens the Employee Dashboard.
2. Views the assigned asset notification.
3. Selects **Confirm Receipt**.
4. The system updates the request and asset statuses.

**Request Status:** `In_Use`

**Asset Status:** `In Use`

</div>

---

<div id="status-flow">

## 📊 Asset Request Status Flow

The following flow summarizes the complete request lifecycle.

### Request Lifecycle

```text
EMPLOYEE REQUEST
       |
       v
    Pending
       |
       v
MANAGER / REPORTING MANAGER
       |
       +----------------------+
       |                      |
     Reject                 Approve
       |                      |
       v                      v
   Rejected          Approved_By_Manager
                              |
                              v
                       ASSET ADMIN
                       STOCK CHECK
                              |
                 +------------+------------+
                 |                         |
           Stock Available            No Stock
                 |                         |
                 v                         v
              Assigned            Pending_Procurement
                                           |
                                           v
                                      PROCUREMENT
                                  Quotes + Estimated Cost
                                           |
                                           v
                                     Pending_Finance
                                           |
                                           v
                                         FINANCE
                                           |
                              +------------+------------+
                              |                         |
                         Cost <= 50K               Cost > 50K
                              |                         |
                              v                         v
                       Approved_to_Buy       Pending_Senior_Management
                                                        |
                                                        v
                                                SENIOR MANAGEMENT
                                                        |
                                              +---------+---------+
                                              |                   |
                                            Approve             Reject
                                              |                   |
                                              v                   v
                                       Approved_to_Buy         Rejected
                                              |
                                              v
                                          PROCUREMENT
                                          Place Order
                                              |
                                              v
                                            Ordered
                                              |
                                              v
                                          ASSET ADMIN
                                       Receive & Register
                                              |
                                              v
                                        Ready_to_Assign
                                              |
                                              v
                                          ASSET ADMIN
                                             Assign
                                              |
                                              v
                                      EMPLOYEE CONFIRMATION
                                              |
                                              v
                                            In_Use
```

### Rejection Points

| Approval Stage | Responsible Role | Resulting Status |
|---|---|---|
| Manager Review | Manager | `Rejected` |
| Financial Review | Finance Manager | `Rejected` |
| High-Value Approval | Senior Management | `Rejected` |

**Asset Admin does not reject requests during stock verification.**

### Request Status Reference

| Status | Meaning |
|---|---|
| `Pending` | Employee request submitted; awaiting Manager review. |
| `Approved_By_Manager` | Manager approved the request; forwarded to Asset Admin. |
| `Pending_Procurement` | Departmental stock unavailable; awaiting Procurement. |
| `Pending_Finance` | Procurement estimate submitted; awaiting Finance review. |
| `Pending_Senior_Management` | Cost exceeds Rs. 50,000; awaiting Senior Management. |
| `Approved_to_Buy` | Purchase approved; Procurement can place the order. |
| `Ordered` | Vendor order placed; awaiting delivery and registration. |
| `Ready_to_Assign` | New asset registered; awaiting assignment. |
| `Assigned` | Asset assigned; awaiting employee receipt confirmation. |
| `In_Use` | Employee confirmed receipt of the asset. |
| `Rejected` | Request rejected at an approval stage. |

</div>

---

<div id="return-workflow">

## 🔙 Asset Return & Fine Management

The return process allows employees to return assigned assets while enabling Asset Admin to inspect asset condition, update inventory status, and apply fines when necessary.

### Step 11 — Employee Submits a Return Request

**Responsible Role:** Employee

1. Employee opens **My Assigned Assets**.
2. Selects the asset they want to return.
3. Selects **Return**.
4. Chooses the asset condition.
5. Enters a return reason.
6. Confirms the request.

**Available Return Conditions:**
- Good
- Damaged
- Needs Repair

**Return Status:** `Pending`

A new return record is inserted into `asset_returns`.

### Step 12 — Asset Admin Inspects the Returned Asset

**Responsible Role:** Asset Admin

1. Asset Admin opens the return request.
2. Selects **Process Return**.
3. Reviews the reported condition.
4. Selects the asset's next status.
5. Enters a fine amount if applicable.
6. Adds inspection comments.
7. Selects **Confirm & Apply**.

### Asset Condition and Status

| Inspected Condition | Asset Status | Action |
|---|---|---|
| Good | `Available` | Asset returns to available inventory. |
| Damaged / Needs Repair | `Under Maintenance` | Asset requires repair or maintenance. |
| Beyond Repair | `Retired` | Asset is removed from active inventory. |

During return processing, the system updates the asset status and removes the corresponding active assignment record.

### Step 13 — Fine Application and Payment

The **Asset Admin** can optionally apply a fine during return inspection.

**When No Fine Is Applied**

- Fine amount remains zero.
- Return request is marked as `Completed`.

**When a Fine Is Applied**

- Fine amount is greater than zero.
- Return status changes to `Approved_By_RM`.
- Fine information is recorded.
- The system tracks the person who applied the fine through `fine_applied_by`.
- Employee can view the outstanding fine.

> **Role clarification:** Asset Admin performs the return inspection and fine application. Asset Admin is not the Reporting Manager. `Approved_By_RM` is the status value used in the described return workflow; it should not be interpreted as proof that the Reporting Manager performed the inspection.

### Employee Pays the Fine

**Responsible Role:** Employee

1. Employee opens **My Returns & Fines**.
2. Views the fine associated with the returned asset.
3. Reviews the outstanding amount.
4. Selects **Pay Fine**.
5. After payment processing, return status changes to `Completed`.

### Return Status Flow

```text
EMPLOYEE RETURN REQUEST
          |
          v
       Pending
          |
          v
    ASSET ADMIN INSPECTION
          |
      +---+---+
      |       |
   No Fine  Fine > 0
      |       |
      v       v
  Completed  Approved_By_RM
                  |
                  v
           EMPLOYEE PAYS FINE
                  |
                  v
              Completed
```

</div>

---

<div id="visibility">

## 🏢 Department-Based Asset Visibility

The system applies department-level restrictions so users can access assets relevant to their department and responsibilities.

### Asset Visibility by Role

| Role | Asset Visibility |
|---|---|
| Super Admin | Assets across all departments. |
| Asset Admin | Assets belonging to their assigned department. |
| Manager | Assets within their department. |
| Employee | Relevant departmental assets and their assigned assets. |
| Procurement Officer | Centralized procurement requests across departments. |
| Finance Manager | Requests awaiting financial approval across departments. |
| Senior Management | High-value requests awaiting senior approval across departments. |

### Available Assets Endpoint

`GET /api/assignments/available`

| Role | Available Asset Access |
|---|---|
| Super Admin | Available assets across all departments. |
| Asset Admin | Available assets within their department. |
| Manager | Available assets within their department. |

Procurement, Finance, and Senior Management work with centralized requests and can review the relevant department information associated with those requests.

</div>

---

<div id="categories">

## 🗂️ Asset Category Hierarchy

The system uses parent categories and child subcategories to organize assets and simplify asset selection.

### Parent Categories

Parent categories appear as dropdown headings and are not directly selectable.

- Electronics
- Furniture
- Stationery
- IT Equipment
- Vehicles
- Software & Licenses

### Selectable Subcategories

| Parent Category | Selectable Subcategories |
|---|---|
| Electronics | Laptop, Monitors, Mouse, Keyboard, Charger, Projector, Printer, Headphones, Webcam, Docking Station |
| Furniture | Chairs, Desks, Table, Cabinet, Locker, Sofa |
| Stationery | Pen, Notebook, Paper Ream, Stapler, File Folder |
| IT Equipment | Router, Switch, Server, Firewall, NAS |
| Vehicles | Car, Van, Motorbike, Truck |
| Software & Licenses | Antivirus, Office Suite, Design Tool, Cloud Subscription |

### Grouped Dropdown Implementation

The category dropdown uses HTML `<optgroup>` elements to display parent categories as headings and child categories as selectable options.

**Used in:**
- Assets Page
- Employee Dashboard
- Manager Assign Page

Example:

```html
<select>
  <optgroup label="Electronics">
    <option value="Laptop">Laptop</option>
    <option value="Monitors">Monitors</option>
    <option value="Mouse">Mouse</option>
  </optgroup>

  <optgroup label="Furniture">
    <option value="Chairs">Chairs</option>
    <option value="Desks">Desks</option>
    <option value="Table">Table</option>
  </optgroup>
</select>
```

</div>

---

<div id="database">

## 🗄️ Database Architecture

The system uses PostgreSQL as its relational database to maintain user authentication, employee relationships, departmental inventory, procurement, asset assignments, returns, and fines.

### Core Database Tables

| Table | Purpose |
|---|---|
| `users` | User authentication information and account details. |
| `employees` | Employee profiles, department associations, and reporting hierarchy. |
| `departments` | Organizational department information. |
| `asset_requests` | Employee requests, statuses, approval comments, and procurement costs. |
| `assets` | Asset inventory, tags, serial numbers, departments, locations, and statuses. |
| `asset_assignments` | Asset assignment records and employee-asset relationships. |
| `asset_returns` | Return requests, reported conditions, inspection information, and statuses. |
| `fines` | Fine-related information and payment records. |
| `asset_categories` | Parent and child asset categories. |
| `vendors` | Vendor information used during procurement. |
| `locations` | Organizational locations for asset registration. |

### Employee Reporting Hierarchy

Employee records include relationship fields such as:

- `manager_id`
- `reporting_manager_id`

These relationships support team-based request review and Manager approval.

**Important distinction:** Reporting Manager relationships are used for employee request approvals. The Asset Admin is a separate role responsible for departmental asset operations.

### Asset Request and Inventory Relationship

1. Employee submits an asset request.
2. Request passes through the relevant approval stages.
3. If departmental stock is available, an existing asset is assigned.
4. If stock is unavailable, the request moves to Procurement.
5. After delivery, the new asset is registered in `assets`.
6. Assignment creates a record in `asset_assignments`.
7. Return requests are maintained in `asset_returns`.
8. Applicable fines are recorded in fine-related records.

</div>

---

<div id="rbac">

## 🔐 Authentication & Role-Based Access Control

The backend uses authentication and role-based authorization to protect application endpoints and restrict operations according to user responsibilities.

### Authentication

- **JWT Authentication:** JSON Web Tokens authenticate users and provide access to protected endpoints.
- **Password Hashing:** Bcrypt.js hashes user passwords.
- **Protected Routes:** Authentication middleware verifies access to protected API endpoints.

### Authorization

- **Role Verification:** Users can perform only operations allowed for their assigned roles.
- **Department Restrictions:** Asset Admins and Managers are restricted to their respective departments for departmental asset operations.
- **Managerial Approval:** Employee requests are routed through the reporting hierarchy.
- **Asset Administration:** Asset Admins handle departmental stock, registration, assignments, and returns.
- **Procurement Permissions:** Procurement operations are handled by the Procurement role.
- **Financial Approval:** Finance and Senior Management handle their respective approval stages.
- **Employee Operations:** Employees access their own relevant requests, assignments, returns, and fines.

The separation of responsibilities helps maintain controlled access throughout the asset lifecycle.

</div>

---

<div id="routes">

## 🧭 Dashboard Routes

The application provides separate dashboard routes for each role.

| Role | Dashboard Route |
|---|---|
| Super Admin | `/admin/dashboard` |
| Asset Admin | `/asset-admin/dashboard` |
| Manager | `/manager/dashboard` |
| Employee | `/employee/dashboard` |
| Procurement Officer | `/procurement/dashboard` |
| Finance Manager | `/finance/dashboard` |
| Senior Management | `/senior-management/dashboard` |

These are role-specific application dashboard routes. Backend API endpoints are defined separately in the backend routes.

</div>

---

<div id="test-accounts">

## 🧪 Test Accounts

The following accounts are provided for testing role-based workflows.

| Role | Test Account |
|---|---|
| Super Admin | `maira@techavenue.com` |
| Asset Admin (IT) | `it.head@techavenue.com` |
| Asset Admin (HR) | `hr.head@techavenue.com` |
| Manager (IT) | `faisal.it@techavenue.com` |
| Manager (HR) | `ayesha.hr@techavenue.com` |
| Employee (IT) | `hira.it@techavenue.com` |
| Procurement Officer | `procurement@techavenue.com` |
| Finance Manager | `finance@techavenue.com` |
| Senior Management | `senior@techavenue.com` |

**Security note:** Do not publish real credentials or demo passwords in a public repository. Keep passwords and other sensitive environment values private.

</div>

---

<div id="installation">

## 🛠️ Installation & Setup

Follow these steps to run the backend locally using Docker and Docker Compose.

### Prerequisites

- Node.js
- Docker Desktop or Docker Engine
- Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/maira333-mmm/asset-management-backend.git

cd asset-management-backend
```

### 2. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
PORT=5000

DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=db
DB_PORT=5432
DB_NAME=asset_management_db

JWT_SECRET=your_super_secret_jwt_key
```

Update the database password and JWT secret according to your environment.

**Security:** Never commit actual credentials or sensitive environment values to GitHub.

### 3. Build and Start the Application

```bash
docker-compose up --build
```

Docker Compose builds the backend image and starts the configured application and PostgreSQL services.

The project contains a database initialization script at `db/init.sql`. Its execution depends on the database initialization configuration in Docker Compose.

### 4. Access the Backend API

**API Base URL**

```text
http://localhost:5000/api
```

**Swagger Documentation**

```text
http://localhost:5000/api-docs
```

The Swagger URL is available when API documentation is configured and enabled in the application.

### 5. Stop the Application

```bash
docker-compose down
```

</div>

---

<div id="structure">

## 📁 Project Structure

The backend follows a modular structure that separates database configuration, business logic, middleware, and API routes.

```text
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
```

### Directory Responsibilities

| Directory / File | Responsibility |
|---|---|
| `config/` | Database connection configuration. |
| `controllers/` | Application business logic and request handling. |
| `db/` | Database initialization resources, including `init.sql`. |
| `middleware/` | Authentication and role-verification middleware. |
| `routes/` | API endpoint definitions and controller connections. |
| `.env` | Environment-specific configuration. |
| `Dockerfile` | Backend application container configuration. |
| `docker-compose.yml` | Application and database service configuration. |
| `server.js` | Backend application entry point. |
| `README.md` | Project documentation and setup instructions. |

</div>

---

<div id="testing">

## ✅ End-to-End Testing Checklist

Use the following checklist to verify the complete asset request and return workflows.

### 📝 Asset Request Workflow

- [ ] Employee submits an asset request → `Pending`.
- [ ] Manager approves the request → `Approved_By_Manager`.
- [ ] Manager rejects a request → `Rejected`.
- [ ] Manager submits a personal request → automatically forwarded to Asset Admin.
- [ ] Asset Admin checks available departmental stock.
- [ ] Asset Admin assigns an available asset → `Assigned`.
- [ ] Asset Admin forwards an unavailable asset request to Procurement → `Pending_Procurement`.
- [ ] Procurement enters quotations and estimated cost → `Pending_Finance`.
- [ ] Finance approves a request costing up to Rs. 50,000 → `Approved_to_Buy`.
- [ ] Finance forwards a request above Rs. 50,000 → `Pending_Senior_Management`.
- [ ] Senior Management approves the high-value request → `Approved_to_Buy`.
- [ ] Finance or Senior Management rejects a request → `Rejected`.
- [ ] Procurement selects a vendor and places an order → `Ordered`.
- [ ] Asset Admin receives and registers the delivered asset → `Ready_to_Assign`.
- [ ] Asset Admin assigns the registered asset → `Assigned`.
- [ ] Employee confirms receipt → `In_Use`.

### 🔙 Asset Return Workflow

- [ ] Employee submits a return request → `Pending`.
- [ ] Asset Admin opens the return request.
- [ ] Asset Admin processes the inspection.
- [ ] Good condition → asset becomes `Available`.
- [ ] Damaged or repair condition → asset becomes `Under Maintenance`.
- [ ] Beyond repair → asset becomes `Retired`.
- [ ] No fine → return becomes `Completed`.
- [ ] Fine applied by Asset Admin → return becomes `Approved_By_RM`.
- [ ] Employee pays the fine → return becomes `Completed`.

### 🏢 Department & Category Verification

- [ ] Super Admin can view assets across all departments.
- [ ] Asset Admin can view assets belonging to their department.
- [ ] Manager can view assets belonging to their department.
- [ ] Employee can view relevant departmental and assigned assets.
- [ ] Procurement, Finance, and Senior Management can access their centralized request workflows.
- [ ] Available-assets endpoint applies the correct department restrictions.
- [ ] Parent asset categories appear as dropdown headings.
- [ ] Child categories remain selectable.

</div>

---

<div align="center">

## 🌟 Developed by Maira Alam

**Backend Developer Intern**

<p>
  <a href="https://github.com/maira333-mmm">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/>
  </a>
  <a href="https://www.linkedin.com/in/maira-a-48699630b/">
    <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"/>
  </a>
</p>

*Building structured, reliable, and secure backend solutions.*

</div>
>>>>>>> c0a5b18fe044ec4d2a9c44a3e0ca0ee185ff8620
