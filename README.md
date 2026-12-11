# mingjinling5-design · 个人作品站

一个纯静态的中文个人项目站：围绕「把想法做成能跑的工具」，收录智能设备检修系统、易校园电费监测、今天吃啥三个项目。没有构建步骤，也没有前端依赖，改内容只需要编辑一个文件。

视觉上走编辑设计（editorial）路线：暖纸色底、墨黑大字、朱红强调色、等宽小标签、超大描边标题、三段式首屏拼贴、深色方法带和橙色联系区。支持明暗主题、滚动进入动效和移动端布局。

线上地址：**https://cjlu.shop/me/**。部署在 `cjlu.shop` 的 Nginx 子路径下，静态文件位于服务器 `/opt/yispower/portfolio`，由 Docker 中的 Nginx 直接托管，不影响根路径的 `/eschool` 应用。

## 预览

双击 `preview.cmd`，或在本目录执行：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 http://127.0.0.1:8000 。直接双击 `index.html` 也能看，但用本地服务器更接近真实环境。

## 页面结构

- **首屏**：身份、两个大标题、循环身份词、三段项目截图拼贴。
- **数字概览**：3 个公开项目 / 12+ 技术栈 / 1 次独立构建。
- **项目**：三组左右交替的案例，含类型标签、亮点、技术标签和仓库链接。
- **构建方法**：深色方法带，五个阶段，点「查看完整流程」打开分步说明。
- **技术栈**：按「前端 / 后端与数据 / 工具与部署 / 正在补」分组，不写熟练度百分比。
- **项目切片**：6 张项目截图，点击进入灯箱，支持左右方向键切换。
- **关于**：头像卡 + 四段自述，讲清楚「怎么做事」而不是堆砌形容词。
- **联系**：GitHub 入口；留言表单代码保留，但默认关闭。

## 修改内容

所有文字、图片路径和链接都集中在 `assets/js/content.js` 的 `window.SITE_CONTENT` 里。

### 可视化编辑器

右下角铅笔按钮，或 `Ctrl / ⌘ + E`：

1. 改动立即更新页面，并自动存到当前浏览器的 localStorage（键名 `portfolio-draft`）。
2. 点「导出 content.js」，用下载的文件覆盖 `assets/js/content.js`，才会成为正式内容。
3. 支持导入、重置、图片上传（转 data URL，建议单张 < 2.5MB）。
4. 数组可以增删、上移、下移；`hero.title1/title2` 分别控制两行大标题。

草稿用 `meta.storageVersion` 隔离。当前为 `ming51-v3`。旧模板的草稿不会覆盖这一版内容；大改版时可以继续递增版本号。

### 直接改文件

```js
hero: {
  title1: "把想法",
  title2: "做成工具",
  roles: ["AI 应用", "全栈开发", "自动化"],
  ...
}
```

改完刷新即可。`app.js` 只负责渲染，不写死任何项目文字。

## 文件结构

```text
index.html              页面骨架、主题预加载、脚本入口
preview.cmd             本地预览
README.md
CONTENT_SOURCES.md      内容与配图来源、事实边界
assets/
  favicon.svg
  css/style.css         设计系统、布局、动效、编辑器样式
  js/content.js         全部公开内容
  js/app.js             渲染、交互、弹窗、灯箱、主题
  js/editor.js          可视化内容编辑器
  images/work/          8 个项目图 / 头像 / SVG 插图
```

## 部署

把整个目录放到任意静态托管的根目录，保留 `assets/` 相对路径即可。GitHub Pages 选分支根目录，不需要构建命令。

- 站点没有绑定域名，也没有写死 canonical；有正式域名后再补。
- 若托管父目录，访问路径需要带 `/personal-site/`。
- 所有图片都是本地文件，不依赖外链图床。

## 交互与可访问性

- 明暗主题跟随系统，并记住手动选择（`portfolio-theme`）。
- 弹窗、灯箱、编辑器支持 `Escape` 关闭。
- 灯箱支持 `←` / `→` 切换，点击遮罩关闭。
- 移动端导航为抽屉式，打开时锁定页面滚动。
- 尊重 `prefers-reduced-motion`，关闭滚动与过渡动效。
- 禁用 JavaScript 时仍保留 GitHub 链接和基本说明。

## 检查

内容中的导航链接仅允许网页、邮件、电话和相对地址；可执行协议和控制字符会渲染成安全的空锚点。导入内容、草稿和编辑器修改统一经过此检查。

安装 Node.js 后可运行离线回归，不需要安装前端依赖：

```powershell
node --test tests/content-links.test.cjs
```

## 事实边界

- 项目描述只写仓库里能验证的能力与做法，不编造奖项、用户量、准确率或上线规模。
- 「12+ 技术栈」按实际用过的工具计数；「1 次独立构建」指三个项目均由本人独立完成。
- 页面中的界面截图用于展示交互与结构，不宣称真实业务数据。
- 头像取自 GitHub 公开头像；换照片时替换 `assets/images/work/avatar.png`，再在编辑器里更新 `hero.avatar`。

更细的来源说明见 [CONTENT_SOURCES.md](CONTENT_SOURCES.md)。

## 留言与邮件

当前联系入口是 GitHub 主页，`contact.form.enabled` 为 `false`。

如果要开启邮件通知：

1. 在 Formspree 建一个表单，拿到 `https://formspree.io/f/xxxx` 地址。
2. 填到 `contact.form.endpoint`，把 `contact.form.enabled` 改成 `true`。
3. 在 Formspree 后台把收件邮箱设为你的邮箱。

未配置 endpoint 时，表单会退化为 `mailto:` 打开访客的邮件草稿，并在页面上如实提示「需要手动发送」，不会假装发送成功。
