# PsyLyn website

PsyLyn 独立官网。暖白与紫色视觉，中英日切换，响应式布局，无框架、无运行时第三方依赖、无登录接口或追踪脚本。

## 本地

需要 Node.js 22 和 Python 3。

```sh
npm test
npm run build
npm run dev
```

访问 http://localhost:4173 。构建产物位于 `dist/`，可部署到任意静态网站服务。

## GitHub Pages

在仓库 Settings → Pages → Build and deployment 选择 **GitHub Actions**。推送 main 会执行 `.github/workflows/pages.yml`；也可在 Actions 手动运行 Deploy website。第一次若未开启 Pages，开启后重新运行工作流。

域名由所有者配置：在 Pages 的 Custom domain 填写 `psylyn.com`，按 GitHub 页面提示在注册商配置 DNS，再启用 HTTPS。建议先在 GitHub 账号设置验证域名所有权。当前不提交 CNAME，避免提前绑定尚未准备好的域名。SEO 的 canonical、sitemap 和分享图片地址已按最终域名 `https://psylyn.com` 配置；预览域名的分享图片要等正式域名启用后才能访问。

也可用 Vercel / Netlify / Cloudflare Pages：构建命令 `npm run build`，输出目录 `dist`，无需环境变量。

## 内容与边界

- 默认显示“邀请制内测”，不提供失效的应用登录链接、虚构下载入口、等待名单或未验证的联系邮箱。公网应用入口确认后再添加真实链接。
- 中英文及日文文案在 `index.html` / `main.js`；品牌为 PsyLyn，域名小写。
- 数据透明度说明不等于正式隐私政策。上线收集表单数据、加入分析或开放注册前，应补充与实际运营主体、处理范围一致的隐私政策。
- 视觉素材来自同所有者的 personal-assistant 项目。字体及许可位于 assets/*-OFL.txt。未引入语音模型、用户数据或服务器配置。
- 尚未实现的提醒、定期监测、新闻推送以及端到端加密没有作为现有能力宣传。

## 粒子视觉

首页人像内有轻量 Canvas 星尘与稀疏连线，鼠标靠近时轻微散开。小尺寸使用 24 个粒子，桌面 44 个；画布按 CSS 像素绘制，最高约 25fps。离屏及后台暂停，系统减少动态效果时仅显示静态星点；装饰画布不拦截触摸或点击。

狐狸区域增加 WebGL 网格摆动：保护中央身体、轻微移动尾巴区域（静态画面的二维变形，并非骨骼动画）。人像和狐狸均有粒子，手机24个、桌面44个。WebGL不可用、上下文丢失或减少动态效果时恢复静态图片。离屏暂停。

性能优化：发光精灵预绘制、每粒子最多检查6条连线、狐狸网格降为24×16；滚动过程中暂停动画，停下180ms后恢复。去除动画上方的实时背景模糊。
