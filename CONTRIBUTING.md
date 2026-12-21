# Contributing to Telegram AI Automation Kit

Use a branch in your fork or the main repository. Keep changes focused and use fictional messages in examples, tests, and screenshots.

## Before you start

Use Node.js 24 and npm. Run commands from the repository root. The demo needs no `.env` file or API credentials.

```sh
node --test scripts/*.test.mjs
```

These tests run without installing dependencies. For a bug fix, add a test that reproduces the problem and verify that it fails before making the fix.

## Dependencies and checks

Use the approved lockfile unchanged for normal development. Follow the [dependency policy](SECURITY.md#dependency-safety) before installing packages. For dependency changes, verify that each exact version was published at least 48 hours ago. Document the versions, release dates, and reason for the change in the pull request. After review, update the SHA-256 digest in [the CI workflow](.github/workflows/ci.yml) to match the approved lockfile. CI checks the digest before installing anything from npm.

```sh
npm ci --ignore-scripts
npm run check
```

The check runs `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` in order. Use `npm run dev` during development and `npm run preview` to inspect the production build.

## Browser checks

- Follow the [sample request](README.md#try-one-request) in a fresh tab. Confirm that the status and notes survive navigation and that the activity log omits the message and note text.
- Turn off **Detect priority** in **Settings** and try the billing message again. The new preview should have **Medium** priority. The existing request should keep **High** priority.
- For interface changes, check a narrow screen and keyboard navigation. Open a request, close it with Escape, and verify that you can continue from the dashboard.
- Switch between **Day** and **Night** with the arrow keys while the theme control has focus. Confirm a draft and an active dashboard filter each survive a theme change.
- Filter the dashboard to **New**. Open a request, change its status to **In progress** and check for **Saved** inside the dialog. Press Escape. Focus should move to **Search requests** if the row disappeared, or return to its opener if still visible. Check the same filter with the inline status selector.
- Reload and confirm that the original sample data and default settings return.

## Pull requests

Explain the problem and the visible change. List the checks you ran, their results, and any checks you skipped. Include screenshots for visual changes when useful.

Keep the demo usable without external services. Keep bot tokens, private messages, private environment files, logs, databases, session files, caches, and local build output out of version control. Report security issues privately as described in [SECURITY.md](SECURITY.md).
