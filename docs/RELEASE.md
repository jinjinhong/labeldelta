# Release preparation / 发布与付费准备

## Current status

Version 0.1.0 is implemented, tested and packaged for the public preview at [jinjinhong/labeldelta](https://github.com/jinjinhong/labeldelta). Downloadable builds are distributed through [GitHub Releases](https://github.com/jinjinhong/labeldelta/releases). No storefront account is connected, no actual payment has been taken, and no paid demand has been established. The default product is fully usable. There is no dummy payment success page or hidden paid functionality.

The source is supplied under MIT for this open-source preview. A paid download may charge for convenience and supporting development, but MIT recipients retain redistribution rights. A source-visible file with different restrictions should not be advertised as OSI-open-source merely because it is on GitHub.

## Files to publish

- `LabelDelta-0.1.0-portable.zip`: app, quick-start page, user docs and synthetic examples. No runtime installation.
- `LabelDelta-0.1.0-source.zip`: source, build/test scripts, documentation and synthetic tests. No node_modules, private manifests, real data, machine paths or cached credentials.
- `SHA256SUMS.txt`: checksums of release archives and the standalone HTML.
- README and the screenshots in `docs/images/` use the synthetic demo, with no private image data.

## GitHub

Repository: `https://github.com/jinjinhong/labeldelta`. The `main` branch contains source and the built standalone app. Versioned portable/source archives and checksums are release assets. Use the `v0.1.0` tag page for this preview; pre-releases may not appear under GitHub's latest-stable-release shortcut. The app itself does not require GitHub API access.

Do not include `private-validation/`, `node_modules/`, or raw `artifacts/` when publishing. Use the whitelist-based source archive as the upload basis.

## Optional checkout

The launch page is generated from `release-settings.json`. `checkoutUrl` defaults to empty. After your actual storefront product is active, set a real HTTPS product URL and rebuild/package. The optional button opens that product page; it does not receive dataset content or pretend that payment has completed.

```json
{
  "checkoutUrl": "",
  "checkoutLabel": "Support / 支持开发"
}
```

No live checkout can be verified without a real merchant account and published product. Platform account approval, payment acceptance, refunds and settlement have not been tested. This is the explicit external dependency remaining after the local software delivery.

Gumroad is one candidate for paid file delivery: [pricing](https://gumroad.com/pricing), [payout setup](https://gumroad.com/help/article/13-getting-paid). Rates and supported payout methods should be rechecked at registration. Buyer PayPal checkout and seller payouts are different settings; restrictions on one do not establish eligibility for the other.

At the 2026-12-07 lookup, Lemon Squeezy's [official documentation](https://docs.lemonsqueezy.com/help/getting-started/supported-countries) states that new sign-ups are closed and shutdown is planned for 2027-03-31. It is therefore not selected as a new integration here. GitHub Sponsors also has a [supported-region requirement](https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors); do not assume a payment route is available from every residence.

## Ready-to-use English listing draft

**LabelDelta — offline COCO & YOLO dataset checks**

Inspect detection labels and compare annotation versions without uploading your data. Open one HTML file, choose a folder, review issues and bounding-box overlays, and export an HTML, JSON or CSV report.

Includes COCO and YOLO detection support, missing/corrupt image checks, category and box validation, byte-identical image detection, and path/IoU-based version comparison. English and Chinese interface. Source files are read-only. No subscription or cloud model required.

Preview release. Detection boxes only; not a semantic label verifier or model evaluation tool. Tested on Linux Chrome; other desktop environments are not yet verified. See included limits and examples before purchase. The open-source license permits redistribution.

## Chinese listing draft

**LabelDelta：离线标注检查与版本对比**

打开一个 HTML 文件，选择数据目录，就能检查 COCO / YOLO 检测标注，查看缺图、坏图、类别和框坐标问题，比较两版标注并导出报告。文件留在本地，无需搭建环境。

第一版只做检测框的结构和几何检查，不判断漏标或目标语义，不评估图像清晰度和模型精度。提供完全可用的预览版本与合成示例。

## Feedback prompts

1. What dataset format and folder structure did you import?
2. Did the report identify an actual problem you would otherwise miss?
3. What did you use before, and which step was easier or harder here?
4. Would you use it again? What would justify paying for the packaged tool?

Do not request proprietary datasets in public issues. Ask for minimal synthetic reproductions.
