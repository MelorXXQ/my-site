# my-site

一个纯静态的个人主页 / 作品集站点，没有构建步骤，没有依赖，下载解压双击 `index.html` 就能看。

## 文件结构

```
my-site/
├── index.html          首页：首屏介绍、精选作品、技能自评
├── works.html          作品页：全部项目 + 分类筛选 + 可展开的细节
├── about.html          关于页：个人介绍、经历时间线、做事方式
├── contact.html        联系页：表单校验、联系方式、常见问题
├── assets/
│   ├── css/style.css   全站样式（配色、布局、响应式都在这里）
│   └── js/main.js      全站交互（筛选、复制、表单校验、滚动动画）
└── README.md
```

## 怎么打开

直接双击 `index.html`。四个页面之间用相对链接跳转，放在任何目录、U 盘或网盘里都能正常工作。

想用本地服务器看（更接近线上环境）：

```bash
# 在 my-site 目录下执行
python -m http.server 8000
# 然后浏览器打开 http://localhost:8000
```

## 怎么改成你自己的

| 想改什么 | 去哪改 |
| --- | --- |
| 名字、标题、首屏文案 | `index.html` 里 `hero` 段 + 各页 `<title>` |
| 导航里显示的名字 | 四个页面里的 `.brand`（`<span class="mark">` 改首字母，后面的文字改全名） |
| 配色 | `assets/css/style.css` 顶部的 `:root` 变量，重点改 `--accent` / `--accent-2` / `--bg` |
| 首屏右侧的装饰字 | `index.html` 里 `<div class="glyph">X</div>` |
| 作品卡片 | `works.html` 里复制一整个 `<article class="card" data-cat="web">…</article>` 再改内容；`data-cat` 决定它出现在哪个筛选分类下 |
| 技能条数值 | `index.html` 里 `<i style="--v:88%">`，把百分比改成你的 |
| 邮箱、GitHub | `contact.html` 里的 `.info` 块，文字和 `data-copy` 属性要一起改 |
| 页脚 | 四个页面底部的 `<footer>` |

作品卡片里 `<details class="more">` 是「项目细节」折叠区，不需要的话整块删掉即可。

## 表单说明

`contact.html` 的表单只做前端校验（必填、邮箱格式、正文至少 10 字），点提交只弹提示，不会真的发送。

要真的收信，最简单的两种做法：

1. 用 Formspree / Getform 这类服务：把 `<form>` 的 `action` 改成对方给的地址，`method="post"`，并删掉 `main.js` 里对提交的拦截。
2. 自己有后端：在 `main.js` 的提交回调里把 `toast(...)` 换成 `fetch('/api/contact', { method: 'POST', body: ... })`。

## 部署

任何静态托管都能直接用，把整个 `my-site` 目录上传即可：

- GitHub Pages：推到仓库，Settings → Pages 选择分支目录
- Netlify / Vercel：拖拽文件夹上传，无需配置
- 自己的服务器：丢进 Nginx 的站点目录

## 兼容性

现代浏览器（Chrome / Edge / Safari / Firefox 近几年版本）都正常。用到了 `IntersectionObserver`、`aspect-ratio`、`backdrop-filter`，老浏览器会退化成无动画但内容完整的版本。