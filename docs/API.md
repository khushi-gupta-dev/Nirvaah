# API Reference

Base URL: `http://localhost:5000`. JSON APIs use the `/api` prefix unless the route is explicitly listed under Language utilities. Protected routes expect `Authorization: Bearer <JWT>`. Admin routes require an admin JWT. Unless stated otherwise, request bodies are JSON.

The reference below covers 34 `/api` endpoints and three `/lang` utility routes declared in the route files.

## Authentication

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `POST /api/auth/register` | Public | JSON: `name`, `email`, `password`; optional `role`, `adminSecret`, `wardNo`, `address`, `pincode`. Admin account creation requires `role: "admin"` and the configured admin secret. | `201` `{ success, message, token, accountType, user }` | `400` invalid input or duplicate email; `500` unexpected/server validation error. |
| `POST /api/auth/login` | Public | JSON: `email`, `password`. | `200` `{ success, message, token, accountType, user }` | `400` invalid email or missing password; `401` invalid credentials; `500` unexpected error. |
| `GET /api/auth/me` | JWT | No body. | `200` `{ success, user, accountType }` | `401` missing/invalid/expired token; `500` unexpected error. |
| `POST /api/auth/logout` | JWT | No body. JWT is stateless; the client removes its token. | `200` `{ success, message }` | `401` missing/invalid/expired token. |
| `PUT /api/auth/profile` | JWT | JSON with profile fields `name` and/or `avatar`. | `200` `{ success, user, accountType }` | `401` unauthenticated; `400` schema validation error; `500` unexpected error. |

## Complaints and resolution

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/complaints` | Public | Query: optional `category`, `status`, `page` (default 1), `limit` (default 10), `lat`, `lng`, `radius` (default 5000 metres; used with coordinates). | `200` `{ success, complaints, pagination: { page, limit, total, pages } }` | `500` unexpected/query error. |
| `GET /api/complaints/map` | Public | No body. | `200` `{ success, complaints }`; returns selected marker fields and at most 500 records. | `500` unexpected/query error. |
| `GET /api/complaints/my` | JWT | Query: optional `status`, `page` (default 1), `limit` (default 10). | `200` `{ success, complaints, pagination: { page, total, pages } }` | `401` unauthenticated; `500` unexpected/query error. |
| `POST /api/complaints` | JWT | `multipart/form-data`: required `title`, `description`, `category`, `lat`, `lng`, and 1–5 `images` files. Optional `address` and `landmark`. Images must be JPG, PNG, WEBP, or GIF and no more than 5 MB each. | `201` `{ success, message, complaint, duplicate: { detected, existingId?, existingTitle? } }` | `400` `{ success: false, message, errors }` for missing/invalid fields or invalid files; `413` image too large; `401` unauthenticated; `500` unexpected error. |
| `GET /api/complaints/:id` | Public | Path: complaint MongoDB ID. | `200` `{ success, complaint }`; resolution feedback is excluded. | `404` missing complaint or malformed ID; `500` unexpected error. |
| `POST /api/complaints/:id/vote` | JWT | Path: complaint ID. No body. Toggles the caller's vote. | `200` `{ success, voted, voteCount, priorityScore }` | `400` caller owns the complaint; `401` unauthenticated; `404` missing complaint; `500` unexpected error. |
| `DELETE /api/complaints/:id` | JWT; owner or admin | Path: complaint ID. No body. | `200` `{ success, message }` | `401` unauthenticated; `403` not owner/admin; `404` missing complaint; `500` unexpected error. |
| `GET /api/complaints/:id/feedback` | JWT; owner or admin | Path: complaint ID. | `200` `{ success, feedback }` | `401` unauthenticated; `403` not owner/admin; `404` complaint or feedback not found; `500` unexpected error. |
| `POST /api/complaints/:id/feedback` | JWT; complaint owner | JSON: `rating` (1–5); optional `comment` (truncated to 500 characters), `isSatisfied`. Complaint must be resolved and have TRS evidence. | `201` `{ success, message, feedback }` | `400` invalid rating, unresolved complaint, or missing TRS evidence; `401` unauthenticated; `403` not owner; `404` missing complaint; `409` feedback already exists; `500` unexpected error. |
| `GET /api/complaints/:id/resolution/public` | Public | Path: complaint ID. | `200` `{ success, complaintId, status, resolvedAt, resolution }`; returns public evidence fields and origin coordinates, not capture coordinates. | `404` complaint/evidence not found; `500` unexpected error. |
| `POST /api/complaints/:id/resolution` | Admin JWT; mobile user agent | `multipart/form-data`: required `latitude`, `longitude`, `image`; optional `gpsAccuracyM`, `notes` (up to 500 characters). One JPEG/PNG/WebP image up to 10 MB. | `201` `{ success, message, resolution: { status, resolvedAt, distanceFromOriginM, isSuspicious, suspicionReason, imageUrl, imageHash } }` | `400` missing GPS/image, low GPS accuracy, out-of-region coordinates, or invalid complaint state; `401` unauthenticated; `403` non-admin or desktop user agent; `404` missing complaint; `409` evidence already submitted; `500` upload errors or unexpected error. |
| `PATCH /api/complaints/:id/resolution/review` | Admin JWT | JSON: `decision` (`approved` or `rejected`), optional `notes`. | `200` `{ success, message, decision, newStatus }` | `400` invalid decision or evidence not suspicious; `401` unauthenticated; `403` non-admin; `404` missing complaint; `409` review already recorded; `500` unexpected error. |

## Administration

All routes in this section require an admin JWT.

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/admin/complaints` | Admin JWT | Query: optional `category`, `status`, `priority`, `search`, `page` (default 1), `limit` (default 20), `sortBy` (default `createdAt`), `sortOrder` (`asc` or default `desc`). | `200` `{ success, complaints, pagination: { page, limit, total, pages } }` | `401` unauthenticated; `403` non-admin; `500` unexpected/query error. |
| `PATCH /api/admin/complaints/:id/status` | Admin JWT | JSON: `status` (`pending` or `in_progress`), optional `note`. This endpoint cannot mark a complaint resolved; use the TRS route. | `200` `{ success, message, complaint }` | `400` invalid status; `401` unauthenticated; `403` non-admin; `404` missing complaint; `500` unexpected error. |
| `PATCH /api/admin/complaints/:id/note` | Admin JWT | JSON: `note` string, maximum 2000 characters. | `200` `{ success, message, adminNote }` | `400` non-string/too-long note; `401` unauthenticated; `403` non-admin; `404` missing complaint; `500` unexpected error. |
| `GET /api/admin/analytics` | Admin JWT | No body. | `200` `{ success, analytics }` with totals, categories, trends, top reporters, resolution rate, average resolution days, and votes. | `401` unauthenticated; `403` non-admin; `500` unexpected/query error. |
| `GET /api/admin/users` | Admin JWT | No body. | `200` `{ success, users, total }` | `401` unauthenticated; `403` non-admin; `500` unexpected/query error. |

## Priority workflow

All routes in this section require an admin JWT.

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/admin-priority/dashboard` | Admin JWT | Query: optional `priority`, `status`, `overdue` (`true` to filter overdue). | `200` `{ success, complaints }` | `401` unauthenticated; `403` non-admin; `500` unexpected error. |
| `PATCH /api/admin-priority/:complaintId/status` | Admin JWT | JSON: `status` valid for the workflow transition; optional `note`. | `200` `{ success, workflow }` | `400` complaint missing or invalid transition; `401` unauthenticated; `403` non-admin; `500` unexpected error. |
| `POST /api/admin-priority/jobs/escalation` | Admin JWT | No body. Runs overdue escalation immediately. | `200` `{ success, escalatedCount }` | `401` unauthenticated; `403` non-admin; `500` unexpected error. |
| `POST /api/admin-priority/jobs/deadline-alerts` | Admin JWT | No body. Runs deadline alerts immediately. | `200` `{ success, nearDeadlineCount }` | `401` unauthenticated; `403` non-admin; `500` unexpected error. |

## Notifications

All routes require a JWT and operate on the authenticated user's notifications.

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/notifications` | JWT | No body. | `200` `{ success, notifications, unreadCount }`; at most 50 notifications. | `401` unauthenticated; `500` unexpected/query error. |
| `PATCH /api/notifications/read-all` | JWT | No body. | `200` `{ success, message }` | `401` unauthenticated; `500` unexpected error. |
| `PATCH /api/notifications/:id/read` | JWT | Path: notification ID. No body. | `200` `{ success, notification }` | `401` unauthenticated; `404` missing notification or not owned by caller; `500` unexpected error. |

## Users and chatbot

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/users/leaderboard` | Public | No body. | `200` `{ success, leaderboard }`; at most 20 users. | `500` unexpected/query error. |
| `GET /api/users/profile/:id` | Public | Path: user MongoDB ID. | `200` `{ success, user, recentComplaints }`; at most five recent reports. | `404` missing user; `500` unexpected/query error. |
| `GET /api/chatbot/data` | Public | No body. | `200` predefined chatbot data from `chatbotData.json`. | `500` file/JSON read error. |
| `POST /api/chatbot/message` | Public | JSON: `message` string, or `action: "welcome"`. | `200` `{ success, reply }` | `400` missing message when action is not `welcome`; `500` unexpected error. |

## Health

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /api/health` | Public | No body. | `200` `{ status: "OK", message, timestamp }` when MongoDB is connected. | `503` `{ status: "NOT_READY", message, timestamp }` when MongoDB is not connected. |

## Language utilities

These are site utility routes outside the `/api` prefix.

| Method and route | Auth | Request | Success response | Errors |
| --- | --- | --- | --- | --- |
| `GET /lang/dict/:locale` | Public | Path: locale code. Available dictionaries: `en` and `hi`. | `200` locale dictionary JSON. | `404` locale file not found; `500` read/parse error. |
| `POST /lang/set` | Public | JSON: `lang`. | `200` `{ success: true }` and sets a language cookie. | `400` missing `lang`. |
| `GET /lang/:locale` | Public | Path: locale code. | `302` sets the language cookie and redirects to the referring page or `/`. | No locale allowlist in this route. |

## Common error handling

Protected routes return `401` when authentication is missing or invalid and admin guards return `403` to non-admin accounts. The central error handler maps malformed MongoDB IDs to `404`, duplicate-key and Mongoose validation errors to `400`, and JWT errors to `401`. Production `500` responses use a generic message and omit stack traces; development responses may include stack details.
