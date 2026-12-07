<div align="center">
📦 Asset Management System - Backend API
https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white
https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white
https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white
https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white
https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white
https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black

A complete, production-ready Backend API for an enterprise Asset Management System.

Built with Node.js, Express, and PostgreSQL, fully dockerized for seamless deployment, and packed with a robust Role-Based Access Control (RBAC) architecture.

</div>
🚀 Technologies Used
<div align="center">
⚙️ Backend Development
<p> <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white"/> <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white"/> <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white"/> <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white"/> <img src="https://img.shields.io/badge/Bcrypt.js-003B57?style=for-the-badge&logo=auth0&logoColor=white"/> <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white"/> <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black"/> </p></div>
👥 User Roles & Permissions
The system operates on a strict 4-tier role hierarchy. Each role has specific privileges:

👑 1. Admin (Super User)
Complete authority over the system.

Can Create, Read, Update, and Delete (CRUD) Assets, Categories, Vendors, and Locations.

Can create, suspend, or activate Employees and Managers.

Asset Management: Can assign assets directly to employees.

Admin Requests: Can approve or reject asset requests sent by the Reporting Manager. If an asset is not available, Admin can create a new asset and auto-assign it to the requestor.

🎯 2. Reporting Manager (RM) (Department Head)
Manages specific departments (e.g., IT, Sales).

Request Management: Approves/Rejects asset requests forwarded by the Managers.

Admin Requests: If an asset is not available in the department, RM can forward the request to the Admin.

Returns & Fines: Handles asset returns, inspects damage, and applies fines to employees if the asset is damaged.

Can create self-requests for assets.

👔 3. Manager (Team Lead)
Manages a team of employees.

Approvals: Approves/Rejects asset requests made by their direct team members.

Self-Requests: If a Manager needs an asset for themselves, they can request it, which is auto-approved and forwarded directly to the Reporting Manager.

👤 4. Employee
Can raise requests for assets (e.g., Laptops, Chairs).

Can view their assigned assets and request returns.

Can view fines applied to them and pay them.

🔄 System Workflow (How it Works)
1. Asset Request Flow
Step 1: Employee Requests — An Employee requests an asset. The status is marked as Pending.

Step 2: Manager Approval — The Manager reviews the request.

❌ If Rejected, the status changes to Rejected, and the employee is notified.

✅ If Approved, the status changes to Approved_By_Manager and is forwarded to the Reporting Manager (RM).

Step 3: RM Processing — The RM checks the department inventory.

✅ If Asset is Available: RM approves it. The status becomes Approved_By_RM. The asset is assigned, and the request is completed.

❌ If Asset is NOT Available: RM forwards an admin_asset_request to the Admin. The request status becomes Pending Admin.

Step 4: Admin Processing — The Admin views the forwarded request.

Admin can Create a New Asset and auto-assign it to the employee.

Admin can assign an available asset from the central pool.

Status becomes Approved_by_Admin and updates the chain.

(Note: Managers can also request assets for themselves. These requests are auto-approved by the system and sent directly to the RM for fulfillment).

2. Asset Return & Fine Flow
Step 1: Employee Return — Employee requests to return an assigned asset, specifying the condition (Good, Damaged, Needs Repair).

Step 2: Manager Review — Manager checks the return request and forwards it to the RM.

Step 3: RM & Fine Application — The RM has the final authority.

✅ If Good: RM accepts the return, and the asset is marked Available in inventory.

⚠️ If Damaged: The RM can apply a Fine Amount (e.g., Rs. 5000). The status changes to Approved_By_RM.

Step 4: Fine Payment — The Employee logs in and sees the fine. They can click Pay Fine, which changes the return status to Completed.

🗄️ Database Architecture
The database is highly relational and uses UUIDs for primary keys. Key tables include:

Table Name	Description
users & employees	Stores core authentication and employee details. manager_id and reporting_manager_id establish the hierarchy.
asset_requests	Stores employee requests. Tracks status, manager_comment, and rm_comment.
admin_asset_requests	Stores requests escalated to the Admin by the RM.
assets	The central inventory. Tracks asset tags, serial numbers, and availability (Available, Assigned, Under Maintenance).
asset_assignments	Tracks which asset is assigned to which employee and who approved the assignment.
asset_returns	Tracks return requests, conditions, and fine_amount.
fines	Stores specific fines issued by managers/RMs.
asset_categories, vendors, locations, departments	Supporting lookup tables.
🛠️ Installation & Setup (Dockerized)
To run this backend locally, you need Docker installed on your machine.

1️⃣ Clone the Repository
bash
git clone https://github.com/maira333-mmm/asset-management-backend.git
cd asset-management-backend
2️⃣ Environment Variables
Create a .env file in the root directory and configure the following variables:

env
PORT=5000
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=db
DB_PORT=5432
DB_NAME=asset_management_db
JWT_SECRET=your_super_secret_jwt_key
3️⃣ Run with Docker Compose
bash
docker-compose up --build
(This command will automatically create the PostgreSQL database, run the init.sql script to populate dummy data, and start the Node.js server).

4️⃣ Access the API
API Base URL: http://localhost:5000/api

Swagger Documentation: http://localhost:5000/api-docs (If Swagger is configured)

📁 Folder Structure
text
asset-management-backend/
├── config/             # Database connection setup
├── controllers/        # Business logic for APIs
├── db/                 
│   └── init.sql        # PostgreSQL schema & dummy data
├── middleware/         # JWT Auth & Role verification
├── routes/             # Express API routes (assets, requests, returns, etc.)
├── .env                # Environment variables (Ignored in Git)
├── Dockerfile          # Docker image for Node.js backend
├── docker-compose.yml  # Orchestrates Node.js + PostgreSQL
├── server.js           # Entry point
└── README.md           # Project Documentation
<div align="center">
🌟 Developed by Maira Alam
Backend Developer Intern

<a href="https://github.com/maira333-mmm"> <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white"/> </a> <a href="https://www.linkedin.com/in/maira-a-48699630b/"> <img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white"/> </a>



⭐ If you like this project, don't forget to star this repository!


❤️ Made with passion by Maira Alam

</div>
