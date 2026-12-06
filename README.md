# LMS Frontend

A React single-page frontend for the LMS platform. It provides separate learner and administrator/trainer experiences and connects to the LMS REST API.

## Current functionality

- Login and learner registration.
- Authentication state is managed by the Redux Toolkit auth slice; the current profile is fetched after login and the session is persisted in `sessionStorage`.
- Role-aware navigation for learners, administrators, and trainers.
- Protected routes for signed-in users and role-restricted learner, administrator, and trainer pages.
- User profile page.
- Public course catalogue and learner-only course details page with course description, objectives, metadata, and available modules.
- Learner course enrollment and cancellation from course details; enrolled courses are listed on the learner enrolments page.
- Learner enrolments page with search, loading, error, empty, and retry states.
- Administrator/trainer course management: list and search courses, view course details, create and edit courses, publish or unpublish courses, archive courses, and permanently delete courses.
- Administrator/trainer module management: list published modules, create modules as drafts, view and edit module details, publish or unpublish modules, and permanently delete modules with their associated content.
- Administrator and trainer dashboards with statistics loaded from their respective API endpoints.
- Administrator user management: list and search users, create accounts, change a user's role, and activate or suspend an account.
- The learner course modules route at `/courses/modules` exists, but the sequential learning reader and completion tracking are not implemented yet.

## Routes

| Path | Access | Page |
| --- | --- | --- |
| `/login` | Guest | Sign in |
| `/register` | Guest | Create a learner account |
| `/courses` | Public | Browse courses |
| `/profile` | Signed in | View the current user's profile |
| `/enrollments/my` | Learner | View and search enrolled courses |
| `/courses/:courseId` | Learner | View course details, enroll or cancel enrollment, and see modules when enrolled |
| `/courses/modules` | Learner | Course modules page (learning reader not implemented) |
| `/dashboard` | Administrator or trainer | View role-specific LMS statistics |
| `/manage/courses` | Administrator or trainer | Manage courses |
| `/manage/courses/new` | Administrator or trainer | Create a course |
| `/manage/courses/:courseId` | Administrator or trainer | View course details and open module management |
| `/manage/courses/:courseId/edit` | Administrator or trainer | Edit a course |
| `/manage/courses/:courseId/modules` | Administrator or trainer | List published modules and manage publishing or deletion |
| `/manage/courses/:courseId/modules/new` | Administrator or trainer | Create a module draft |
| `/manage/courses/:courseId/modules/:moduleId/edit` | Administrator or trainer | View and edit a module, publish or unpublish it, or delete it |
| `/manage/users` | Administrator | Search users, change roles, and manage account status |
| `/manage/users/new` | Administrator | Create a user account |

Unknown routes redirect to a role-appropriate page or to login.

## Technology

- React 19
- React Router 8
- Vite 8
- Tailwind CSS 4
- JavaScript with JSX
- REST requests through Axios with a shared API client and bearer token interceptor
- API data loading and form actions managed with React `useEffect` and `useState`

TanStack Query is not currently integrated.

## Project structure

```text
src/
├── components/                 # Shared UI, loader, icons, and route guards
├── features/
│   ├── auth/
│   │   ├── components/         # Login and registration forms
│   │   ├── contexts/            # AuthContext and useAuth
│   │   ├── pages/               # Login and registration pages
│   │   └── services/            # Authentication and profile requests
│   ├── courses/
│   │   ├── components/          # Course cards
│   │   ├── pages/
│   │   │   ├── admin/           # List, create, and edit courses
│   │   │   └── public/          # Public course catalogue
│   │   └── services/            # Course API requests
│   ├── dashboard/
│   │   ├── pages/                # Admin and trainer statistics dashboard
│   │   └── services/             # Role-specific statistics requests
│   ├── enrollments/
│   │   ├── pages/learner/       # Learner enrolments
│   │   └── services/            # Enrolment API requests
│   ├── users/
│   │   ├── pages/admin/          # User list and separate create-user page
│   │   └── services/             # Admin user API requests
│   ├── modules/
│   │   ├── components/           # Shared module form
│   │   ├── pages/admin/          # Module list, create, and edit pages
│   │   ├── pages/learner/        # Learner modules route placeholder
│   │   └── services/             # Module API requests
│   └── profile/pages/           # User profile
├── layouts/                     # Guest and authenticated layouts
├── services/api.js              # Shared Axios client and authenticated request helpers
├── App.jsx                      # Route definitions and route composition
└── main.jsx                     # React entry point, BrowserRouter, AuthProvider
```

Feature-specific API functions live beside their feature. The shared API helper is in `src/services/api.js`. Authentication state and actions are provided by `AuthContext` and accessed with `useAuth()`.

## Backend configuration

Set `VITE_BASE_URL` in the project root `.env` file:

```env
VITE_BASE_URL=https://api.mohamed-bouth.dev
```

Replace the value with the base URL of your running backend when needed. The frontend currently calls these API paths:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/profiles/me`
- `GET /api/courses`
- `GET /api/trainer/courses`
- `GET /api/courses/manage/:courseId`
- `POST /api/courses`
- `PATCH /api/courses/:courseId`
- `PATCH /api/courses/:courseId/publish` or `PATCH /api/courses/:courseId/unpublish`
- `PATCH /api/courses/:courseId/archived`
- `GET /api/enrollments/me`
- `POST /api/enrollments/courses/:courseId/enroll`
- `PATCH /api/enrollments/:enrollmentId/cancel`
- `GET /api/courses/:courseId`
- `GET /api/courses/:courseId/modules` (published modules)
- `POST /api/modules/courses/:courseId`
- `GET /api/modules/:moduleId`
- `PUT /api/modules/:moduleId`
- `PATCH /api/modules/:moduleId/publish`
- `PATCH /api/modules/:moduleId/unpublish`
- `DELETE /api/modules/:moduleId` (hard-delete module and associated content)
- `DELETE /api/courses/:courseId` (hard-delete course and associated data)
- `GET /api/admin/statistics`
- `GET /api/trainer/statistics`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `PATCH /api/admin/users/:userId`

The admin user API accepts `name`, `email`, `password`, `role`, and `accountStatus` when creating a user. Updates support the editable user fields exposed by the backend; the UI currently provides role and account-status updates. Passwords are only sent during account creation and are never displayed.

The backend should be running and accessible from the browser before using API-backed pages. Protected requests use the bearer token stored in the current session.

## Not implemented yet

- Catalogue text search, category and level filters, and sorting.
- Learner dashboard with enrolled-course progress and a link to the current module.
- Learner-facing sequential module reader, resource viewing, locked-module states, and completion/progress updates.
- Module resource management, including text/URL resources and file uploads, and enrolled-learner progress management.
- Session revalidation on application reload through `GET /api/auth/me`; the current implementation restores the stored session from `sessionStorage`.

## Getting started

### Requirements

- Node.js compatible with the installed Vite version
- npm
- A running LMS backend

### Install and run

```bash
npm install
npm run dev
```

Vite is configured to use port `5000` by default. Configure `VITE_BACK_END_URL` before starting the development server.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
