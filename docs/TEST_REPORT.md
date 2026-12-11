# Verification report — PageMarkdown v0.1.3

- Date: 2026-12-11
- Chromium: 144.0.7559.96 (Debian)
- Playwright: 1.57.0
- Results: **84 passed / 0 failed** in the final local run.
- Source: `tests/run_tests.py`, local fixture, actual browser DOM and downloads, simulated extension APIs.

## Passed checks

1. full: header, sidebar, comments and footer
2. full: DOM order
3. semantic heading
4. CSS bold
5. CSS italic
6. combined emphasis
7. strikethrough
8. font size inferred heading
9. Arabic and mixed script
10. table header and rows
11. escaped table pipe
12. nested ordered list
13. code block whitespace
14. inline code
15. quote
16. line break
17. hidden/collapsed/form values omitted
18. alt and placeholders
19. unsafe href omitted
20. relative links resolved
21. open shadow root
22. same-origin frame
23. CSS-generated optional
24. rich formatting
25. smart: main only
26. links disabled
27. metadata disabled
28. selection: clips exact range with CSS bold
29. selection: empty selection handled
30. node budget warning
31. preview renders headings and bold
32. preview strips active HTML and remote image
33. preview safe size
34. TXT strips Markdown
35. HTML safe export
36. popup: full page default
37. popup: English compact without overflow
38. popup: intrinsic width does not shrink with initial narrow viewport
39. popup: English expanded settings without overflow
40. popup: smart mode selectable
41. popup: selection mode selectable
42. popup: Arabic RTL and localized controls
43. popup: Arabic compact without overflow
44. popup: dark mode
45. popup: Arabic expanded settings without overflow
46. popup: restricted page with Arabic warning and disabled extract
47. popup: restricted page expanded without overflow
48. popup: restricted page warning and fallback title translate
49. popup: restricted English expanded without overflow
50. popup: capture saved and editor URL created
51. editor: capture contains actual extracted text
52. editor: Arabic language persisted
53. editor: theme persisted
54. theme: dark body is pure black
55. theme: dark export normal contrast >= 4.5
56. theme: dark export hover contrast >= 4.5
57. theme: dark export active contrast >= 4.5
58. theme: dark extract normal contrast >= 4.5
59. theme: dark extract hover contrast >= 4.5
60. theme: dark extract active contrast >= 4.5
61. theme: selected mode keeps selection on hover
62. theme: disabled export does not change on hover
63. theme: selected split tab keeps accent on hover
64. theme: system dark is pure black
65. theme: system dark export normal contrast >= 4.5
66. theme: system dark export hover contrast >= 4.5
67. theme: system dark export active contrast >= 4.5
68. editor: English switch
69. theme: light export normal contrast >= 4.5
70. theme: light export hover contrast >= 4.5
71. theme: light export active contrast >= 4.5
72. editor: live preview
73. editor: replace all
74. editor: undo
75. editor: redo
76. editor: session draft saved
77. editor: export md
78. editor: export txt
79. editor: export html
80. editor: export json
81. editor: copy payload (mock clipboard)
82. editor: preview only
83. release version matches popup
84. release manifest least privilege

## Remaining native-browser acceptance

- Load unpacked in desktop Brave, Chrome and Edge.
- Verify the real activeTab grant, storage/session lifecycle and clipboard behavior.
- Test capture and layout on a range of live sites, browser zoom levels and display settings.
- Confirm updating a previously installed extension preserves settings as expected (export drafts first).
- Review security and distribution rights before wider publication. No claim of full accessibility or security certification is made.

## Reproduce

Install `requirements-dev.txt`, run `python -m playwright install chromium`, then `python tests/run_tests.py`. Set `CHROMIUM_PATH` for an existing browser executable. Screenshots were regenerated during the final run. The suite does not cover every possible style, site or native browser interaction.
