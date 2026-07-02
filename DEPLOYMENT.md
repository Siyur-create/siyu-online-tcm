# Siyu 的线上中医：小范围测试版部署说明

这个版本适合部署成一个公开网页链接，发给少量朋友手机体验。它不需要账号系统、数据库、后台管理，也不收集用户数据。

## 需要注册哪些账号

推荐：

- GitHub：保存代码。
- Vercel：部署网页。

都可以免费开始使用。小范围朋友测试通常免费额度足够。

## 本地确认

```bash
pnpm install
pnpm typecheck
pnpm build
node scripts/run-rule-scenarios.mjs
```

## 推到 GitHub

如果项目还不是 Git 仓库：

```bash
git init
git add .
git commit -m "Prepare mobile friend test build"
```

在 GitHub 新建一个空仓库后：

```bash
git remote add origin <你的 GitHub 仓库地址>
git branch -M main
git push -u origin main
```

## 在 Vercel 导入项目

1. 打开 https://vercel.com
2. 用 GitHub 登录。
3. 点击 Add New Project。
4. 选择这个 GitHub 仓库。
5. Framework Preset 选择 Next.js。
6. Build Command 填：

```bash
pnpm build
```

7. Install Command 一般保持：

```bash
pnpm install
```

8. Output Directory 不需要手动配置，Next.js 默认即可。
9. 点击 Deploy。

部署成功后，Vercel 会给你一个 `https://xxxx.vercel.app` 网址。把这个网址发给朋友即可。

## 后续更新线上版本

你修改代码后：

```bash
git add .
git commit -m "Update friend test build"
git push
```

Vercel 会自动重新部署。几分钟后线上网址会变成新版本。

## 如何关闭或删除测试版

在 Vercel 项目设置里可以：

- Pause / Disable 项目；
- 删除项目；
- 删除某次部署；
- 断开 GitHub 仓库关联。

如果不想继续让朋友访问，最简单是删除 Vercel 项目。

## 数据与隐私

这个测试版使用浏览器 localStorage。

- 舌头照片只保存在用户自己的浏览器。
- 问卷答案、经期、睡眠、用药、身体状态只保存在用户自己的浏览器。
- 没有数据库。
- 没有账号登录。
- 没有后台管理。
- 没有主动上传用户填写内容。

部署到 Vercel 后，Vercel 只负责提供网页文件访问。用户填写内容不会被应用代码发送到服务器。

## Netlify 备选方案

也可以用 Netlify：

- 连接 GitHub 仓库；
- Build command: `pnpm build`
- Next.js 项目通常需要 Netlify 自动识别或安装 Next 插件；
- 如果遇到兼容问题，优先用 Vercel。
