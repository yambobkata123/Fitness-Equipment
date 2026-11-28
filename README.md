# FitGear — Fitness Equipment Exchange

FitGear is a community marketplace for buying and selling new and pre-loved fitness equipment. Browse listings without an account, then register to publish and manage your own equipment.

## Functional Guide

### 1. Application Purpose

FitGear helps people find affordable fitness equipment and gives unused gear a second life. Members can browse equipment by category, view listing details, and publish their own listings.

### 2. User Roles

**Guest**
- View the home page and public equipment catalog.
- Search by keyword and filter by equipment category.
- View listing details.
- Register or log in.

**Authenticated member**
- Keep their session after refreshing the page.
- Create equipment listings and view their personal dashboard.
- Edit or delete only their own listings.
- Browse and view all public listings.

### 3. Public and Member Features

**Public features**
- Home page with equipment categories.
- Searchable, filterable catalog and individual listing details.
- Registration and login forms with validation and feedback.

**Authenticated features**
- Protected dashboard showing the member's own listings.
- Validated create and edit forms.
- Delete confirmation and ownership enforcement by the REST API.
- Logout and persistent login between page refreshes.

### 4. Main Application Flow

1. A visitor opens the home page and browses the equipment catalog.
2. They search or filter by category, then open a listing to view its details.
3. They register or log in to publish equipment.
4. The member creates a listing with its name, brand, category, condition, price, image URL, and pickup location.
5. The listing is saved in MongoDB and appears in the public catalog and the member's dashboard.
6. Its owner can edit or remove it from the dashboard. The API rejects changes from other users.

### 5. Data Structure

**Equipment listing**
- `_id`, `name`, `description`, `brand`
- `category` (`Cardio`, `Strength`, `Free Weights`, `Accessories`, `Recovery`, `Apparel`)
- `condition` (`New`, `Like new`, `Good`, `Fair`)
- `price`, optional `discountPrice` (must be lower than `price`), `imageUrl`, `location`
- `owner` (reference to the user who created the listing)
- `createdAt`, `updatedAt`

**User**
- `_id`, `name`, `email`, `passwordHash`
- `createdAt`, `updatedAt`

Passwords are hashed before storage. The API never returns the password hash.

### 6. Project Architecture

```text
client/
  src/app/core/       Models, API/auth services, interceptor, and route guards
  src/app/pages/      Home, catalog, details, login/register, dashboard, listing form
  src/styles.css      Shared responsive design system
server/
  src/models/         Mongoose User and Equipment schemas
  src/routes/         Authentication and equipment REST endpoints
  src/middleware/     Authentication, request validation, and error handling
  src/app.js          Express application and API routing
  src/seed.js         Optional MongoDB demo data
```

### 7. Technologies Used

- Angular standalone components, Angular Router, and reactive forms
- TypeScript interfaces and RxJS Observables/operators
- Node.js and Express REST API
- MongoDB with Mongoose
- JSON Web Tokens (JWT) and bcryptjs authentication
- CSS for responsive layouts and component styling

### 8. How to Run the Project

**Requirements:** Node.js 20.19+ and a running MongoDB Community Server or MongoDB Atlas database.

1. Start MongoDB locally, or prepare a MongoDB connection string.
2. In a terminal, configure and start the API:

   ```powershell
   cd server
   Copy-Item .env.example .env
   # Edit .env and set MONGODB_URI and a private JWT_SECRET of at least 32 characters.
   npm install
   npm run seed
   npm run dev
   ```

   The API runs at `http://localhost:3000`. The seed script is optional and creates sample equipment plus a demo account (`demo@fitgear.local` / `FitGearDemo2026!`).

3. In a second terminal, start Angular:

   ```powershell
   cd client
   npm install
   npm start
   ```

4. Open `http://localhost:4200`.

The client uses `http://localhost:3000/api`; set `CLIENT_ORIGIN` in `server/.env` if the client runs on a different origin.

## REST API

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/auth/me` | Authenticated | Get the current account |
| `GET` | `/api/equipment` | Public | Browse, search, and filter listings |
| `GET` | `/api/equipment/:id` | Public | Read one listing |
| `GET` | `/api/equipment/mine` | Authenticated | View the current member's listings |
| `POST` | `/api/equipment` | Authenticated | Create a listing |
| `PATCH` | `/api/equipment/:id` | Owner only | Update a listing |
| `DELETE` | `/api/equipment/:id` | Owner only | Delete a listing |
| `GET` | `/api/health` | Public | Check API availability |

Protected API requests use `Authorization: Bearer <token>`. The API validates input and enforces listing ownership independently of the Angular route guards.

## Retake Exam Checklist

- [x] Public home, catalog, login, and registration pages
- [x] Private member dashboard and user-specific equipment management
- [x] Angular routes with parameterized equipment detail/edit routes
- [x] MongoDB-backed equipment collection with create, read, update, and delete
- [x] JWT persistence, route guards, form validation, and API error/empty states
- [x] TypeScript interfaces, services, lifecycle hooks, RxJS operators, and currency/date pipes
- [x] Publish the repository as public on GitHub and submit its link
- [x] Build at least five meaningful commits across at least three different calendar days; keep the real development history (do not combine everything into one commit)
- [x] Run through the app locally with MongoDB before submission
