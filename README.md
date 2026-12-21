# NIRVAAH — Civic Issue Reporting System

Report local civic problems, follow their progress, and let municipal administrators publish resolution evidence.

## Badges

**Stack:** Node.js · Express · EJS · MongoDB · Socket.IO
**Live demo:** https://nirvaah.onrender.com/


## Live Demo 

- Live demo: https://nirvaah.onrender.com/
- Screenshots: TODO — add application screenshots.

## The Problem

Residents need a clear way to report local infrastructure and sanitation issues with location evidence. Without shared status tracking, residents may not know whether an issue was received or resolved, while administrators lack one place to triage incoming reports.

## The Solution

NIRVAAH provides a web app where residents submit geolocated reports, browse nearby issues, and follow status updates. Its distinctive Transparent Resolution System (TRS) records mobile GPS and photo evidence for admin-submitted resolutions, flags suspicious distances, and publishes a privacy-conscious evidence summary.

## Key Features

**For residents**
- Create geolocated issue reports with up to five photos, and queue reports locally while offline.
- Browse and filter reports, view map markers, inspect nearby issues, and vote on reports.
- Track report status, receive notifications, and submit feedback after a report is resolved.
- View a points leaderboard, use the rule-based assistant, and switch between English and Hindi.

**For administrators**
- Review and filter reports, add notes, and move reports through allowed statuses.
- Triage priority workflows with deadlines, escalation levels, and deadline alerts.
- Submit mobile-only GPS/photo resolution evidence and review suspicious submissions.
- Inspect report analytics and resident profiles.

## Tech Stack

| Layer | Technology | Why chosen |
| --- | --- | --- |
| Runtime and web server | Node.js 22, Express | Runs the API and server-rendered app in one process. |
| Views and client | EJS, browser JavaScript, CSS | Renders citizen and admin pages and calls the JSON API. |
| Persistence | MongoDB, Mongoose | Stores accounts, complaints, notifications, and priority workflows; supports geospatial queries. |
| Authentication | Passport JWT, JSON Web Token, bcryptjs | Protects API routes with bearer tokens and hashes passwords. |
| Image storage | Multer, Cloudinary | Accepts report and resolution images and stores them remotely. |
| Live updates | Socket.IO | Emits notifications to user-specific rooms. |
| Quality and middleware | express-validator, Helmet, CORS, compression, Morgan | Validates selected inputs and provides HTTP security headers, origin controls, compression, and request logs. |
| Localization and offline | i18n, IndexedDB, service workers | Supports English/Hindi UI and queues reports for later sync. |

## Offline Reporting

Citizens can validate and queue complaint reports locally when internet is unavailable. IndexedDB stores report details and images; the service worker automatically retries queued reports on reconnect. The app shows feedback only after a real queued report succeeds or fails.

## Architecture

The Express server hosts EJS pages, static/PWA assets, JSON API routes, and Socket.IO. Controllers use Mongoose models for MongoDB, Cloudinary for images, and services for priority deadlines and scheduled jobs. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for request flow, data relationships, and the diagram.

## API Overview

The app exposes **34 `/api` JSON endpoints**; language utilities are also available under `/lang`.

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register`, `/api/auth/login` | Public | Register or sign in. |
| `GET` | `/api/complaints`, `/api/complaints/map`, `/api/complaints/:id` | Public | Browse complaints and map data. |
| `POST` | `/api/complaints` | JWT | Submit a report with title, description, category, GPS, and 1–5 image files. |
| `POST` | `/api/complaints/:id/resolution` | Admin JWT | Submit TRS evidence from a mobile device. |
| `GET` | `/api/admin/complaints`, `/api/admin/analytics` | Admin JWT | Manage reports and view analytics. |
| `GET` | `/api/admin-priority/dashboard` | Admin JWT | Review priority workflow cards. |
| `GET` | `/api/notifications` | JWT | Read current-user notifications. |
| `GET` | `/api/health` | Public | Check API and database readiness. |

For all endpoints, request fields, response shapes, and error statuses, see [docs/API.md](docs/API.md).

## Database Design

MongoDB contains five Mongoose models:

| Model | Key fields and relationships |
| --- | --- |
| `User` | Name, unique email, hashed password, points, and complaint counters. |
| `Admin` | Separate admin account collection with unique email, hashed password, ward, and active state. |
| `Complaint` | Title, description, category, status, GeoJSON location, photos, reporter, votes, status history, feedback, and TRS evidence. |
| `Notification` | User, title, message, read state, and optional complaint reference. |
| `PriorityWorkflow` | Unique complaint reference, workflow status/level, and transition timestamps. |

Complaint history uses references to users or admins; votes and reporters reference `User`. Notifications reference `User` and optionally `Complaint`; each priority workflow refers to one complaint. Declared indexes include complaint location (`2dsphere`), status/category, user, creation date, notification user/read state, and priority workflow complaint/status. Email fields are declared unique.

## Project Structure

```text
.
├── config/          # MongoDB, Passport JWT, Cloudinary, and demo seed
├── controllers/     # Auth, complaints, admin, TRS, feedback, notifications, users, chatbot
├── docs/            # Architecture, API, and project facts
├── locales/         # English and Hindi translation dictionaries
├── middleware/      # Authentication, admin authorization, uploads, error handler
├── models/          # Five Mongoose models
├── public/          # Browser code, styles, icons, PWA and offline assets
├── routes/          # API, language, and EJS page route declarations
├── services/        # Priority policies, workflows, and scheduler
├── test/            # Node.js test runner tests
├── utils/           # Geospatial helpers
├── views/           # EJS pages and shared partials
├── chatbotData.json # Rule-based assistant content
├── server.js        # Express, Socket.IO, middleware, and startup
└── package.json     # Scripts and dependencies
```

## Getting Started

### Prerequisites

- Node.js 22.x and npm
- MongoDB connection string
- Cloudinary account for image upload features

### Install and configure

```bash
npm install
```

Copy `.env.example` to `.env` and set values for your environment. Do not commit `.env` or put real credentials in the example file.

### Run

```bash
npm run dev
```

The app listens on `http://localhost:5000` by default. `npm start` starts the server without nodemon. MongoDB must connect before the HTTP server begins listening.

### Seed demo records (optional)

```bash
npm run seed
```

The seed script deletes existing admin, user, and complaint records before creating demo data. Run it only against a disposable database.

### Test

```bash
npm test
```

The repository uses the built-in Node.js test runner:

```bash
npm test
node --experimental-test-coverage --test
```

## Security and Quality

- Protected API routes require a JWT bearer token; admin routes also check the admin account type.
- Passwords are hashed with bcryptjs. JWT expiry defaults to seven days and can be configured.
- Registration/login use express-validator; Mongoose schemas and route handlers perform additional checks.
- Image uploads filter image MIME types and limit file sizes and counts.
- Production startup checks required configuration. The error handler hides stack traces and internal 500 details in production.
- The test suite checks production errors, password-login behavior, PWA assets, route/frontend coverage, complaint validation, geospatial helpers, and offline sync wiring.
- EJS page routes render pages without server-side authentication; protected API data is guarded separately.

## Challenges and Learnings

- Coordinated scheduled priority jobs across instances with MongoDB lock leases and heartbeat renewal (commit `9073391`).
- Validated production configuration before listening and waited for MongoDB startup (commits `d59ffaa`, `1137478`).
- Restricted CORS to configured origins and hid internal production errors (commits `c1076d9`, `3eca6c2`).
- Kept complaint resolution evidence auditable with server timestamps, GPS-distance checks, review states, and a write-once guard.

## Impact and Metrics

- The current code defines 34 `/api` JSON endpoints and five Mongoose models.
- Two test files contain 16 test cases; the suite passed 16/16 on 2026-12-21.
- Local 2026-12-21 benchmark: `/api/health` averaged 5.53 ms, `/api/complaints` averaged 11.12 ms, and health throughput was 1,756.28 requests/second at concurrency 10.
