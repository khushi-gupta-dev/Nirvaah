# Architecture

## Overview

NIRVAAH is a single Node.js process that serves EJS pages, static assets, JSON APIs, and a Socket.IO connection. API route modules connect requests to controllers; controllers apply workflow and access rules, then read or write Mongoose documents in MongoDB. Cloudinary stores report and resolution images. The browser uses IndexedDB and a service worker to queue complaint reports when offline.

## Folder structure

```text
.
├── config/          # DB connection, JWT strategy, Cloudinary, seed script
├── controllers/     # Request handling and response shaping
├── docs/            # Repository documentation
├── locales/         # en.json and hi.json translations
├── middleware/      # JWT auth, admin access, image upload, error handling
├── models/          # Admin, Complaint, Notification, PriorityWorkflow, User
├── public/          # Static CSS/JS, icons, PWA assets, offline report
├── routes/          # API routes, language routes, EJS page routes
├── services/        # Priority calculations, priority workflow, scheduler
├── test/            # Node.js test runner suite
├── utils/           # Haversine distance and coordinate checks
├── views/           # EJS pages and partials
├── chatbotData.json # Assistant content
└── server.js        # App setup, middleware, routes, Socket.IO, startup
```

## Request and data flow

1. `server.js` loads environment configuration, verifies required startup values, configures Express middleware, EJS, localization, Passport JWT, Socket.IO, and routes.
2. Startup connects MongoDB before starting the priority scheduler and opening the HTTP listener.
3. A browser page is rendered by `routes/views.js`, or its client-side JavaScript calls `/api/...`.
4. Protected API routes run `protect`; admin routes additionally run `adminOnly`. Upload routes pass files through Multer/Cloudinary storage.
5. Controllers validate request-specific constraints, call Mongoose models and workflow services, and return JSON. Errors flow to `middleware/errorHandler.js`.
6. User notifications are persisted in MongoDB and emitted through Socket.IO to a room named for the user ID.
7. When offline, the report UI stores pending data in IndexedDB. The service worker and client sync queued reports to `POST /api/complaints` after connectivity returns.

## Data relationships

- `Complaint.user`, `Complaint.votes`, and feedback submitter reference `User`.
- `Complaint.statusHistory.changedBy` uses a `refPath` to refer to either `User` or `Admin`.
- `Notification.user` references `User`; `Notification.complaint` optionally references `Complaint`.
- `PriorityWorkflow.complaint` references one `Complaint` and is unique per complaint.
- `User` and `Admin` are separate collections. Their email fields are declared unique.
- Complaint photos and TRS evidence store Cloudinary URLs/public IDs; evidence metadata is embedded in the complaint.

## Component diagram

```mermaid
flowchart LR
    Browser[Browser: EJS pages and client JavaScript]
    Offline[Service worker and IndexedDB]
    Server[Express server]
    Routes[API and page routes]
    Middleware[Auth, admin guard, upload, error handler]
    Controllers[Controllers]
    Services[Priority services and scheduler]
    Mongo[(MongoDB via Mongoose)]
    Cloud[Cloudinary image storage]
    Socket[Socket.IO]

    Browser -->|HTTP page/API requests| Server
    Browser <-->|Socket.IO notifications| Socket
    Browser --> Offline
    Offline -->|sync queued reports| Server
    Server --> Routes
    Routes --> Middleware
    Middleware --> Controllers
    Controllers --> Mongo
    Controllers --> Cloud
    Controllers --> Services
    Services --> Mongo
    Services --> Controllers
    Controllers -->|persist and emit notifications| Mongo
    Controllers --> Socket
    Server -->|EJS and static assets| Browser
```

## Authentication sequence

```mermaid
sequenceDiagram
    participant B as Browser
    participant E as Express
    participant A as Auth controller
    participant DB as MongoDB

    B->>E: POST /api/auth/login
    E->>A: Validate email/password
    A->>DB: Find admin, then citizen
    DB-->>A: Account or null
    A->>A: bcrypt password check
    A-->>B: JWT, account type, user summary
    B->>E: Bearer JWT for protected API
    E->>E: Passport JWT and role guard
```

## Complaint submission sequence

```mermaid
sequenceDiagram
    participant C as Citizen
    participant B as Browser
    participant E as Express
    participant U as Upload middleware
    participant DB as MongoDB
    participant Cloud as Cloudinary

    C->>B: Enter title, description, category, GPS and images
    B->>B: Validate required fields and file limits
    B->>E: POST /api/complaints (multipart)
    E->>U: Authenticate and validate images
    U->>Cloud: Store up to five complaint images
    Cloud-->>U: URLs and public IDs
    U->>E: Attachment metadata
    E->>E: Validate text, category and coordinates
    E->>DB: Detect nearby duplicate
    E->>DB: Create complaint and update citizen points
    DB-->>B: 201 complaint and duplicate status
```

## Offline complaint sync sequence

```mermaid
sequenceDiagram
    participant C as Citizen
    participant B as Browser
    participant I as IndexedDB
    participant SW as Service worker
    participant E as Express
    participant DB as MongoDB

    C->>B: Submit report while offline
    B->>B: Validate fields and images
    B->>I: Store report payload and JWT
    B->>SW: Register sync-pending-complaints
    SW-->>B: Sync requested on connectivity
    B->>E: POST /api/complaints with queued images
    E->>DB: Validate and create complaint
    DB-->>E: Created or validation result
    E-->>B: Success or failure
    B->>I: Remove success item or retain failed item
```

## TRS resolution sequence

```mermaid
sequenceDiagram
    participant A as Admin
    participant E as Express
    participant DB as MongoDB
    participant C as Cloudinary
    participant S as Socket.IO

    A->>E: POST complaint resolution with image and GPS
    E->>E: Verify mobile device, role and complaint state
    E->>C: Store resolution image
    C-->>E: Image URL and public ID
    E->>E: Validate India bounds and Haversine distance
    E->>DB: Atomically write server timestamp and evidence
    DB-->>E: Write result
    E->>DB: Award resolved points and create notification
    E->>S: Emit notification to complaint owner
    E-->>A: Resolution status and integrity result
```

## Notes

- API authorization is enforced on protected routes. EJS page routes themselves render without a server-side authentication check.
- The active root service worker is `public/sw.js`. `public/pwa/sw.js` is an offline-page implementation that is not registered by the server; the root `/sw.js` remains the active PWA worker.
- `config/seed.js` deletes existing users, admins, and complaints before inserting its demo records. Use a disposable database.
