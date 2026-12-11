<div align="center">
  <img src="extension/icons/icon128.png" width="88" alt="PageMarkdown application icon" />

  <h1>PageMarkdown · v0.1.3</h1>

**Extract. Edit. Export.**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-64748b?style=flat-square) ![Version](https://img.shields.io/badge/Version-0.1.3-7c3aed?style=flat-square) ![Local first](https://img.shields.io/badge/Local-first-334155?style=flat-square)

[Privacy](PRIVACY.md) · [Changes](CHANGELOG.md) · [Tests](docs/TEST_REPORT.md) · [العربية](INSTALL_AR.md)

</div>

A lightweight, bilingual browser extension that turns visible web-page text into editable Markdown. Capture a whole page from header to footer, focus on the main content, or extract a selection. Edit, preview, copy and export everything locally without an account, server or AI service.

## AI-generated development

**This extension was built entirely with AI (100% AI-generated implementation), using ChatGPT.** I supplied the original idea, requirements, prompts, design direction and feedback, and carried out hands-on testing of earlier builds. I did not hand-code the extension. The purpose is to turn a simple idea into a practical tool through prompt-driven development. The extension itself does not use AI at runtime.

<div dir="rtl">

## الشفافية في التطوير

**تم بناء هذه الإضافة بالكامل (100%) بواسطة الذكاء الاصطناعي باستخدام ChatGPT.** الفكرة وتحديد المتطلبات وتوجيه الـPrompts واختيار التصميم وإبداء الملاحظات واختبار الإصدارات السابقة هي مسؤوليتي بصفتي صاحب المشروع. لم أكتب الكود يدويًا؛ كان الهدف بناء أداة بسيطة وعملية من خلال التطوير الموجّه بالأوامر. ولا تعتمد الإضافة نفسها على الذكاء الاصطناعي أثناء التشغيل.

</div>

## Features

- Full-page extraction in DOM order, including headers, footers, navigation, sidebars and loaded comments.
- Main-content and selected-text extraction modes.
- Semantic and CSS-based formatting: headings, bold, italic, strikethrough, lists, links, GFM tables, quotes and code blocks.
- Optional rich Markdown with limited inline HTML for additional text formatting.
- Dedicated editor, live preview, split view, find and replace, undo/redo, word and character counts, and session drafts.
- Copy or export Markdown (`.md`), plain text (`.txt`), HTML (`.html`) and JSON (`.json`).
- Arabic and English interface, RTL/LTR layout, independent text direction, and light, Pitch Black or system appearance.
- Compact 380 px popup, without overflow in the tested layouts.
- User-initiated extraction, local processing and minimal browser permissions.

## What changed

Version 0.1.3 consolidates the earlier popup redesign and Pitch Black update, fixes primary-button contrast in hover and pressed states, preserves selected and disabled states, and aligns the version displayed in the popup with the manifest. Both themes remain supported. The extraction engine and bundled Markdown parser are unchanged from 0.1.2.

## Screenshots

<p align="center">
  <img src="docs/screenshots/popup.png" width="300" alt="PageMarkdown English popup, light theme" />
  <img src="docs/screenshots/popup-ar.png" width="300" alt="PageMarkdown Arabic popup, Pitch Black theme" />
</p>

<p align="center">
  <img src="docs/screenshots/editor-ar.png" width="850" alt="Arabic PageMarkdown editor with Pitch Black split view" />
</p>

<sub>Actual Chromium rendering of the v0.1.3 UI with a local test fixture and simulated extension APIs. These are not screenshots of an installed extension on a live website.</sub>

[English editor](docs/screenshots/editor-en.png) · [English extraction settings](docs/screenshots/popup-options.png) · [Arabic extraction settings](docs/screenshots/popup-ar-options.png)

## Releases

Version **0.1.3** is prepared as the first GitHub preview release. The local verification suite passed **84/84** checks. Earlier builds were tried by the owner in Brave; final native-browser acceptance and wider compatibility testing for this release remain pending.

After publication, the installable ZIP will be available under [Releases](../../releases). To build it locally, run `python scripts/package_release.py`. No runtime build or npm installation is required. This is a development preview, not a Chrome Web Store release.

## Load locally

1. Extract the release ZIP completely into a permanent folder, or clone this repository.
2. Open `chrome://extensions/`, `edge://extensions/` or `brave://extensions/`.
3. Enable **Developer mode**, click **Load unpacked**, and select the **extension** folder (the folder containing `manifest.json`).
4. Open a regular webpage, click PageMarkdown, and choose an extraction mode.
5. Click **Extract page**. The editor opens in a separate tab. Choose Arabic or English, edit and preview the content, then copy or export it.

If updating an existing unpacked installation, replace the files inside its existing `extension` folder, click **Reload** on the extension card and reopen the editor. Export unsaved work first: reloading the extension can clear session drafts.

## Site access and privacy

PageMarkdown requests only `activeTab`, `scripting` and `storage`. Extraction is explicitly initiated by the user; the extension does not request persistent access to every website. Settings are stored in `chrome.storage.local` and captures/drafts in `chrome.storage.session`. The extension does not provide permanent capture history.

There are no analytics, external APIs, remote libraries or accounts. The bundled Marked parser is used locally, and preview/HTML export uses an allowlist for supported markup. The extension does not intentionally capture typed form values or passwords, but ordinary visible page text may contain private information. Review extracted content before copying or exporting it. See [Privacy](PRIVACY.md) and [Security](SECURITY.md).

## Scope

Only currently loaded DOM text is captured, including accessible open Shadow DOM and same-origin embedded frames when enabled. Load more comments and expand the desired content manually before extraction. Restricted browser pages, inaccessible cross-origin frames, closed shadow roots, canvas/image text and OCR are outside this version's scope. DOM order may differ from visual CSS order. Heading inference and rich Markdown are approximate; merged table cells are flattened with a warning. Main-content mode is landmark-based and falls back to full-page extraction when no landmark is found.

A 180,000-node safety limit can produce a flagged partial capture. Session storage is bounded. Preview and TXT/HTML export are limited to 300,000 characters; MD/JSON retain the captured text within the session quota. Browser support targets Chromium 112+ (Chrome, Brave and Edge); Firefox is not supported yet.

## Tests

From this folder, with Python installed:

```powershell
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python tests/run_tests.py
```

Set `CHROMIUM_PATH` to use an existing Chromium executable. Tests execute the actual extraction and preview code inside Chromium against a local fixture. The UI suite executes the actual popup and editor code with simulated Chrome extension APIs; download tests use real browser downloads. Contrast checks inspect computed button colors and validate at least 4.5:1 for the tested primary-button states. See [the verification report](docs/TEST_REPORT.md) for the full results and remaining native-browser tests.

GitHub Actions runs verification on pushes and pull requests and packages tagged versions for release. See [Publishing](docs/PUBLISHING.md) for the release procedure.

## License

MIT — see [LICENSE](LICENSE). The bundled Marked parser retains its [upstream license](extension/vendor/MARKED-LICENSE.md). The extension icons are unchanged from v0.1.2.
