# Heart & Whiskers

一个前后端一体的流浪猫领养 APP。前端使用 Vite + React，后端使用 Express，数据存储在在线 Supabase Postgres 中。

## 功能

- 猫咪首页推荐和发现页筛选
- 猫咪详情、收藏、联系救助人
- 三步领养申请表单
- 消息中心
- 个人中心统计

## Supabase 设置

1. 创建 Supabase 在线项目。
2. 打开 Supabase SQL Editor。
3. 运行 [supabase/schema.sql](./supabase/schema.sql)。
4. 在项目根目录创建 `.env.local`，参考 [.env.example](./.env.example) 填入：

```bash
SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="YOUR_SUPABASE_SERVICE_ROLE_KEY"
SUPABASE_DEFAULT_PROFILE_ID="00000000-0000-0000-0000-000000000001"
```

`SUPABASE_SERVICE_ROLE_KEY` 只在 Express 后端使用，不要放进任何 `VITE_*` 变量。

## 本地运行

```bash
npm install
npm run dev
```

开发服务默认运行在 `http://localhost:3000`。Express 负责 `/api/*`，Vite 作为中间件负责前端页面。

## 构建和启动

```bash
npm run build
npm run start
```

构建后前端产物在 `dist/client`，后端入口在 `dist/server/index.js`。

## API

- `GET /api/health`
- `GET /api/home`
- `GET /api/cats`
- `GET /api/cats/:slug`
- `POST /api/cats/:slug/favorite`
- `POST /api/cats/:slug/contact`
- `GET /api/profile`
- `GET /api/messages`
- `POST /api/adoptions`
