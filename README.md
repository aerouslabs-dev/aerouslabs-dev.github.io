# OpenTone Share & Community Site

Static GitHub Pages backing store for [OpenTone](https://github.com/aerouslabs-dev) (`com.aerouslabs.opentone`):

- `.nojekyll` — serves `.well-known/assetlinks.json` without Jekyll filtering.
- `.well-known/assetlinks.json` — Android App Links verification for `com.aerouslabs.opentone` (release SHA-256 fingerprint).
- `s/index.html` — backup share-link handoff page (`https://aerouslabs-dev.github.io/s/?v=<id>` and `?album=<base64url>`).
- `community.json` — curator-approved community albums fetched by OpenTone (no GitHub token is ever embedded in the app).
- `.github/workflows/community-album.yml` + `.github/scripts/community-album.mjs` — automated Community Album intake workflow.

## Community Album Intake Rules

1. Open an issue whose title starts with `[Community Album]`.
2. Include an OpenTone share link matching:
   - `https://aerouslabs-dev.github.io/s/?album=<base64url>` (backup host), or
   - `https://opentone-share-worker.opentone-share-worker.workers.dev/s/?album=<base64url>` (primary host).
3. Validation enforced automatically:
   - Strict `https://` scheme, allowlisted host, `/s` or `/s/` path, valid UTF-8 base64url payload (`<= 4096` chars).
   - Non-empty sanitized album title (`<= 60` chars).
   - `1` to `25` unique online song IDs (`local:` IDs are rejected).
   - Deduplicated by both share token / tracklist and `issueNumber` (editing an issue updates its existing `community/issue-<number>` branch/PR instead of creating duplicates).
   - Invalid or duplicate submissions receive an explanatory comment and do not open a PR.
4. Valid submissions update `community.json` on branch `community/issue-<number>` and open a **Pull Request** targeting `main` (never auto-merged directly).
5. When a maintainer merges the PR, the follow-up job comments on and closes the submission issue automatically. Closing the PR without merging leaves the issue open for revision.

## Required One-Time Repository Setup (GitHub UI)

For the workflow to push `community/issue-<number>` branches and open Pull Requests automatically:

1. Open **Settings → Actions → General** in `aerouslabs-dev/aerouslabs-dev.github.io`.
2. Under **Workflow permissions**, select **Read and write permissions**.
3. Check **Allow GitHub Actions to create and approve pull requests**.
4. Click **Save**.

## Security Notes

- Issue titles and bodies are passed strictly via environment variables (never interpolated inside shell commands).
- No personal access tokens, `.jks` keystores, or secrets are stored in this repository or in the OpenTone Android app.
- Run local validator self-tests with:

```bash
node .github/scripts/community-album.mjs --self-test
```
