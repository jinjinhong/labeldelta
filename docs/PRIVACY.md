# Privacy / 数据处理

LabelDelta v0.1 processes selected files inside your browser. It has no server, account, analytics, telemetry, remote font, CDN, model API or payment SDK.

- Input files are read-only; no file write permission is requested.
- Image hashes and parsed annotations are computed in memory.
- Imported data is not stored in localStorage or IndexedDB. Only the language choice is saved locally.
- The built-in synthetic demo contains no user data.
- Closing the page discards the current workspace. Browser or operating-system memory management is outside the app's control.
- Downloaded HTML/JSON/CSV reports are written only through the browser's normal download flow. Reports contain filenames, labels and coordinates; they do not contain original image bytes.
- A separately configured storefront checkout opens an external service. That provider's own privacy and payment terms apply; dataset files are not passed to it.

No remote HTTP requests were observed in the automated offline browser test. This is evidence about the tested build and flows, not an audit of the entire browser or operating system.
