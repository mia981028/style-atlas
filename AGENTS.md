# 风格码图鉴：怎么加风格码（给任何 agent 看）

网站内容全在 `styles.json` 里，加风格码不用改 HTML / JS。

## 一条风格 = styles.json 里一个对象 + images/ 里几张图

```json
{
  "id": "niji-neon-kimono",
  "code": "--sref 1830524178 2688930422 --profile kb51gek 9qy185c --stylize 1000 --niji 8",
  "name": "霓虹和服少女",
  "medium": "Niji 8 · 日系插画",
  "colors": ["#2f6fd6", "#f0456b", "#27b59a"],
  "description": "一两句话说清光、色、质感、构图特点。",
  "use": "适合做什么，用顿号分隔",
  "captions": ["作者示例 · xxx", "实测 · xxx"],
  "tested": false,
  "source": "作者名 @账号",
  "url": "https://x.com/...",
  "date": "YYYY-MM-DD"
}
```

- `id`：单个 sref 就用数字本身；混合码/带 profile 的用小写英文加连字符。决定图片文件名。
- `code`：点「复制」时复制的完整参数，原样照抄作者的，别改写。
- `captions`：有几张图写几条，顺序对应 `_a _b _c _d`（最多 4 张）。作者原图写「作者示例」，自己跑的写「实测」。
- `tested`：有自己实测图就写 true。
- `date`：收录日期。页面按日期倒序排。

## 图片放 images/

- `images/<id>-cover.webp`：列表封面，宽 800 左右。
- `images/<id>_a.jpg`、`_b.jpg`…：详情里的示例图，长边不超过 1600。
- 转图示例：`ffmpeg -i 原图 -vf scale=800:-2 -q:v 80 images/<id>-cover.webp`

## 线上版（Claude artifact）怎么改

已发布成 claude.ai 上的 artifact（标题「风格码图鉴」）。同一个 Claude 账号、装了 claude-artifacts 连接器的 agent 都能改：

1. `list_artifacts` 按标题找到 slug，`list_files` 看现有文件和版本。
2. 只加文字：`edit_version`，`path: "styles.json"`，在数组开头 `[` 后插一条。JSON 必须能解析，否则发布失败。
3. 有新图：把图存到本机，用 `publish_files`（patch 模式）上传 `images/<id>-cover.webp`、`images/<id>_a.jpg` 和改好的 `styles.json`。
4. 改完把 `index.html` 里的 `?v=` 版本号加一，避免浏览器缓存旧数据（styles.json 本身已不缓存）。

## 公开版（GitHub Pages）和插件自动收录

- 公开版仓库：mia981028/style-atlas（GitHub Pages，main 分支根目录），网址 https://mia981028.github.io/style-atlas/
- 浏览器插件 `xst/1123-1127/mj-eagle-collector`（1.2.0 起）在 Midjourney 作品页和 X 带 --sref 的帖子上点「存入 Eagle + 图鉴」，会同时：存 Eagle（备注写提示词+风格码）、通过 GitHub API 往本仓库写 styles.json 和 images/。
- 插件自动写的 name/description 比较粗（作者名或 sref 数字 + 提示词摘要），`use` 为空；需要好看的文案时由 agent 改 styles.json。`refs` 字段记录已收录的来源链接，用于去重，别删。
- 同一风格的判断：sref 和 profile 相同即同一条，新图追加为示例（最多 4 张）。
- 本地改完要 `git pull` 后再改，避免覆盖插件写进去的新条目。
