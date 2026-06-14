# 心与胡须管理后台

这是一个独立的 PC 端管理后台，代码只放在 `admin/` 目录内，不和用户 APP 的现有代码混杂。

## 功能

- 管理员密码登录
- 上传宠物图片到 Supabase Storage，并返回 public URL
- 新增宠物信息到 `cats` 表
- 查看所有宠物，包括 `available`、`pending`、`adopted`
- 审批领养申请
- 审批通过后更新 `cats.status = 'adopted'`，并写入 `messages` 通知 APP 用户
- 拒绝申请后写入 `messages` 通知 APP 用户

## 环境变量

复制 `.env.example` 为 `.env.local`，也可以继续使用项目根目录的 `.env.local`。

```bash
SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"
SUPABASE_STORAGE_BUCKET="pet-images"
ADMIN_PASSWORD="change-me-before-use"
ADMIN_COOKIE_SECRET="replace-with-a-long-random-string"
```

`SUPABASE_SERVICE_ROLE_KEY` 只在后台服务端使用，不会暴露给浏览器。

## Supabase Storage

在 Supabase 控制台创建 public bucket：

```text
pet-images
```

后台上传图片后会保存 public URL。用户 APP 的 `<img>` 会直接使用这些 URL。

## 本地运行

```bash
cd admin
npm install
npm run dev
```

默认地址：

```text
http://localhost:4000
```

## 构建

```bash
npm run build
npm run start
```
