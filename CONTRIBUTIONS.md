# Team Contributions - Community Opus

This document outlines the contributions and division of labor for the 4 team members who built the Community Opus platform. The workload was distributed to ensure everyone gained experience across different layers of the MERN stack while taking ownership of specific domains.

---

## 1. Team Member 1 (Lead Backend Developer)
**Focus:** Server Architecture, Authentication, and Database Configuration

* **Initial Setup:** Initialized the Node.js/Express server and configured the overall directory structure (`server/`).
* **Database Management:** Configured MongoDB connection (`config/db.js`) and handled Mongoose schemas.
* **Authentication Subsystem:** 
  * Created the `User` model.
  * Implemented `POST /api/auth/register` and `POST /api/auth/login` controllers.
  * Developed the JWT authentication middleware (`middleware/auth.js`) for protecting routes.
* **Security & Environment:** Handled password hashing (bcrypt), JWT expiration, and `.env` variable configuration.

## 2. Team Member 2 (API & Features Engine)
**Focus:** Core API Logic, Problem Tracking, and Voting Systems

* **Core Models:** Designed and implemented the schemas for `Problem`, `Solution`, and `Comment` models, including complex embedded arrays for tracking statuses.
* **Problem & Solution API:** 
  * Built endpoints to create, fetch, update, and delete problems (`/api/problems`).
  * Built endpoints for suggesting solutions (`/api/problems/:id/solutions`).
* **Interactive Features:** 
  * Implemented the voting logic (`POST /api/solutions/:id/vote`).
  * Implemented the implementation tracking update route (`PATCH /api/problems/:id/status`).
  * Implemented the "select/mark solution" route (`PATCH /api/problems/:id/select-solution`).
* **Error Handling:** Centralized standard API error handling responses and validation.

## 3. Team Member 3 (Lead Frontend Developer)
**Focus:** UI/UX Design, Base Application Structure, and Component Library

* **Frontend Groundwork:** Configured the React (Vite) client, React Router DOM, and fundamental page routing structure.
* **Global Styling & Theming:** Authored `index.css`, establishing the modern UI theme with glassmorphism cards, gradients, and responsive layouts.
* **Component Library:** Designed and created reusable stateless components including:
  * `Navbar` and `Footer`
  * `ProblemCard` and `StatusBadge`
* **Static Pages:** Built the `Home`, `NotFound`, and structural frames for main content areas, ensuring mobile-responsiveness across the board.

## 4. Team Member 4 (Frontend Integration & State Management)
**Focus:** Data Fetching, Global State, and Complex Page Logic

* **API Interceptors:** Built the Axios API client wrapper (`api/client.js`) to seamlessly inject JWT tokens and handle 401 Unauthorized errors gracefully.
* **Global State (Auth):** Implemented the React `AuthContext` to manage the lifecycle of user sessions across the app.
* **Protected Routes:** Created the `ProtectedRoute` component to secure authenticated views (like `/post` and `/dashboard`).
* **Complex Data Binding:** 
  * Built the `ProblemDetails` page and integrated the real-time voting UI, comment discussion rendering, and solution submission forms.
  * Built the `Dashboard` and `PostProblem` views, linking them to local component state and the backend API.
