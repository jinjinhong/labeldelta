# LabelDelta

**Review revised COCO / YOLO detection annotations, offline.**

Received a revised annotation batch? Compare it with the baseline, inspect box and class changes, check structural and geometry issues, and export a report for follow-up.

收到返工标注后，核对改了哪些框、哪些类别，以及是否新增越界等问题。双击一个 HTML 文件即可使用，无需安装环境或上传数据。

**[Try the example / 直接试用](https://jinjinhong.github.io/labeldelta/app.html?lang=en#demo)** · **[中文介绍与案例](https://jinjinhong.github.io/labeldelta/?lang=zh)** · **[Download offline HTML / 下载离线版](https://jinjinhong.github.io/labeldelta/LabelDelta.html)**

The online example automatically audits two synthetic versions and opens their comparison. No registration or files needed. The current HTML is built from `main`; versioned packages remain available in Releases.

**A case you can verify:** the built-in example has **4 changes and 1 out-of-bounds error in B**. Review a 10 px box movement, a class change, an added box and an added image. [Follow the annotation rework walkthrough / 标注返工复核案例](docs/REWORK_REVIEW.md).

## Demo / 动画演示

![LabelDelta live demo: load synthetic data, inspect an out-of-bounds box, compare annotations side by side, and export an offline report](docs/images/demo.gif)

加载示例 → 检查越界框 → 查看原图叠加 → 对比框与类别变化 → 导出独立报告。

Recorded from the actual offline app using **synthetic images and annotations**. This demonstrates structure and geometry checks, not semantic label verification. [View a static screenshot / 查看静态截图](docs/images/overview.png).

## Start / 开始

For a first look, [open the synthetic example](https://jinjinhong.github.io/labeldelta/app.html?lang=en#demo). To review your own files offline, download the current standalone HTML above or use the versioned package below.

**[Download v0.1.0 / 下载预览版](https://github.com/jinjinhong/labeldelta/releases/tag/v0.1.0)**

1. Download `LabelDelta-0.1.0-portable.zip` from the release assets and unzip it.
2. Open `START_HERE.html`, then click **Open app / 打开工具** in desktop Chrome or Edge.
3. Click **Explore the demo / 体验内置示例** to try the complete workflow with synthetic images.

下载便携包并解压，双击 `START_HERE.html` 即可使用。也可以下载单独的 `LabelDelta.html`，直接在浏览器中打开。GitHub 的源码预览页面不会直接运行这个工具。

If you cloned or downloaded this source repository, open `dist/LabelDelta.html` locally. No build or package installation is needed to use the app.

- Audit COCO detection JSON, optionally with image files.
- Audit YOLO detection labels with matching image files and optional `classes.txt`.
- Find malformed records, duplicate IDs, invalid categories, missing/corrupt images, dimension mismatches, out-of-bounds boxes and byte-identical images.
- Compare versions by image path and semantic class name. Review additions, removals, moved boxes and changed classes with side-by-side overlays.
- Export standalone HTML, machine-readable JSON and spreadsheet-friendly CSV.
- Dataset processing is local and read-only. No accounts, dataset backend, analytics, cloud model or API key. UI available in Chinese and English. The public website loads from GitHub Pages; the downloaded HTML runs offline. [Data handling](docs/PRIVACY.md).

This is **v0.1.0 preview**. It does not infer semantic annotation correctness, missed objects, blur, model accuracy or dataset readiness. It does not edit your labels. No actual checkout or revenue has been verified.

## Examples

- `examples/coco-baseline/` and `examples/coco-candidate/`: a controlled eight-pixel box movement.
- `examples/yolo-detection/`: positive images and an explicit background label.
- The built-in demo: box movement, class change, new box, new image and one deliberately out-of-bounds box.

Pick the complete example directory to preserve relative image/label paths. Examples are entirely synthetic and safe to redistribute.

![Side-by-side annotation review using synthetic images](docs/images/overlay.png)

## Limits and matching

Detection boxes only: COCO pixel `xywh`; YOLO normalized `class cx cy w h` (five columns). No segmentation, OBB, 3D, lanes or keypoints. YOLO YAML is not parsed; use `classes.txt` or enter one class name per line.

Per version: 5,000 imported files, 512 MiB, 200,000 annotations. One image: 64 MiB and 64 megapixels. One text/JSON file: 25 MiB. Box matching is skipped above 500 boxes per image or when dimensions differ. These are protective ceilings, not performance guarantees for every machine.

Comparison is greedy descending IoU, one-to-one; ties prefer the same class. Default IoU threshold 0.5, coordinate tolerance 0.5 px. Large moves can become removed/added pairs. This is a review heuristic, not object identity tracking, Hungarian assignment or model evaluation. The `images` directory component is removed for relative image matching; keep names unambiguous. Names and paths are case-sensitive.

## Development

Runtime: zero third-party dependencies. Build: Node.js 22 or newer. Optional tests: Python 3 standard library for synthetic examples and Playwright for browser automation.

```bash
npm ci
python3 scripts/make_fixtures.py
npm run build
npm test
npm run test:browser
node tests/adversarial.cjs
npm run package
```

Browser tests default to `/usr/bin/google-chrome`. Set `LABELDELTA_BROWSER` to another compatible Chromium executable. Automated browser verification performed on Linux Chrome; Windows/macOS/Edge/Safari were not tested.

To regenerate the README animation, install FFmpeg and run `node scripts/record-demo.cjs` with the development dependencies available. It captures the real offline UI using only the built-in synthetic example and writes `docs/images/demo.gif`.

`npm run build:site` builds the public project page into `_site/`, copying an explicit list of public assets and the current standalone app. `npm run test:site` verifies the entry page, direct demo, report export, download, mobile layout and absence of dataset uploads using a temporary local server. GitHub Actions deploys `_site/` to GitHub Pages when website or application sources change. See [website maintenance](docs/WEBSITE.md).

## Documentation

- [Annotation rework walkthrough / 标注返工复核案例](docs/REWORK_REVIEW.md)
- [使用说明](docs/USER_GUIDE.md)
- [Architecture and data flow](docs/ARCHITECTURE.md)
- [Research and product selection](docs/RESEARCH.md)
- [Release and optional checkout setup](docs/RELEASE.md)
- [Validation results](docs/VALIDATION.md)
- [Privacy](docs/PRIVACY.md)

MIT licensed. A paid distribution may charge for convenience and supporting development; the source license still permits redistribution. No revenue or commercial demand is claimed.

## Feedback

[Share a real trial / 反馈实际试用](https://github.com/jinjinhong/labeldelta/issues/new?template=trial-feedback.yml): what did you need to review, could you finish, what saved a step, and would you use it again?

[Report a bug / 报告问题](https://github.com/jinjinhong/labeldelta/issues/new?template=bug-report.yml). Include your browser, format and a minimal synthetic reproduction. These are public GitHub issues and require a GitHub account. Please do not upload proprietary datasets, private images or internal paths. No feedback is submitted automatically.
