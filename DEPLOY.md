# 嵩研出海 · Cloudflare Pages 发布说明

1. 将 public、functions、backend 和 DEPLOY.md 一起上传至 GitHub 仓库根目录，保留目录结构。建议专用私有仓库。确认 public/index.html、public/assets/hero-scrub.mp4、functions/api/leads.js 和 backend/api.mjs 都在。不要上传 ZIP、本机数据库、密钥或 .private。
2. 在 Cloudflare 的 Workers & Pages 创建 Pages 项目，连接 GitHub 仓库。生产分支选择本次提交的分支，通常是 main。框架选 None，根目录默认，构建命令留空，输出目录 public。不要将仓库根目录设为输出。首次部署后用 pages.dev 地址检查首页、视频和 /contact。
3. 启用询盘前，创建一个独立的 D1 数据库，在 D1 控制台运行 backend/schema.sql 中的两条语句。Pages 项目 Settings → Bindings 添加 D1 绑定，名称 DB，选该库。在生产环境 Variables and Secrets 添加加密 Secret，名称 ADMIN_TOKEN，使用密码管理器生成至少 32 位随机字符并妥善保存。勿把口令写入仓库。预览分支不要使用生产凭据或生产数据库。保存后重新部署生产分支。
4. 访问 /api/leads，返回 {"ready":true} 代表配置和表已就绪。否则检查生产分支、绑定名、密钥长度、SQL 和重新部署状态。未配置时可通过需求单预览使用邮件或微信。访问 /manage 后输入口令查看询盘。请用模拟资料提交一条，检查编号、后台跟进和删除。邮件自动通知默认关闭，需定期查看后台。切勿将邮箱密码作为管理口令。
5. 正式开放前核对隐私政策、数据保留期及联系人，保护 /manage 和 /api/manage，给 POST /api/leads 添加限频，并确认备用域名同样受保护。Pages → Custom domains 添加 www.songaokeji.cv，按提示检查 DNS、证书和域名归属，勿覆盖其他业务记录。检查 /sitemap.xml、/robots.txt、手机视频和咨询链路。上传代码本身不会改变域名。
6. 后续改动提交至生产分支会触发构建。此包使用无 .html 后缀的网址。源码工程仍用原本地预览服务，更新后重新运行 node work/package-pages.cjs 生成上传目录，删除旧页面时也要在仓库同步删除。GitHub Pages 无法直接运行此包的 Pages Functions。

[Pages Git 集成](https://developers.cloudflare.com/pages/get-started/git-integration/) · [D1 绑定](https://developers.cloudflare.com/pages/functions/bindings/) · [自定义域名](https://developers.cloudflare.com/pages/configuration/custom-domains/)
