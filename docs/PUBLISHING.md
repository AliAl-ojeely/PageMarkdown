# GitHub publishing guide

Suggested repository: `AliAl-ojeely/PageMarkdown`.

Description: A lightweight, bilingual browser extension for extracting web-page text into Markdown, with editing, live preview, and local exports.

Topics: `browser-extension`, `chrome-extension`, `manifest-v3`, `markdown`, `web-extraction`, `markdown-editor`, `arabic`, `rtl`, `privacy`, `offline`, `javascript`, `productivity`.

## Before publishing

1. Review `ASSET_RIGHTS.md` and the license. Confirm final native-browser acceptance; export existing drafts before updating a test installation.
2. Create an empty repository (private first if preferred), without a generated README or license.
3. Commit this source tree; do not commit old installations, downloaded archives, local credentials or the `dist` folder.
4. Push `main` and check the Verify and package workflow.
5. Once ready, push the matching version tag, `v0.1.3`. The workflow verifies the manifest, runs tests, packages the extension and creates a **draft prerelease**. Review the notes and ZIP before manually publishing it on GitHub. No store listing is created automatically.

```powershell
git init -b main
git add .
git commit -m "feat: initial PageMarkdown v0.1.3 release"
git remote add origin https://github.com/AliAl-ojeely/PageMarkdown.git
git push -u origin main
```

After verification:

```powershell
git tag -a v0.1.3 -m "PageMarkdown v0.1.3"
git push origin v0.1.3
```

The workflow uses the repository's GitHub token; the release job requests contents write access. Repository/organization policy may restrict this. If automation is unavailable, create the release manually from the prepared ZIP and `docs/release-notes/v0.1.3.md`. Do not publish both an automated and a manual release for the same tag.
