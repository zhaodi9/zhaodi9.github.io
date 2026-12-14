# 个人博客

用 Markdown 写作，Node.js 生成独立 HTML、归档、标签和 RSS，GitHub Pages 托管。图标来自 GitHub Octicons，授权文件随站点一起生成。

## 本地预览

使用 Node.js 24，在项目目录运行以下命令。

```sh
npm ci
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

打开 http://127.0.0.1:4173/ 。修改源文件后重新构建，刷新浏览器。dist 是构建产物，无需提交。删除或改名文章后建议用空的 dist 重新构建，GitHub Actions 每次都会使用干净的目录。

## 换成自己的内容

- 编辑 profile.json 里的昵称、简介、所在地和关于页。github 留空时隐藏链接，填 GitHub 用户名即可展示。替换示例文章时也要更新关于页中的链接。
- 头像位于 assets/portrait.jpg，顶栏和浏览器标签共用 assets/d-mark.svg。首页贪吃蛇由 assets/snake.js 控制，绿色格子是装饰，最高分保存在当前浏览器。
- posts 中每个 Markdown 文件生成一个同名 HTML 页面，使用小写英文、数字和连字符命名，避开 index、archive、about、tags。前三行分别写标题、发布日期和摘要，空一行后写正文。日期按年月日降序排列，所有文件都会发布，包括未来日期和草稿。仅使用可信 Markdown，正文支持 HTML。

```markdown
# 我的第一篇博客
2026-12-06 | 随笔,生活
这里写一句文章摘要。

这里开始写正文。
```

## 发布到 GitHub Pages

1. 新建一个空的公开仓库。个人主页用 `用户名.github.io`，项目站点可用 `superme`。
2. 在仓库的 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。
3. 提交项目源码到 main 分支，包含 .github/workflows/pages.yml。如果当前目录还没有初始化 Git，可替换下面的用户名和仓库名后运行。

```sh
git init -b main
git add .
git commit -m "Build personal blog"
git remote add origin https://github.com/用户名/仓库名.git
git push -u origin main
```

4. 查看 Actions → Publish blog，成功后打开部署网址。后续推送 main 会自动重新发布。RSS 地址为站点网址下的 feed.xml，生产网址取自 profile.json 的 siteUrl。正式启用 dyzhao.com 时，在仓库 Settings → Pages 的 Custom domain 中填写域名，并在域名服务商处配置对应的 DNS 记录。

[GitHub Pages 文档](https://docs.github.com/zh/pages) · [自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
