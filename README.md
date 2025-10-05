# Ruhshona Digitalization – Admin Core

Monorepo containing the initial admin control center for managing cake shop branches, orders, and customers.

## Tech Stack

- **Backend** (`backend/`): Node.js, Express 5, TypeScript, PostgreSQL (`pg`), Zod validation.
- **Admin Web App** (`admin/`): React 19 (Vite), TypeScript, React Query, React Router, SCSS with custom red theme.

## Getting Started

### Requirements

- Node.js 20+
- npm 10+
- PostgreSQL 15+

### Environment

Copy the provided examples and adjust if needed:

```bash
cp backend/.env.example backend/.env
cp admin/.env.example admin/.env
```

The backend `.env` expects the following keys:

```
NODE_ENV=development
PORT=4000
HOST=0.0.0.0
TELEGRAM_ADMIN_IDS=
DB_HOST=localhost
DB_PORT=5432
DB_NAME="Ruhshona Tort"
DB_USER=postgres
DB_PASSWORD=977907762s
```

### Database

Run the bootstrap SQL once to create base tables:

```bash
psql -h localhost -U postgres -d "Ruhshona Tort" -f backend/db/schema.sql
```

### Install dependencies

```bash
cd backend && npm install
cd ../admin && npm install
```

### Local development

Start the backend API (will watch TypeScript files):

```bash
cd backend
npm run dev
```

Start the admin panel (served at http://localhost:5173 by default):

```bash
cd admin
npm run dev
```

### Production builds

```bash
cd backend && npm run build
cd ../admin && npm run build
```

## API Surface (Backend)

- `GET /health` – Simple uptime probe.
- `GET /api/branches` – List of branches for filters/selectors.
- `GET /api/users` – Paginated users with search and role filters.
- `GET /api/users/:id` – Single user with branch metadata.
- `GET /api/orders` – Paginated orders with branch/status/date/search filters.
- `GET /api/orders/:id` – Order details with item breakdown.
- `PATCH /api/orders/:id/status` – Update order workflow status.
- `GET /api/orders/dashboard/summary` – Totals + last week snapshot, branch aware.

All responses follow `{ success: boolean, data }` envelope.

## Frontend Highlights

- Adaptive dashboard with KPI stat cards and animated hover effects.
- Orders management with filter bar, status badges, live pagination.
- Order detail view with inline workflow updates.
- Customer directory with role filters and responsive layout.
- Red themed SCSS design system with reusable mixins.

## Next Steps

- Integrate auth/role guard for admin usage.
- Wire telegram bot + other sales channels to the shared API.
- Extend analytics, inventory, and reporting pages once supporting data exists.

