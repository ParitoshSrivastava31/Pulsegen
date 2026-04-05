# Assumptions and Design Decisions

- Sensitivity analysis is intentionally implemented as a deterministic moderation demo so the application remains fully runnable without external ML services.
- FFmpeg is now used for metadata extraction, MP4 transcoding, and thumbnail generation, but adaptive streaming and richer media moderation still remain future enhancements.
- Local disk storage is used to keep the demo simple and reviewable.
- Organization settings allow reviewers to see that the product is built as a multi-tenant platform rather than a single-user upload tool.
- Browser video tags cannot send bearer headers directly, so the app issues short-lived stream tokens for playback.
- Editors manage their own videos while admins manage the entire organization. This balances collaboration with safe access boundaries.
