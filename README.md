# Pulse Video Platform

Pulse is a full-stack video upload, sensitivity processing, and streaming platform built for the assignment in `Instructions.md`.

## What is implemented

- Node.js + Express + MongoDB backend
- React + Vite frontend
- JWT authentication
- Multi-tenant organization model
- Role-based access control for `viewer`, `editor`, and `admin`
- Video upload with metadata, validation, and local storage
- Simulated sensitivity pipeline with live Socket.io progress updates
- HTTP range streaming for processed videos
- Assignment-aware access control
- Admin team management and organization settings
- Video edit, assignment, review notes, and delete flows

## Roles

- `viewer`
  Read-only access to videos explicitly assigned to them
- `editor`
  Upload, update, assign, and manage the videos they own
- `admin`
  Full organization access, user management, and organization settings

## Access model

- Every user belongs to an organization
- Every video belongs to an organization
- Viewers only see assigned videos
- Editors see their own videos plus organization-visible videos
- Admins see and manage all organization videos

## Sensitivity analysis

The moderation flow is deterministic and demo-friendly:

- uploads enter a staged processing pipeline
- ffprobe extracts real media metadata
- FFmpeg transcodes the uploaded asset into a processed MP4
- FFmpeg also generates a thumbnail frame
- progress is emitted through Socket.io
- sensitivity is classified as `safe` or `flagged`
- the classification is driven by metadata keywords

This keeps the product fully runnable without external AI services while still giving the demo a real media-processing step.

## Project structure

- `backend/`
  API, models, auth, RBAC, upload pipeline, processing, streaming
- `frontend/`
  React dashboard, auth flow, upload flow, video library, admin tools
- `docs/`
  API docs, architecture notes, user manual, design decisions

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment files

Backend:

```bash
copy backend\.env.example backend\.env
```

Frontend:

```bash
copy frontend\.env.example frontend\.env
```

### 3. Configure backend env

```env
PORT=4000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/pulse
JWT_SECRET=replace-with-a-long-secret
JWT_EXPIRES_IN=7d
UPLOAD_DIR=storage/uploads
MAX_VIDEO_SIZE_MB=200
```

### 4. Configure frontend env

```env
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

### 5. Start the app

Terminal 1:

```bash
npm run dev:backend
```

Terminal 2:

```bash
npm run dev:frontend
```

## Demo-ready walkthrough

1. Register the first user in a new organization code. The first user is promoted to `admin`.
2. Register additional `editor` and `viewer` users in the same organization.
3. Log in as `admin` and verify team/settings management.
4. Log in as `editor` and upload two videos:
   one safe upload and one flagged upload using metadata keywords
5. Show upload progress and live processing updates in the dashboard.
6. Assign one video to a `viewer`.
7. Log in as the `viewer` and show that only assigned content is visible.
8. Stream a completed video to demonstrate HTTP range playback.
9. Log back in as `admin` and show role updates or organization settings changes.

## Verification

Backend tests:

```bash
npm test
```

Frontend production build:

```bash
npm run build --workspace frontend
```

## Documentation

- `docs/api.md`
- `docs/architecture.md`
- `docs/deployment-guide.md`
- `docs/user-manual.md`
- `docs/design-decisions.md`

## Remaining non-code deliverables

- public deployment
- hosted MongoDB configuration
- recorded demo video
- optional upgrades such as HLS renditions, multiple qualities, or frame-level moderation
