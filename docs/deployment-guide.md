# Deployment Guide

This guide uses:

- MongoDB Atlas for the database
- Render for the backend API
- Vercel for the frontend

This is the cleanest deployment path for the current codebase because:

- the backend needs FFmpeg
- the backend writes uploaded and processed files to disk
- Render supports Docker-based web services and persistent disks
- Vite frontends deploy cleanly on Vercel

## Official references

- Render web services: [render.com/docs/web-services](https://render.com/docs/web-services)
- Render Docker deploys: [render.com/docs/docker](https://render.com/docs/docker)
- Render persistent disks: [render.com/docs/disks](https://render.com/docs/disks)
- Vercel Vite deployments: [vercel.com/docs/frameworks/vite](https://vercel.com/docs/frameworks/vite)
- Vercel environment variables: [vercel.com/docs/environment-variables](https://vercel.com/docs/environment-variables)
- MongoDB Atlas create/connect: [mongodb.com/docs/atlas/create-connect-deployments](https://www.mongodb.com/docs/atlas/create-connect-deployments/)
- MongoDB Atlas connection steps: [mongodb.com/docs/atlas/connect-to-database-deployment](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

## Architecture for production

- MongoDB Atlas stores application data
- Render runs the Express backend in Docker
- The backend Docker image includes FFmpeg
- Render persistent disk stores uploads, processed files, and thumbnails
- Vercel hosts the React frontend

## Step 1: Prepare the repository

1. Put this project in a GitHub repository.
2. Push the latest code to your main branch.
3. Confirm that the repo contains:
   - `Dockerfile`
   - `backend/.env.example`
   - `frontend/.env.example`

## Step 2: Create MongoDB Atlas

1. Sign in to MongoDB Atlas.
2. Create a new project.
3. Create a cluster.
4. Create a database user with a username and password.
5. Add network access:
   - for quick setup, allow your current IP
   - before production use, add only the Render egress IPs or a tighter access rule
6. Open the cluster’s Connect flow.
7. Copy the application connection string.
8. Replace the username, password, and database name in the connection string.

Example:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
```

## Step 3: Deploy the backend on Render

Because the backend needs FFmpeg, use Docker on Render.

1. Sign in to Render.
2. Click `New` -> `Web Service`.
3. Connect your GitHub repository.
4. Choose the repository.
5. Configure the service:
   - Name: `pulse-backend`
   - Region: same region as your MongoDB Atlas cluster if possible
   - Language: `Docker`
   - Branch: `main`
6. Under Advanced:
   - add a persistent disk
   - mount path: `/var/data`
   - choose a disk size appropriate for your demo uploads
7. Add environment variables:

```env
PORT=10000
CLIENT_URL=https://<your-frontend-domain>
MONGO_URI=<your-atlas-connection-string>
JWT_SECRET=<a-long-random-secret>
JWT_EXPIRES_IN=7d
UPLOAD_DIR=/var/data/uploads
PROCESSED_DIR=/var/data/processed
THUMBNAIL_DIR=/var/data/thumbnails
MAX_VIDEO_SIZE_MB=200
FFMPEG_PATH=/usr/bin/ffmpeg
FFPROBE_PATH=/usr/bin/ffprobe
```

8. Set the health check path to:

```text
/api/health
```

9. Deploy the service.
10. After deploy, confirm the backend is healthy by opening:

```text
https://<your-render-backend>/api/health
```

Expected response:

```json
{ "status": "ok" }
```

## Step 4: Deploy the frontend on Vercel

1. Sign in to Vercel.
2. Click `Add New` -> `Project`.
3. Import the same GitHub repository.
4. Set the root directory to:

```text
frontend
```

5. Vercel should detect Vite automatically.
6. Add environment variables:

```env
VITE_API_URL=https://<your-render-backend>/api
VITE_SOCKET_URL=https://<your-render-backend>
```

7. Deploy.
8. Open the Vercel URL and confirm the login page loads.

## Step 5: Connect frontend and backend

1. Copy the final Vercel production domain.
2. Update the Render backend `CLIENT_URL` variable to that domain.
3. Redeploy the backend if needed.
4. Reload the frontend and verify:
   - login/register works
   - API calls succeed
   - Socket.io updates work

## Step 6: Post-deploy verification

Run this checklist on the live app:

1. Register the first user in a new organization.
2. Confirm that the first user becomes admin.
3. Register an editor and a viewer in the same organization.
4. Upload a short MP4 as editor.
5. Verify:
   - upload succeeds
   - processing progress changes live
   - video becomes ready
   - video streams successfully
6. Upload a flagged example using metadata that contains a trigger keyword.
7. Assign one video to the viewer.
8. Log in as the viewer and confirm only assigned videos are visible.
9. Log in as admin and test:
   - role change
   - user activation toggle
   - organization settings update
   - video delete flow

## Step 7: Demo-video preparation

Use short files only. Keep each sample between 5 and 20 seconds so the demo feels fast.

Prepare:

- one safe video
- one flagged video
- three accounts in one organization:
  - admin
  - editor
  - viewer

Suggested metadata:

Safe example:

- Title: `Quarterly business update`
- Description: `Townhall recording for internal review`
- Tags: `meeting, finance`

Flagged example:

- Title: `Safety review clip`
- Description: `Contains weapon training footage`
- Tags: `compliance, review`

The second example should classify as `flagged` with the current moderation rules.

## Step 8: Record the demo

Recommended recording order:

1. Open the deployed frontend.
2. Show registration for a new organization.
3. Show the admin dashboard and team management.
4. Log in as editor.
5. Upload the safe video and show:
   - upload progress
   - live processing
   - ready state
   - streaming playback
6. Upload the flagged example and show the `flagged` result.
7. Assign one video to the viewer.
8. Log in as viewer and show restricted visibility.
9. Log back in as admin and show:
   - role management
   - activation toggle
   - organization settings
   - delete flow

## Step 9: What to say during the demo

Keep the narration simple:

1. Explain the stack: React/Vite, Express, MongoDB, Socket.io, FFmpeg.
2. Explain tenancy: all users belong to an organization.
3. Explain RBAC:
   - viewers only see assigned videos
   - editors manage their own content
   - admins manage the whole organization
4. Explain the media pipeline:
   - upload to storage
   - ffprobe metadata extraction
   - FFmpeg transcoding and thumbnail generation
   - sensitivity classification
   - range-based streaming
5. Explain that the current moderation result is metadata-driven, while FFmpeg now handles real media preparation.

## Step 10: Submission bundle

Before you submit, make sure you have:

- public frontend URL
- public backend URL
- working MongoDB Atlas cluster
- GitHub repository
- demo video link
- README and docs updated with the production URLs if needed
