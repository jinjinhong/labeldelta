# 标注返工复核 / Annotation rework review

场景：收到一批修改后的检测标注，需要知道改了什么、是否引入结构或几何错误，并整理一份后续沟通的依据。

[中文在线示例](https://jinjinhong.github.io/labeldelta/app.html?lang=zh#demo) · [English live example](https://jinjinhong.github.io/labeldelta/app.html?lang=en#demo) · [下载当前离线 HTML](https://jinjinhong.github.io/labeldelta/LabelDelta.html)

这是内置合成数据案例，不是客户数据或实测业务收益。示例入口会自动检查 A、B 并打开版本对比。离线版打开后点击“体验内置示例 / Explore the demo”，再打开“版本对比 / Compare versions”。

## 输入与预期结果

| 项目 | A：原始版 | B：返工版 |
|---|---|---|
| 图片 | 2 张 | 3 张 |
| 已解析框 | 3 个 | 5 个 |
| 错误项 | 0 | 1 个越界框 |
| 图片尺寸 | 640 × 360 | 640 × 360 |

默认设置为 IoU 阈值 `0.5`、坐标容差 `0.5 px`。预期结果是 **4 项变化、3 对匹配框、1 对容差内未变、0 张跳过**。概览中的 5 张图片和 8 个框是 A、B 记录相加，不是去重后的图片数量。

| 图片 | 操作 | 预期变化 | 复核依据 |
|---|---|---|---|
| `scene_001.png` | car 框从 `[110,190,140,80]` 改为 `[120,190,140,80]` | `box-moved` | 横向移动 10 px，IoU 约 0.867 |
| `scene_001.png` | 相同位置的 person 框改为 cyclist | `class-changed` | 框坐标未变，类别名称改变 |
| `scene_002.png` | 新增 car 框 `[610,190,60,70]` | `box-added` | 右边界为 670，比图片宽度 640 超出 30 px |
| `scene_003.png` | 新增图片及其中的 person 框 | `image-added` | 新图计为一项变化，不再重复记录其中的新增框 |

`scene_002.png` 原有 car 框保持不变。`scene_001.png` 的 car 标注 ID 同时从 1 改为 101，但 ID 变化本身不会额外生成一项差异。

“类别发生变化”不代表类别改对了，“框发生移动”不代表框更准确。示例故意保留需要人工判断的改动。

## 按这个顺序走一遍

1. **查看变化清单。** 在线入口已经打开版本对比；应看到 4 行。搜索 `scene_001` 后应剩 2 行。
2. **查看图片叠加。** 点击 `scene_001.png` 的“查看 / View”，比较 A、B 的 car 框与 person / cyclist 名称。A、B 使用同一张合成图片，可以直接看出变化。
3. **核对新增错误。** 关闭叠加窗口，进入“检查问题 / Audit issues”。数据集选择 B，级别选择“错误 / Error”；应看到 1 个 `out-of-bounds`。打开图片，右侧红框超出图像边缘。
4. **输出变化清单。** 返回版本对比，清空搜索，再导出“CSV 变化清单 / Changes CSV”。导出包含完整变化清单，不受当前表格搜索或分页限制。
5. **输出完整报告。** 在“概览与导入 / Overview & import”中导出 HTML 报告和 JSON 结果。HTML 可独立打开；JSON 便于保留完整的机器可读结果。
6. **作出有边界的结论。** 可以说“B 新增了一个越界框，需要处理”；不能仅依据这份报告说“B 的标注质量全部合格”。导出报告不含原图，涉及目标语义的讨论还需要按团队流程查看原图。

## 换成自己的返工数据

- A、B 分别选择原始和返工目录，先各自运行检查，再运行版本对比。优先从一个小批次开始。
- 保持两版图片相对路径一致。相对路径不同通常会表现为图片新增 / 删除，而不是同一张图的标注改动。
- COCO 可只导入 JSON，但此时无法确认图片真实尺寸、文件存在、损坏或字节重复。需要这些检查或图片叠加时，请一并导入图片。
- YOLO 使用检测框的五列格式，并提供图片。用 `classes.txt` 或文本框明确类别名称和顺序；缺少类别名称时，不能可靠判断语义类别映射是否改变。当前不解析 `data.yaml`。
- 检查所有跳过项和错误。大幅位移可能显示为删除加新增；密集重叠框可能匹配不准。不要把变化数当作精度指标。
- 每版上限为 5,000 个文件、512 MiB、20 万条标注；单图超过 500 个框或两版尺寸不一致时跳过框匹配。详见 [使用说明](USER_GUIDE.md)。

## 反馈一次真实试用

[填写试用反馈](https://github.com/jinjinhong/labeldelta/issues/new?template=trial-feedback.yml)。记录你原来怎么复核、这次是否完成、哪一步节省了操作或卡住、下一次是否会再使用。它会打开公开 GitHub Issue，需要账号；不需要提供业务数据。

遇到问题时使用最小合成样例，不要公开公司图片、客户数据或内部路径。仅点击反馈链接不会上传或提交任何内容。

## English quick walkthrough

The synthetic baseline has 2 images and 3 boxes. The revision has 3 images and 5 boxes, including one deliberately out-of-bounds box. At the default IoU threshold of 0.5 and coordinate tolerance of 0.5 px, expect **4 changes, 3 matched box pairs, 1 unchanged pair and 0 skipped images**.

1. Open the live example. Inspect the four comparison rows. Filtering for `scene_001` leaves two rows.
2. Open an overlay: the car box moved right by 10 px and the person label changed to cyclist. Decide whether either edit is correct yourself.
3. Open Audit issues, choose B and Error. The added box at x = 610 with width = 60 extends 30 px beyond the image width of 640.
4. Export Changes CSV, then export HTML and JSON from Overview. Exports include the full results, not only the currently filtered rows; source image bytes are excluded.
5. For your own data, audit the baseline and revision separately before comparing. Preserve relative image paths and class mappings, and review all skipped items and errors.

This is evidence for a review, not certification of semantic accuracy or model quality. [Share your trial](https://github.com/jinjinhong/labeldelta/issues/new?template=trial-feedback.yml) using synthetic reproductions only.
