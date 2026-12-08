# Privacy / 数据处理

LabelDelta v0.1 processes selected files inside your browser. The downloaded standalone HTML has no server, account, analytics, telemetry, remote font, CDN, model API or payment SDK.

## Public project page and online example

The project page and online example are hosted on GitHub Pages. Opening them makes normal requests for the page, scripts, styles and public synthetic screenshots. The optional recording is requested only when you click Play. GitHub may log access as the hosting provider; see [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Online access is not an offline visit.

The browser-based tool uses the same dataset-processing code as the standalone HTML. After the app document loads, no remote HTTP requests are needed for the synthetic example, local imports, comparison or exports. Its content security policy blocks network connections from the app. Selected dataset files are not uploaded, and the application does not contain analytics or telemetry. Download `LabelDelta.html` and open it locally if you need to work offline.

The project page's language switch updates the URL. The app stores only its language preference as described below. Feedback and bug-report links open public GitHub issue forms, require a GitHub account, and submit nothing until you choose to post on GitHub. No dataset content is put into these links.

## Selected files and exports

- Input files are read-only; no file write permission is requested.
- Image hashes and parsed annotations are computed in memory.
- Imported data is not stored in localStorage or IndexedDB. Only the language choice is saved locally.
- The built-in synthetic demo contains no user data.
- Closing the page discards the current workspace. Browser or operating-system memory management is outside the app's control.
- Downloaded HTML/JSON/CSV reports are written only through the browser's normal download flow. Reports contain filenames, labels and coordinates; they do not contain original image bytes.
- A separately configured storefront checkout opens an external service. That provider's own privacy and payment terms apply; dataset files are not passed to it.

No remote HTTP requests were observed in the automated offline browser test. This is evidence about the tested build and flows, not an audit of the entire browser or operating system.
