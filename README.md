# Multi-Tenant Feature Flag System

This repository contains the codebase for a multi-tenant feature flag management system.

## Project Structure

The project is divided into a backend and multiple frontend applications:

- **`backend/`**: A Node.js/Express server handling API requests, utilizing Mongoose for MongoDB interactions and custom JWT authentication.
- **`frontend/`**: Contains three distinct applications for different user roles:
  - **`admin/`**: Frontend interface for Organization Admins to manage their users and feature flags.
  - **`super-admin/`**: Frontend interface for Super Admins to manage organizations and global settings.
  - **`user/`**: Frontend interface for End Users to interact with the application and check feature statuses.

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs
- **Frontend**: React (Vite)

## Architecture & Flow

### Roles
The system defines three primary levels of access:
- **Super Admin**: System-wide access. Manages all organizations and can view global data.
- **Organization Admin**: Tenant-level access. Manages feature flags, settings, and users specific to their organization.
- **End User**: Consumes the application. Access to certain features is determined dynamically by the feature flags set by their Organization Admin.

### Authentication (JWT)
The system uses JSON Web Tokens (JWT) for secure authentication.
- Upon successful login, the server issues a JWT containing the user's ID, role, and associated organization ID.
- The client must include this token in the `Authorization` header (as `Bearer <token>`) for all protected API requests.

### Middleware Flow
Backend routes are protected through a structured middleware pipeline:
1. **Auth Middleware**: Intercepts requests to verify the JWT. It decodes the token and attaches the user payload to the request (`req.user`). Rejects unauthorized requests.
2. **Role Authorization Middleware**: Ensures the authenticated user possesses the correct role (e.g., `super-admin`, `admin`) required to access the endpoint.
3. **Tenant Isolation**: Guarantees that `admin` and `user` roles can only interact with data (like feature flags or user profiles) that belongs to their specific `organizationId`.

## Getting Started

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Ensure you have a configured `.env` file in the `backend` directory with your environment variables (like Database URI, JWT Secret).
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

Each frontend application can be set up individually. For example, to run the `user` frontend:

1. Navigate to the specific frontend directory:
   ```bash
   cd frontend/user
   ```
2. Install dependencies (e.g., using `npm install` or `yarn`).
3. Start the application (e.g., `npm run dev` or `npm start`).

Repeat these steps for `frontend/admin` and `frontend/super-admin` as needed.
