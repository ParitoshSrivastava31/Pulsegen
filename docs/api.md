# API Documentation

Base URL: `http://localhost:4000/api`

## Auth

### `POST /auth/register`

Registers a user and creates the organization if it does not exist yet.

Sample body:

```json
{
  "name": "Ava Admin",
  "email": "ava@example.com",
  "password": "secret123",
  "role": "admin",
  "organizationId": "DEMO-ORG",
  "organizationName": "Demo Organization"
}
```

Notes:

- the first user in a new organization becomes `admin`
- later users can join the same organization code

### `POST /auth/login`

Authenticates a user.

### `GET /auth/me`

Returns the authenticated user and organization.

## Organization

### `GET /organization`

Returns the current organization and settings.

### `PATCH /organization`

Admin-only. Updates organization settings.

Supported fields:

- `name`
- `defaultVisibility`
- `maxVideoSizeMb`
- `requireAssignmentsForViewers`
- `reviewNotesEnabled`

## Users

### `GET /users`

Editor/admin only. Lists users in the current organization.

### `PATCH /users/:id`

Admin-only. Updates:

- `role`
- `isActive`

## Videos

### `GET /videos`

Lists videos visible to the current user.

Supported query params:

- `search`
- `status`
- `sensitivity`
- `visibility`

### `POST /videos/upload`

Editor/admin only.

Multipart fields:

- `title`
- `description`
- `category`
- `tags`
- `visibility`
- `assignedUsers`
- `video`

### `GET /videos/:id`

Returns a visible video with populated owner and assigned users.

### `PATCH /videos/:id`

Owner/admin only.

Supported fields:

- `title`
- `description`
- `category`
- `tags`
- `visibility`
- `reviewNotes`
- `assignedUsers`

### `DELETE /videos/:id`

Owner/admin only. Removes metadata and deletes the stored file.

### `GET /videos/:id/stream-token`

Issues a short-lived streaming token for browser playback.

### `GET /videos/:id/stream`

Streams a processed video with HTTP range support.

Accepted auth:

- `Authorization: Bearer <jwt>`
- `?token=<short-lived-stream-token>`

## Socket Events

Socket URL: `http://localhost:4000`

Auth:

- pass JWT as `auth.token`

Server emits:

### `video:updated`

Payload includes:

- `_id`
- `title`
- `status`
- `sensitivity`
- `sensitivityReason`
- `processingProgress`
- `processingStage`
- `updatedAt`
