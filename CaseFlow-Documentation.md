# CaseFlow - Smart Service Workflow Management System

CaseFlow is a MERN application for creating, viewing, assigning, updating, deleting, and tracking service requests through the lifecycle `Pending -> In Progress -> Resolved`.

## Project Structure

```text
Backend/
  config/db.js
  controllers/requestController.js
  middleware/errorHandler.js
  models/Request.js
  routes/requestRoutes.js
  .env
  .env.example
  MyServer.js
  package.json
  package-lock.json

Frontend/
  public/favicon.svg
  src/components/HeaderComponent.js
  src/components/FooterComponent.js
  src/components/RequestListComponent.js
  src/components/CreateRequestComponent.js
  src/components/ViewRequestComponent.js
  src/components/UpdateRequestComponent.js
  src/services/RequestService.js
  src/styles/app.css
  src/App.js
  src/index.js
  index.html
  vite.config.js
  package.json
  package-lock.json

CaseFlow.postman_collection.json
CaseFlow-Documentation.md
```

## Installation Guide

1. Open `Backend/.env`.
2. Paste your MongoDB Atlas connection string into `MONGO_URI`.
3. Install and run the backend:

```bash
cd Backend
npm install
npm run dev
```

4. In another terminal, install and run the frontend:

```bash
cd Frontend
npm install
npm start
```

5. Open `http://localhost:3000`.

## MongoDB Atlas Connection Setup

Create a MongoDB Atlas cluster, create a database user, allow your IP address in Network Access, then copy the driver connection string from Atlas. Put the exact string in `Backend/.env`.

```env
PORT=8080
MONGO_URI=your exact MongoDB Atlas connection string
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

The backend reads these values with `dotenv` and connects through `mongoose.connect()`.

## Backend Files

### `Backend/package.json`

Purpose: Defines backend metadata, dependencies, and run commands.

Imports: This is JSON, so it has no JavaScript imports.

Dependencies:

- `express`: Creates the HTTP API server.
- `mongoose`: Connects Node.js to MongoDB Atlas and defines models.
- `dotenv`: Loads variables from `.env`.
- `cors`: Allows the React frontend to call the backend.
- `nodemon`: Restarts the server during development.

Scripts:

- `npm run dev`: Runs `nodemon MyServer.js`.
- `npm start`: Runs `node MyServer.js`.

### `Backend/package-lock.json`

Purpose: Locks exact installed backend dependency versions so installs are repeatable.

Imports: This is JSON, so it has no JavaScript imports.

### `Backend/.env` and `Backend/.env.example`

Purpose: Store environment-specific settings outside source code.

Variables:

- `PORT`: Backend port. The app uses `8080`.
- `MONGO_URI`: MongoDB Atlas connection string.
- `NODE_ENV`: Environment name.
- `FRONTEND_URL`: The frontend origin allowed by CORS.

### `Backend/config/db.js`

Purpose: Connects the backend to MongoDB Atlas.

Import:

- `mongoose`: Used to call `mongoose.connect()`.

Function:

- `connectDB()`: Reads `MONGO_URI`, checks that it exists, connects to MongoDB, logs success, and throws a clear error if the connection fails.

### `Backend/models/Request.js`

Purpose: Defines the MongoDB document structure for service requests.

Import:

- `mongoose`: Used to create the schema and model.

Schema fields:

- `requestTitle`: Required text, minimum 3 characters.
- `description`: Required text, minimum 10 characters.
- `category`: Required text.
- `priority`: Must be `Low`, `Medium`, or `High`; defaults to `Medium`.
- `status`: Must be `Pending`, `In Progress`, or `Resolved`; defaults to `Pending`.
- `assignedTo`: Defaults to `Unassigned`.
- `createdAt`: Defaults to the current date and time.

Export:

- `mongoose.model("Request", requestSchema)`: Gives controllers a model for creating and reading request documents.

### `Backend/controllers/requestController.js`

Purpose: Contains all CRUD business logic.

Imports:

- `mongoose`: Validates MongoDB ObjectIds.
- `Request`: The Mongoose model.

Helpers:

- `asyncHandler(controller)`: Sends async errors to Express error middleware.
- `createHttpError(statusCode, message)`: Creates errors with HTTP status codes.
- `ensureValidObjectId(id)`: Rejects invalid MongoDB IDs before querying.
- `isValidStatusTransition(currentStatus, nextStatus)`: Allows only `Pending -> In Progress -> Resolved`.

Controller functions:

- `createRequest(req, res)`: Creates a request from title, description, category, and priority.
- `getAllRequests(req, res)`: Fetches all requests sorted by newest first.
- `getRequestById(req, res)`: Fetches one request by ID and returns 404 when missing.
- `updateRequest(req, res)`: Updates status and assigned technician while enforcing lifecycle order.
- `deleteRequest(req, res)`: Deletes one request and returns a success message.

### `Backend/routes/requestRoutes.js`

Purpose: Maps API URLs to controller functions.

Imports:

- `express`: Creates the router.
- Controller functions from `requestController.js`.

Routes:

- `POST /`: Create request.
- `GET /`: Get all requests.
- `GET /:id`: Get one request.
- `PUT /:id`: Update request status or technician.
- `DELETE /:id`: Delete request.

Because `MyServer.js` mounts this router at `/api/v1/requests`, the full create route is `POST /api/v1/requests`.

### `Backend/middleware/errorHandler.js`

Purpose: Converts backend errors into consistent JSON responses.

Function:

- `errorHandler(error, req, res, next)`: Handles validation errors, invalid IDs, duplicate values, database connection errors, and unexpected server errors.

Response shape:

```json
{
  "success": false,
  "message": "Error Message"
}
```

### `Backend/MyServer.js`

Purpose: Starts the Express server.

Imports:

- `express`: Creates the app.
- `dotenv`: Loads `.env`.
- `cors`: Enables frontend access.
- `connectDB`: Connects MongoDB.
- `requestRoutes`: Adds request APIs.
- `errorHandler`: Handles all errors.

Main setup:

- Calls `dotenv.config()`.
- Enables CORS for `FRONTEND_URL`.
- Enables `express.json()`.
- Adds `GET /api/health`.
- Mounts request routes at `/api/v1/requests`.
- Adds a 404 handler.
- Adds the global error handler.
- Starts the server after MongoDB connects.

## Backend APIs

### Create Request

`POST /api/v1/requests`

Request body:

```json
{
  "requestTitle": "Network Issue",
  "description": "Internet not working in Lab 2",
  "category": "IT Support",
  "priority": "High"
}
```

Returns the created request with default `status` as `Pending`, default `assignedTo` as `Unassigned`, and a generated `createdAt`.

### Get All Requests

`GET /api/v1/requests`

Returns all requests sorted by latest first.

### Get Request By ID

`GET /api/v1/requests/:id`

Returns one request. Invalid IDs return `400`; missing records return `404`.

### Update Request

`PUT /api/v1/requests/:id`

Request body:

```json
{
  "status": "In Progress",
  "assignedTo": "John Technician"
}
```

Only status and technician are updated. Status must move in order.

### Delete Request

`DELETE /api/v1/requests/:id`

Deletes one request and returns a success message.

## Frontend Files

### `Frontend/package.json`

Purpose: Defines frontend dependencies and scripts.

Imports: This is JSON, so it has no JavaScript imports.

Dependencies:

- `react` and `react-dom`: Build the UI.
- `react-router-dom`: Handles browser routes.
- `axios`: Calls the backend APIs.
- `bootstrap`: Provides responsive UI styles.
- `vite`: Runs and builds the React app.

Scripts:

- `npm start`: Runs the React app on port `3000`.
- `npm run build`: Creates a production build.

### `Frontend/package-lock.json`

Purpose: Locks exact installed frontend dependency versions so installs are repeatable.

Imports: This is JSON, so it has no JavaScript imports.

### `Frontend/index.html`

Purpose: Browser entry page for Vite.

Important line:

- `<script type="module" src="/src/index.js"></script>` loads the React app.

### `Frontend/vite.config.js`

Purpose: Configures Vite for React.

Imports:

- `defineConfig`: Gives Vite a typed configuration shape.
- `normalizePath`: Makes Windows and Unix paths consistent inside the custom Vite plugin.
- `transformWithOxc`: Converts JSX in source `.js` files before Vite import analysis.
- `react`: Enables React fast refresh support.

Functions:

- `jsAsJsxPlugin()`: A small pre-transform plugin that keeps the requested `.js` file names while allowing JSX syntax in the modern Vite 8 build pipeline.

Configuration:

- `optimizeDeps.rolldownOptions.moduleTypes[".js"]`: Lets Vite dependency scanning treat source `.js` files as JSX during development.

### `Frontend/public/favicon.svg`

Purpose: Browser tab icon for CaseFlow.

### `Frontend/src/index.js`

Purpose: Starts React.

Imports:

- `React`: Enables React strict mode.
- `createRoot`: Mounts React into the page.
- Bootstrap CSS and JS: Provides styles and navbar behavior.
- `app.css`: Custom CaseFlow styles.
- `App`: Main route component.

Functionality:

- Finds the `root` div from `index.html`.
- Renders `<App />` inside `<React.StrictMode>`.

### `Frontend/src/App.js`

Purpose: Defines the page layout and routes.

Imports:

- `BrowserRouter`, `Routes`, `Route`, `Link`: Configure navigation.
- Header, footer, list, create, view, and update components.

Components:

- `HomePage`: Dashboard landing screen.
- `NotFoundPage`: 404 page for unknown routes.
- `App`: Wraps the app with router, header, main content area, and footer.

Routes:

- `/`: Home.
- `/requests`: All requests.
- `/create-request`: Create request.
- `/view-request/:id`: View one request.
- `/update-request/:id`: Update status and technician.
- `*`: 404 page.

### `Frontend/src/services/RequestService.js`

Purpose: Centralizes all Axios API calls.

Import:

- `axios`: HTTP client.

Constants:

- `API_BASE_URL`: Defaults to `http://localhost:8080/api/v1/requests`.
- `apiClient`: Axios instance with base URL, JSON headers, and timeout.

Functions:

- `getErrorMessage(error)`: Converts Axios errors into user-friendly text.
- `handleApiError(error)`: Throws a normal JavaScript error.
- `createRequest(requestData)`: Calls `POST /`.
- `getAllRequests()`: Calls `GET /`.
- `getRequestById(id)`: Calls `GET /:id`.
- `updateRequest(id, requestData)`: Calls `PUT /:id`.
- `deleteRequest(id)`: Calls `DELETE /:id`.

### `Frontend/src/components/HeaderComponent.js`

Purpose: Responsive Bootstrap navbar.

Import:

- `NavLink`: Creates navigation links with active route styling.

Component:

- `HeaderComponent`: Shows CaseFlow brand and links for Home, Create Request, and All Requests.

### `Frontend/src/components/FooterComponent.js`

Purpose: Footer content.

Component:

- `FooterComponent`: Shows project name, team name, and copyright year.

### `Frontend/src/components/CreateRequestComponent.js`

Purpose: Form for creating a new service request.

Imports:

- `useState`: Stores form state and errors.
- `useNavigate`: Redirects after successful creation.
- `RequestService`: Calls the backend.

Functions:

- `validateForm()`: Checks required fields and minimum lengths.
- `handleChange(event)`: Updates the correct form field.
- `handleSubmit(event)`: Prevents browser reload, validates, sends data to backend, and redirects to `/requests`.

### `Frontend/src/components/RequestListComponent.js`

Purpose: Displays all requests in a searchable, filterable, paginated table.

Imports:

- `useEffect`, `useMemo`, `useState`: Manage data, computed filters, loading, and pagination.
- `Link`, `useLocation`, `useNavigate`: Route links and success messages.
- `RequestService`: Calls APIs.

Functions:

- `fetchRequests()`: Loads all requests from backend.
- `handleDelete(id)`: Confirms and deletes a request.

Features:

- Search by title, category, or technician.
- Filter by status and priority.
- Pagination with 5 rows per page.
- Loading spinner.
- Empty state UI.
- Bootstrap status and priority badges.

### `Frontend/src/components/ViewRequestComponent.js`

Purpose: Displays one request in a professional card layout.

Imports:

- `useEffect`, `useState`: Load request data.
- `Link`, `useParams`: Read the route ID and navigate.
- `RequestService`: Calls API.

Functionality:

- Fetches one request using the URL ID.
- Shows title, description, category, priority, status, technician, and created date.
- Provides a link to update the request.

### `Frontend/src/components/UpdateRequestComponent.js`

Purpose: Admin screen for updating lifecycle status and assigned technician.

Imports:

- `useEffect`, `useMemo`, `useState`: Load request, compute allowed statuses, save form state.
- `Link`, `useParams`: Read route ID and navigate.
- `RequestService`: Calls update API.

Functions:

- `allowedStatuses`: Lets a request stay in the same status or move one step forward.
- `handleChange(event)`: Updates form fields.
- `handleSubmit(event)`: Sends status and assigned technician to backend and shows confirmation.

### `Frontend/src/styles/app.css`

Purpose: Custom UI styling on top of Bootstrap.

Styles include:

- CaseFlow theme colors.
- Dashboard spacing.
- Workflow panel.
- Cards, forms, buttons, detail grids, empty states, and responsive table behavior.

## Complete Frontend-Backend Data Flow

1. User opens `http://localhost:3000`.
2. React Router shows the matching page.
3. A component calls a method in `RequestService.js`.
4. `RequestService.js` sends an Axios request to `http://localhost:8080/api/v1/requests`.
5. Express receives the request in `MyServer.js`.
6. Express forwards the request to `requestRoutes.js`.
7. The route calls the matching controller function.
8. The controller uses the `Request` Mongoose model.
9. Mongoose reads or writes data in MongoDB Atlas.
10. Controller returns JSON to the frontend.
11. React updates the UI with loading, success, error, table, form, or card states.

## Project Architecture Diagram

```mermaid
flowchart LR
  U["User Browser"] --> R["React App"]
  R --> C["React Components"]
  C --> S["RequestService.js / Axios"]
  S --> A["Express API"]
  A --> RT["requestRoutes.js"]
  RT --> CTRL["requestController.js"]
  CTRL --> M["Request Mongoose Model"]
  M --> DB["MongoDB Atlas"]
  A --> EH["errorHandler.js"]
```

## Data Flow Diagram

```mermaid
sequenceDiagram
  participant User
  participant React
  participant Axios
  participant Express
  participant Controller
  participant MongoDB

  User->>React: Submit or view service request
  React->>Axios: Call RequestService method
  Axios->>Express: HTTP request to /api/v1/requests
  Express->>Controller: Route to controller
  Controller->>MongoDB: Mongoose query or write
  MongoDB-->>Controller: Request data
  Controller-->>Express: JSON response
  Express-->>Axios: API response
  Axios-->>React: Parsed data or error
  React-->>User: Updated UI
```

## Postman Collection

Import `CaseFlow.postman_collection.json` into Postman. The collection includes:

- Create Request
- Get All Requests
- Get Request By ID
- Update Request
- Delete Request

Set `request_id` after creating or listing a request.
