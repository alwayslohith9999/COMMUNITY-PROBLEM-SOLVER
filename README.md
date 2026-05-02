# CommunityOpus — Community Problem Solver

A full-stack **MERN** platform that empowers citizens to **report local community problems**, **suggest solutions**, **vote** on the best ideas, **discuss**, and **track implementation** — built end-to-end from the project specification in `Community Problem Solver.pdf`.

> Tech: **React (Vite) · Node.js · Express · MongoDB (Mongoose) · JWT auth**

---

## 1. Project map (matches the PDF)

| PDF requirement | Implementation |
|---|---|
| 3-tier architecture (Presentation / Application / Data) | `client/` (React) · `server/` (Express) · MongoDB via Mongoose |
| Email-based authentication | `POST /api/auth/register`, `POST /api/auth/login` (JWT) |
| Post community problems | `POST /api/problems`, page `/post` |
| Suggest multiple solutions | `POST /api/problems/:id/solutions` on the detail page |
| Voting system | `POST /api/solutions/:id/vote` (toggle) — one vote per user |
| Discussion / collaboration | `POST /api/problems/:id/comments` |
| Implementation tracking | `PATCH /api/problems/:id/status` adds an entry to a public timeline |
| Mark a chosen solution | `PATCH /api/problems/:id/select-solution` |
| Suggested DB collections (Users / Problems / Solutions / Votes / Tracking) | `User`, `Problem` (with embedded `tracking` updates and `selectedSolution`), `Solution` (with `voters[]`), `Comment` |
| User Flow / Solution Flow / Tracking Flow | Realised across `Home → Register/Login → Dashboard → Problem Details` |

---

## 2. Prerequisites

- **Node.js 18+** and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas connection string

> If you don't have local Mongo, install MongoDB Community Edition or use a free Atlas cluster and put its URI in `server/.env`.

---

## 3. Setup

From the project root (`community-opus/`):

```bash
# 1. Install all dependencies (server + client + root tools)
npm install
npm run install:all
```

Configure the backend environment (already created with sane defaults):

```bash
# server/.env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/community_opus
JWT_SECRET=community_opus_dev_secret_change_me_in_production
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

> Change `MONGO_URI` if you're using Atlas, and **always** change `JWT_SECRET` for any non-local deployment.

---

## 4. Run the app

Start both servers together (recommended):

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
# Terminal 1 — backend (http://localhost:5000)
npm run dev:server

# Terminal 2 — frontend (http://localhost:5173)
npm run dev:client
```

Then open **http://localhost:5173** in your browser.

The Vite dev server proxies `/api/*` to the Express server on port `5000`, so the frontend simply calls `/api/...`.

---

## 5. Try the full flow

1. Click **Get Started** and create an account.
2. Click **Report a problem**, fill in title, description, location and category.
3. Open the new problem from the dashboard.
4. Suggest one or more **solutions**, then **vote** on them (one vote per user, toggleable).
5. As the **reporter** (or an `authority`/`admin` user), use the right-side panel to:
   - **Mark** a community-favoured solution as selected.
   - **Update status** (Reported → Acknowledged → In Progress → Resolved / Rejected) — every change is appended to the public **implementation timeline**.
6. Use the **discussion** section to collaborate.

> To make a user an authority for testing, update their `role` in MongoDB to `"authority"` or `"admin"`.

---

## 6. Project structure

```
community-opus/
├─ server/                  # Express + MongoDB API
│  ├─ server.js
│  ├─ config/db.js
│  ├─ models/               # User, Problem, Solution, Comment
│  ├─ controllers/          # auth, problem, solution, comment
│  ├─ routes/               # /api/auth, /api/problems, /api/solutions, /api/comments
│  └─ middleware/           # JWT auth, error handlers
└─ client/                  # React (Vite) frontend
   ├─ index.html
   ├─ vite.config.js
   └─ src/
      ├─ main.jsx, App.jsx
      ├─ api/client.js          # axios instance + JWT interceptor
      ├─ context/AuthContext.jsx
      ├─ components/            # Navbar, Footer, ProblemCard, StatusBadge, ProtectedRoute
      ├─ pages/                 # Home, Login, Register, Dashboard, PostProblem, ProblemDetails, NotFound
      └─ styles/index.css       # Modern UI theme (gradients, glass cards, responsive)
```

---

## 7. REST API summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | – | Create account, returns `{ user, token }` |
| `POST` | `/api/auth/login` | – | Login, returns `{ user, token }` |
| `GET`  | `/api/auth/me` | ✅ | Current user |
| `GET`  | `/api/problems` | – | List problems (filters: `q`, `status`, `category`, `sort`, `mine`) |
| `GET`  | `/api/problems/stats` | – | Aggregate stats |
| `POST` | `/api/problems` | ✅ | Create new problem |
| `GET`  | `/api/problems/:id` | – | Detail with solutions + comments |
| `DELETE` | `/api/problems/:id` | ✅ owner/admin | Delete problem (and its solutions/comments) |
| `PATCH` | `/api/problems/:id/status` | ✅ owner/authority | Add a tracking update |
| `PATCH` | `/api/problems/:id/select-solution` | ✅ owner/authority | Mark a solution as selected |
| `POST` | `/api/problems/:id/solutions` | ✅ | Suggest a solution |
| `POST` | `/api/solutions/:id/vote` | ✅ | Toggle vote on a solution |
| `DELETE` | `/api/solutions/:id` | ✅ owner/admin | Delete a solution |
| `POST` | `/api/problems/:id/comments` | ✅ | Add a comment |
| `DELETE` | `/api/comments/:id` | ✅ author/admin | Delete a comment |

---

## 8. Build for production

```bash
# Build the frontend bundle (outputs to client/dist)
npm --prefix client run build

# Run the API server
npm --prefix server start
```

To deploy as a single service, host the `client/dist` folder on any static host (Vercel, Netlify, Nginx) and point it at the API URL, or serve `client/dist` from Express by adding `app.use(express.static(...))` in `server/server.js`.

---

## 9. Optional advanced features (from the PDF)

These are noted in the PDF as "advanced" and easy extensions of the current schema:

- 🗺️ Location-based mapping (add `lat/lng` to `Problem` and use Leaflet/Mapbox)
- 🔔 Notifications (email/in-app on status updates)
- 🤖 AI-suggested solutions (call OpenAI on problem creation)
- 📱 Mobile app (React Native sharing the same API)
- 🏛️ Authority integration (already supported via `role: "authority"`)

---

## Learning outcomes covered

- Full-stack MERN development & architecture
- JWT-based authentication
- REST API design with proper resource modelling
- Voting & discussion subsystems with referential data
- Status timeline / audit trail design
- Modern, responsive React UI with reusable components
