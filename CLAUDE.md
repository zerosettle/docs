# ZeroSettle documentation mirror

The published portal supplies the content for the Mintlify site. Make guide and example edits in the portal source. Use `python3 scripts/sync_portal.py` to regenerate `index.mdx`, `imessage/`, and the navigation in `docs.json`.

Keep headings, code examples, links, and navigation aligned with the portal. Make any required MDX adaptations in the generator so they survive the next sync. Keep the Mintlify CLI version in the workflow and README in sync.

Run the parity, build, and link checks in [README.md](README.md) before submitting changes.
