# WorkDesk

WorkDesk is a production-ready MERN service workflow management system.

The generated project lives in:

- `Backend/` - Express, MongoDB Atlas, Mongoose API
- `Frontend/` - React, React Router DOM, Axios, Bootstrap 5 app
- `WorkDesk.postman_collection.json` - Postman examples
- `WorkDesk-Documentation.md` - beginner-friendly architecture, file, API, and data-flow documentation

Run the backend:

```bash
cd Backend
npm install
npm run dev
```

Run the frontend:

```bash
cd Frontend
npm install
npm start
```

Add your MongoDB Atlas connection string to `Backend/.env` before starting the backend.

Public users can create a service request without logging in. After creation, the app opens the request tracking page, which refreshes status progress while logged-in staff update the ticket.

## Assumptions

- Admins can send `forceStatus: true` on `PUT /api/v1/requests/:id` to bypass the normal `Pending -> In Progress -> Resolved` lifecycle order for edge cases such as reopening a resolved ticket. Non-admin status changes preserve the existing lifecycle validation behavior.
- Public request tracking uses the request `_id` as the tracking ID, so anyone with that exact ID can view that request's progress.
