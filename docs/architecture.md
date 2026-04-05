# Architecture Overview

## Backend

- Express serves auth, organization, user, and video endpoints
- MongoDB stores organizations, users, and videos
- Multer writes uploaded files to local storage
- Socket.io publishes live processing updates
- HTTP range requests power native browser playback

## Frontend

- React + Vite powers the SPA
- Axios handles authenticated API calls
- Socket.io client updates live processing state
- The dashboard combines upload, moderation review, video management, and admin controls

## Core domain model

### Organization

- unique organization code
- display name
- settings for visibility, upload limits, and review behavior

### User

- belongs to one organization
- has one of three roles: `viewer`, `editor`, `admin`
- can be activated/deactivated by admins

### Video

- belongs to one organization
- stores upload metadata and file information
- tracks pipeline status and sensitivity outcome
- supports `private` and `organization` visibility
- supports explicit `assignedUsers`

## Access control

### Viewer

- can only see assigned videos
- cannot upload or edit

### Editor

- can upload and manage their own videos
- can see organization-visible videos

### Admin

- can see and manage all organization videos
- can manage users
- can update organization settings

## Processing pipeline

1. Upload is validated and stored on disk.
2. A video record is created in MongoDB.
3. ffprobe extracts duration, resolution, and bitrate metadata.
4. FFmpeg transcodes the upload into a processed MP4 and generates a thumbnail.
5. Sensitivity is derived from metadata keywords.
6. When processing completes, the processed asset becomes streamable.
7. If the server restarts, incomplete videos are resumed on boot.

## Streaming design

- Browser playback uses a short-lived stream token
- The stream endpoint validates ownership/assignment and readiness
- Partial content responses support scrub/seeking in the player
