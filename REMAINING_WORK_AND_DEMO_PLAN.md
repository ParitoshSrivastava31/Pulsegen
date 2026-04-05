# Remaining Work And Demo Plan

## Remaining work outside this local coding pass

- Deploy the backend to a public host
- Deploy the frontend to a public host
- Point the backend at MongoDB Atlas or another hosted MongoDB instance
- Record and upload the demo video
- Optionally add HLS renditions, multiple quality levels, and richer media analysis

## Demo checklist

1. Start MongoDB.
2. Run `npm run dev:backend`.
3. Run `npm run dev:frontend`.
4. Register the first user in a new organization. This becomes the admin.
5. Register one editor and one viewer in the same organization.
6. Log in as admin and show:
   team management, role management, organization settings
7. Log in as editor and upload:
   one safe video, one flagged video
8. Show real-time progress updates on the dashboard.
9. Assign a video to the viewer.
10. Log in as viewer and show that only assigned videos appear.
11. Stream a ready video and seek through it.
12. Return to admin/editor and show edit/delete/review-note flows.

## Suggested demo metadata

### Safe example

- Title: `Quarterly business update`
- Description: `Townhall recording for internal review`
- Tags: `meeting, finance`

### Flagged example

- Title: `Safety review clip`
- Description: `Contains weapon training footage`
- Tags: `compliance, review`

The second example will reliably classify as `flagged` with the current moderation rules.
