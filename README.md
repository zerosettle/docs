# ZeroSettle Docs

Mintlify publishes the ZeroSettle iMessage API and FaceTime Audio guides at [docs.zerosettle.io](https://docs.zerosettle.io). The [portal documentation](https://portal.zerosettle.io/docs) is the source for the mirror.

The Mintlify homepage is at `/` and guide URLs use `/imessage/`. The raw reference downloads at `/docs.md` and `/docs/facetime-audio.md` resolve to the portal’s original files. Mintlify matches these redirects on their extensionless paths.

## How updates reach Mintlify

Make content changes in the portal. Once published there, the hourly [Sync portal docs](https://github.com/zerosettle/docs/actions/workflows/sync-portal.yml) workflow regenerates the Mintlify pages and navigation. It commits changes to `main` after Mintlify validates the build and internal links. Mintlify deploys that commit automatically. To sync immediately, open the workflow, choose **Run workflow**, and select `main`.

## Local development

The generator uses Python 3 and a local Chrome installation to read the portal’s rendered navigation. Set `CHROME_BIN` to the browser executable if Chrome is installed in a custom location. Run the generator from the repository root, then start the Mintlify preview using Node.js 24 LTS.

```sh
python3 scripts/sync_portal.py
npx --yes mint@4.3.133 dev
```

Use these checks to compare a checkout with the live portal, validate the build, and check internal links.

```sh
python3 scripts/sync_portal.py --check
npx --yes mint@4.3.133 validate
npx --yes mint@4.3.133 broken-links --check-anchors
```

Open a pull request for changes to the generator, workflow, or Mintlify presentation.
