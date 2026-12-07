# Troubleshooting — Clien

- **Autorole (`ar`) says `Unknown subcommand`:** Ensure you are on the latest version where `ar` is bound to `autorole` and `autoreact` uses `autoreactions`.
- **Music not connecting:** Verify `LAVALINK_PORTS` (e.g. `443` with `LAVALINK_SECURES=true`) in both `.env` and your hosting panel's Startup variables.
- **Missing permissions:** Ensure Clien's role is above the target roles and has the required permissions (e.g., `Manage Roles` for `ar`).
