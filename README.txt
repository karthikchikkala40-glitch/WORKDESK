WorkDesk – Service Workflow Management System:
WorkDesk is a full-stack MERN application for managing service requests through the lifecycle:
Pending → In Progress → Resolved

🚀 Features
👨‍🎓 Public Users
Create requests without login

Redirected to live tracking page (auto-refresh every 5s)

👩‍💼 Employees
Staff login required

View service queue

Update request status in order

👑 Admins
Assign requests

Delete requests

Override lifecycle with forceStatus

🔐 Security
JWT Authentication

Bcrypt password hashing

Role-based access control

🛠️ Tech Stack
Frontend: React, React Router, Axios, Bootstrap 5

Backend: Node.js, Express.js

Database: MongoDB Atlas, Mongoose

Auth: JWT, BcryptJS

⚙️ Setup
Backend:
cd Backend:
npm install express 
node MyServer.js
Configure .env with PORT, MONGO_URI, JWT_SECRET, etc.
Seed admin: node seedAdmin.js

Frontend:
cd Frontend
npm create vite@latest   # create project
npm install              # install dependencies
npm install react-router-dom axios bootstrap
npm run dev              # start dev server

Open: http://localhost:3000

📡 API Routes
POST /api/v1/auth/register

POST /api/v1/auth/login

GET /api/v1/auth/me

POST /api/v1/requests (public create)

GET /api/v1/requests (staff queue)

GET /api/v1/requests/:id (public tracking)

PUT /api/v1/requests/:id (update)

DELETE /api/v1/requests/:id (admin only)

🎯 Flows
Public: /create-request → /view-request/:id

Staff: /login → /requests

Admin: /login → /admin

📄 Assumptions
Tracking uses request _id

Employees follow lifecycle order

Admins can bypass with forceStatus