# PROJECT FACTS: NIRVAAH — Civic Issue Reporting System

## 1. Problem and Users
- Problem solved: Residents need a geolocated channel to report local civic issues and track status; administrators need a shared place to triage reports and publish resolution evidence.
- Target users: Citizens/residents and municipal administrators.

## 2. Verified Counts (counted from code)
- API endpoints: 34 (GET 17, POST 9, PUT 1, PATCH 6, DELETE 1)
- Models/collections: 5 — `User`, `Admin`, `Complaint`, `Notification`, `PriorityWorkflow`
- Middleware: 14 — Express static, JSON, URL-encoded, Helmet, CORS, compression, Morgan, cookie parser, i18n, Passport initialization, JWT protection, admin role guard, Multer upload, centralized error handler
- Integrations (database, storage, real-time, third-party): MongoDB/Mongoose for data; Cloudinary/Multer for images; Socket.IO for notifications; i18n for English/Hindi; OpenFreeMap and Nominatim in browser map/report features
- Auth approach: Separate citizen/admin accounts, bcrypt password hashing, Passport JWT bearer authentication, configurable JWT expiry, and admin-secret registration
- Supported languages: 2 — English and Hindi
- Tests: 2 files, 16 cases
- Lines of code (excluding dependencies): 22,475 lines across 89 source files with `.js`, `.ejs`, `.css`, `.html`, and `.json` extensions

## 3. Real Metrics
- Test pass rate and coverage: 16/16 passed; 100% pass rate; 66.56% statement coverage and 78.85% branch coverage
- Endpoint latency / throughput: Local benchmark on 2026-12-21: `/api/health` averaged 5.53 ms (p95 16.99 ms), `/api/complaints` averaged 11.12 ms (p95 10.33 ms), `/api/complaints/map` averaged 2.76 ms (p95 3.35 ms), `/api/users/leaderboard` averaged 3.09 ms (p95 4.26 ms), and `/api/chatbot/data` averaged 1.13 ms (p95 1.48 ms). Health throughput was 1,756.28 requests/second at concurrency 10.
