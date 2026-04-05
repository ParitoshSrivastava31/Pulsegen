# User Manual

## Register an organization

1. Open the app.
2. Choose `Register`.
3. Enter your name, email, password, organization code, and organization name.
4. The first user in a new organization becomes the admin automatically.

## Add more team members

1. Register more users with the same organization code.
2. Choose their intended role during registration.
3. Use the admin panel to adjust roles or deactivate accounts if needed.

## Upload a video

1. Log in as `editor` or `admin`.
2. Open the upload panel.
3. Enter title, description, category, tags, and visibility.
4. Assign viewers or editors if you want explicit access.
5. Select a video file and upload.

## Track processing

- uploads move through staged progress updates
- the dashboard updates automatically through Socket.io
- each video ends in `safe` or `flagged`

## Review and manage a video

If you are the owner or an admin, you can:

- edit title, description, category, tags, and visibility
- add review notes
- assign specific users
- delete the video

## Stream content

1. Select a processed video from the library.
2. Wait until the status becomes `ready`.
3. Use the integrated player to stream it.

## Admin controls

Admins can:

- review all users in the organization
- change user roles
- activate/deactivate user accounts
- change organization settings
