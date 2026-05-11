# NewOneship 项目说明书

> 日期：2026-05-10
> 状态：设计已完成
> 基础项目：Oneship — 跨境电商代发货服务商官网

---

## 一、项目概述

### 1.1 背景

Oneship 是一个跨境电商代发货（Dropshipping）服务商。现有官网（`oneship-website`）是一个纯静态展示站，包含首页、关于我们、联系我们三个页面，支持中英双语。

本次升级在不破坏现有网站的前提下，新增三大功能模块：**运费计算器**（公开）、**用户注册/登录**（认证）、**Excel 上传管理运费**（后台管理）。

### 1.2 新增功能

| 模块 | 面向用户 | 说明 |
|------|---------|------|
| 运费计算器 | 客户（公开） | 输入出发国、目的国、重量，查询各运输渠道预估运费 |
| 注册/登录 | 管理员 | JWT + OAuth2 认证，保护后台管理 API |
| Excel 上传管理 | 管理员 | 上传 Excel 表格批量更新运费规则，支持历史记录和模板下载 |

### 1.3 核心约束

- 现有官网（`oneship-website`）保持静态导出，改动最小化
- 管理后台为独立前端项目（`oneship-admin`），与官网分离部署
- 后端统一用 FastAPI，所有 API 通过后端暴露
- 用 Docker Compose 统一编排所有服务

---

## 二、技术架构

### 2.1 整体架构（方案 C：完全分离）

```
互联网用户（客户）
      │
      ▼
┌──────────────────────────┐
│  oneship-website (Nginx)  │  ← 静态文件，改动极小
│  :3000                    │
│  新增：/zh/shipping 计算器 │
└──────────┬───────────────┘
           │ AJAX (公开 API)
           ▼
┌──────────────────────────┐
│  backend (FastAPI)        │  ← 新建
│  :8000                    │
│  /api/v1/shipping/*       │  ← 公开：运费计算、渠道查询
│  /api/v1/auth/*           │  ← 认证：注册/登录/登出
│  /api/v1/admin/*          │  ← 管理：Excel上传、运费管理
└──────┬────────┬───────────┘
       │        │
       ▼        ▼
┌──────────┐ ┌──────┐
│PostgreSQL│ │Redis │
└──────────┘ └──────┘

管理员（内部员工）
      │
      ▼
┌──────────────────────────┐
│  oneship-admin (Nginx)    │  ← 新建，独立 SPA
│  :3001                    │
│  登录 → 仪表盘 → 运费管理  │
│       → Excel 上传        │
└──────────────────────────┘
```

### 2.2 技术栈

| 层 | 技术 | 说明 |
|---|------|------|
| 官网前端 | Next.js 14 + React 18 + TypeScript + Tailwind CSS v4 | 已有，静态导出，微改 |
| 管理后台 | React 18 + TypeScript + Vite + Tailwind CSS v4 | 新建，SPA |
| 后端 | Python 3.12 + FastAPI | 新建，REST API |
| ORM | SQLAlchemy 2.0 (async) | |
| 数据库 | PostgreSQL 16 | |
| 缓存/会话 | Redis 7 | JWT黑名单、限流、运费缓存 |
| 认证 | JWT + OAuth2 (Password Flow) | |
| 迁移 | Alembic | |
| Excel | openpyxl | 解析 .xlsx |
| 部署 | Docker Compose | 一键编排 5 个服务 |

### 2.3 端口规划

| 服务 | 端口 | 用途 |
|------|------|------|
| oneship-website (Nginx) | 3000 | 官网 |
| oneship-admin (Nginx) | 3001 | 管理后台 |
| FastAPI | 8000 | REST API + Swagger `/docs` |
| PostgreSQL | 5432 | 数据库 |
| Redis | 6379 | 缓存 + JWT 黑名单 |

---

## 三、数据库设计

### 3.1 ER 图（文字版）

```
┌───────────────┐       ┌─────────────────────┐
│    users      │       │   rate_cards        │
├───────────────┤       ├─────────────────────┤
│ id (PK)       │──┐    │ id (PK)             │
│ email         │  │    │ channel_id (FK)     │
│ password_hash │  │    │ origin_country      │
│ full_name     │  │    │ dest_country        │
│ role          │  │    │ dest_zone           │
│ is_active     │  │    │ weight_min          │
│ created_at    │  │    │ weight_max          │
│ updated_at    │  │    │ base_price          │
└───────────────┘  │    │ price_per_kg        │
       │           │    │ currency            │
       │           │    │ effective_date      │
       ▼           │    │ expire_date         │
┌───────────────┐  │    │ created_by (FK) ────┘
│excel_uploads  │  │    └─────────────────────┘
├───────────────┤  │
│ id (PK)       │  │    ┌─────────────────────┐
│ filename      │  │    │ shipping_channels   │
│ uploaded_by───┘  │    ├─────────────────────┤
│ status        │       │ id (PK)             │
│ total_rows    │       │ name                │
│ success_rows  │       │ code (UNIQUE)       │
│ error_details │       │ type                │
│ created_at    │       │ description         │
└───────────────┘       │ is_active           │
                        └─────────────────────┘
```

### 3.2 表结构

**① users — 用户表**

| 列 | 类型 | 说明 |
|---|---|---|
| `id` | UUID (PK) | 主键 |
| `email` | VARCHAR(255) UNIQUE | 登录邮箱 |
| `password_hash` | VARCHAR(255) | bcrypt 哈希 |
| `full_name` | VARCHAR(100) | 姓名 |
| `role` | VARCHAR(20) | `admin` / `staff` |
| `is_active` | BOOLEAN | 默认 true |
| `created_at` | TIMESTAMP | 注册时间 |
| `updated_at` | TIMESTAMP | 更新时间 |

**② shipping_channels — 运输渠道**

| 列 | 类型 | 说明 |
|---|---|---|
| `id` | UUID (PK) | 主键 |
| `name` | VARCHAR(100) | 如 "DHL Express" |
| `code` | VARCHAR(50) UNIQUE | 如 `dhl_express` |
| `type` | VARCHAR(20) | `express` / `air` / `sea` / `rail` |
| `description` | TEXT | 渠道说明 |
| `is_active` | BOOLEAN | 是否启用 |
| `created_at` | TIMESTAMP | |

**③ rate_cards — 运费规则（核心表）**

| 列 | 类型 | 说明 |
|---|---|---|
| `id` | UUID (PK) | 主键 |
| `channel_id` | UUID (FK) | 关联渠道 |
| `origin_country` | VARCHAR(50) | 出发国，如 `CN` |
| `dest_country` | VARCHAR(50) | 目的国，如 `US` |
| `dest_zone` | VARCHAR(50) | 目的地区域（可选，如 `US_WEST`） |
| `weight_min` | DECIMAL(10,3) | 重量下限 (kg) |
| `weight_max` | DECIMAL(10,3) | 重量上限 (kg)，NULL=无上限 |
| `base_price` | DECIMAL(10,2) | 首重/起步价 (CNY) |
| `price_per_kg` | DECIMAL(10,2) | 续重单价 (CNY/kg) |
| `currency` | VARCHAR(3) | 货币，默认 `CNY` |
| `effective_date` | DATE | 生效日期 |
| `expire_date` | DATE | 失效日期（NULL=永久） |
| `created_by` | UUID (FK) | 上传人 |
| `created_at` | TIMESTAMP | |

**④ excel_uploads — Excel 上传记录**

| 列 | 类型 | 说明 |
|---|---|---|
| `id` | UUID (PK) | 主键 |
| `filename` | VARCHAR(255) | 原始文件名 |
| `uploaded_by` | UUID (FK) | 上传人 |
| `status` | VARCHAR(20) | `processing` / `success` / `failed` |
| `total_rows` | INTEGER | 总行数 |
| `success_rows` | INTEGER | 成功导入行数 |
| `error_details` | JSONB | 错误详情 `[{row, message}]` |
| `created_at` | TIMESTAMP | |

### 3.3 Redis 用途

| 场景 | Key 格式 | TTL |
|------|---------|-----|
| 运费计算缓存 | `rate:calc:{origin}:{dest}:{weight}` | 5 min |
| JWT 黑名单 | `jwt:blacklist:{jti}` | token 剩余有效期 |
| 登录失败限流 | `login:fail:{ip}` | 1 min |
| 注册限流 | `register:limit:{ip}` | 1 hour |

---

## 四、API 设计

### 4.1 公开 API（无需认证）

#### `POST /api/v1/shipping/calculate` — 运费计算

请求：
```json
{
  "origin_country": "CN",
  "dest_country": "US",
  "weight": 3.5,
  "channel_code": "dhl_express"
}
```

响应：
```json
{
  "query": { "origin_country": "CN", "dest_country": "US", "weight": 3.5 },
  "results": [
    {
      "channel": "DHL Express",
      "channel_code": "dhl_express",
      "type": "express",
      "base_price": 80.00,
      "price_per_kg": 35.00,
      "total_price": 185.00,
      "currency": "CNY",
      "estimated_days": "5-8"
    }
  ]
}
```

> 计算逻辑：匹配 `rate_cards` 表的 `dest_country + weight_min/max` 区间，`total = base_price + weight × price_per_kg`。Redis 缓存 5 分钟。`channel_code` 不传则返回所有渠道报价。

#### `GET /api/v1/shipping/channels` — 渠道列表

```json
{
  "channels": [
    { "code": "dhl_express", "name": "DHL Express", "type": "express" },
    { "code": "fedex_ie", "name": "FedEx IE", "type": "express" },
    { "code": "sea_standard", "name": "Sea Freight", "type": "sea" }
  ]
}
```

#### `GET /api/v1/shipping/countries` — 国家列表

```json
{
  "countries": [
    { "code": "US", "name_zh": "美国", "name_en": "United States" },
    { "code": "GB", "name_zh": "英国", "name_en": "United Kingdom" }
  ]
}
```

### 4.2 认证 API

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/api/v1/auth/register` | 注册 `{email, password, full_name}` → `{user_id}` |
| POST | `/api/v1/auth/login` | 登录 → `{access_token, refresh_token, expires_in}` |
| POST | `/api/v1/auth/refresh` | 刷新 token `{refresh_token}` → `{access_token}` |
| POST | `/api/v1/auth/logout` | 登出（需要 Bearer token） |

认证机制：
- JWT payload: `{ sub: user_id, role, jti, exp }`，access_token 有效期 1h
- refresh_token 有效期 7 天，存在 Redis
- 登出时将 `jti` 加入 Redis 黑名单直到 token 自然过期
- 登录限流：同 IP 5 次/分钟；注册限流：同 IP 3 次/小时

### 4.3 管理 API（需认证 admin，Bearer token）

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/api/v1/admin/rates/upload` | 上传 Excel（multipart），异步解析入库 |
| GET | `/api/v1/admin/rates/template` | 下载 Excel 模板 |
| GET | `/api/v1/admin/rates/uploads` | 上传历史列表（分页） |
| GET | `/api/v1/admin/rates` | 运费规则列表（筛选+分页） |
| PUT | `/api/v1/admin/rates/{id}` | 编辑单条规则 |
| DELETE | `/api/v1/admin/rates/{id}` | 删除单条规则 |
| POST | `/api/v1/admin/rates/expire` | 批量失效（按上传批次） |

**Excel 模板表头**：
```
渠道代码 | 出发国 | 目的国 | 重量下限(kg) | 重量上限(kg) | 首重价(CNY) | 续重单价(CNY/kg) | 生效日期
```

---

## 五、前端设计

### 5.1 官网改动（oneship-website）

**改动原则**：仅在现有网站追加，不删除、不重构。

**新增文件**：

| 文件 | 说明 |
|------|------|
| `src/app/[locale]/shipping/page.tsx` | 运费计算器路由页 |
| `src/components/shipping/ShippingCalculator.tsx` | 运费计算器组件 |
| `src/lib/api.ts` | fetch 封装（调 FastAPI 公开 API） |

**修改文件**：

| 文件 | 改动 |
|------|------|
| `Header.tsx` | navLinks 数组增加 `{ href: '/{locale}/shipping', label: '运费计算' }` |
| `Footer.tsx` | 快速链接增加运费计算 |
| `zh.json` | 新增 `shipping.*` 翻译键（标题、出发国、目的国等） |
| `en.json` | 同上，英文翻译 |

**计算器 UI**（延续 Oneship 深蓝+橙色风格）：

```
┌─────────────────────────────────────────────────────────┐
│  深蓝渐变背景                                             │
│        🚚 国际运费估算                                    │
│     Shipping Rate Calculator                            │
│  ┌────────────────────────────────────────────────────┐ │
│  │        白色卡片 (rounded-2xl shadow-lg)             │ │
│  │  ┌───────┐  ┌───────┐  ┌───────────┐             │ │
│  │  │出发国▼│  │目的国▼│  │重量  [3.5] │ kg ▼       │ │
│  │  └───────┘  └───────┘  └───────────┘             │ │
│  │        [ 🔍 查询运费 ]   橙色大按钮                  │ │
│  │  结果表格：渠道 | 单价/kg | 总价 | 时效               │ │
│  │  ⚠ 参考价格提示 + [📞 获取精准报价 →]                │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 5.2 管理后台（oneship-admin）

**技术栈**：React 18 + TypeScript + Vite + Tailwind CSS v4 + React Router + Axios

**品牌对齐**：深蓝 `#1e3a5f` 顶栏、橙色 `#f97316` 强调、白色卡片 `rounded-2xl shadow-lg`，与 Oneship 官网风格完全统一。

**文件结构**：

```
oneship-admin/
├── index.html
├── src/
│   ├── main.tsx
│   ├── App.tsx                   ← 路由配置
│   ├── globals.css               ← 复用网站主题色
│   ├── api/
│   │   └── client.ts            ← axios 实例 + JWT 拦截器
│   ├── pages/
│   │   ├── LoginPage.tsx         ← 登录
│   │   ├── Dashboard.tsx         ← 仪表盘
│   │   ├── RateListPage.tsx      ← 运费规则管理
│   │   └── UploadPage.tsx        ← Excel 上传
│   ├── components/
│   │   ├── AdminLayout.tsx       ← 侧边栏 + 顶栏布局
│   │   ├── StatCard.tsx          ← 统计卡片
│   │   └── ProtectedRoute.tsx    ← 路由守卫（无 token 跳登录）
│   └── store/
│       └── auth.ts              ← JWT 存储 + 登录状态管理
├── package.json
├── vite.config.ts
└── tsconfig.json
```

**页面说明**：

| 页面 | 路由 | 功能 |
|------|------|------|
| 登录 | `/login` | 邮箱+密码登录，失败限流提示，存储 JWT |
| 仪表盘 | `/dashboard` | 4 个统计卡片（渠道数、规则数、上传次数、覆盖国家）+ 最近上传记录 |
| 运费管理 | `/rates` | 筛选（渠道+目的国）、分页表格、单条编辑/删除、批量失效 |
| Excel 上传 | `/upload` | 拖拽上传区域、下载模板按钮、上传历史（含错误详情展开） |

---

## 六、后端结构

```
backend/
├── app/
│   ├── main.py                  ← 入口，挂载路由 + CORS + 中间件
│   ├── config.py                ← 配置（读取环境变量）
│   ├── database.py              ← SQLAlchemy async engine + session
│   ├── models/
│   │   ├── user.py              ← User ORM
│   │   ├── shipping_channel.py  ← ShippingChannel ORM
│   │   ├── rate_card.py         ← RateCard ORM
│   │   └── excel_upload.py      ← ExcelUpload ORM
│   ├── schemas/
│   │   ├── auth.py              ← 请求/响应 Pydantic 模型
│   │   ├── shipping.py
│   │   └── admin.py
│   ├── api/
│   │   └── v1/
│   │       ├── router.py        ← 聚合所有子路由
│   │       ├── shipping.py      ← 公开端点
│   │       ├── auth.py          ← 认证端点
│   │       └── admin.py         ← 管理端点
│   ├── services/
│   │   ├── shipping_service.py  ← 运费计算核心逻辑
│   │   ├── auth_service.py      ← 注册/登录/JWT 生成
│   │   └── excel_service.py     ← openpyxl 解析 + 批量导入
│   └── utils/
│       ├── security.py          ← JWT 编解码 + 密码 bcrypt
│       └── dependencies.py      ← get_current_user / require_admin
├── alembic/
│   ├── env.py
│   └── versions/                ← 迁移脚本
├── tests/
│   ├── test_shipping.py
│   ├── test_auth.py
│   └── test_admin.py
├── Dockerfile
├── requirements.txt
└── .env
```

---

## 七、Docker 部署

### 7.1 docker-compose.yml

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: oneship
      POSTGRES_USER: oneship
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U oneship"]
      interval: 5s

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file: ./backend/.env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend:/app
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  website:
    image: nginx:alpine
    ports:
      - "3000:80"
    volumes:
      - ./oneship-website/out:/usr/share/nginx/html:ro
      - ./nginx/website.conf:/etc/nginx/conf.d/default.conf:ro

  admin:
    image: nginx:alpine
    ports:
      - "3001:80"
    volumes:
      - ./oneship-admin/dist:/usr/share/nginx/html:ro
      - ./nginx/admin.conf:/etc/nginx/conf.d/default.conf:ro

volumes:
  pgdata:
```

### 7.2 启动步骤

```bash
# 1. 构建前端静态文件
cd oneship-website && npm install && npm run build   # → out/
cd oneship-admin    && npm install && npm run build   # → dist/

# 2. 启动全部服务
docker compose up -d

# 3. 初始化数据库
docker compose exec backend alembic upgrade head

# 4. 创建管理员账号
docker compose exec backend python -c "
from app.services.auth_service import create_admin
import asyncio
asyncio.run(create_admin('admin@oneship.com', 'your_password'))
"

# 5. 验证
curl http://localhost:8000/api/v1/shipping/channels   # 公开 API
curl http://localhost:8000/docs                       # Swagger
open http://localhost:3000/zh/shipping                # 运费计算器
open http://localhost:3001                            # 管理后台
```

---

## 八、项目完整目录

```
oneship/
│
├── oneship-website/              ← 现有官网（微改）
│   ├── src/
│   │   ├── app/[locale]/shipping/page.tsx     ← 🆕
│   │   ├── components/shipping/ShippingCalculator.tsx ← 🆕
│   │   ├── lib/api.ts                         ← 🆕
│   │   ├── messages/zh.json                   ← ✏
│   │   └── messages/en.json                   ← ✏
│   └── ...
│
├── oneship-admin/                ← 🆕 管理后台 SPA
│   └── ...
│
├── backend/                      ← 🆕 FastAPI 后端
│   └── ...
│
├── nginx/                        ← 🆕 Nginx 配置
│   ├── website.conf
│   └── admin.conf
│
├── docker-compose.yml            ← 🆕 编排文件
│
├── oneship-website-design.md     ← 已有（官网设计文档）
├── competitors-analysis-20-companies.md
├── dayonefulfillment-analysis.md
└── NewOneship.md                 ← 本文档
```

---

## 九、开发阶段建议

| 阶段 | 内容 | 产出 |
|------|------|------|
| **Phase 1** | FastAPI 后端骨架 + 数据库模型 + Alembic | 可启动的后端 + Swagger |
| **Phase 2** | 公开 API（运费计算/渠道/国家） | curl 可调用验证 |
| **Phase 3** | 认证 API（注册/登录/JWT） | Postman/Swagger 可测试 |
| **Phase 4** | 管理 API（上传/管理运费） | Excel 上传可跑通 |
| **Phase 5** | 官网改动（运费计算器页） | 网站可查询运费 |
| **Phase 6** | 管理后台（登录/仪表盘/管理页/上传页） | 完整后台可用 |
| **Phase 7** | Docker Compose 编排 + Nginx 配置 | 一键启动 |
| **Phase 8** | 测试 + 安全审计 + 上线 | 生产就绪 |

> 初期管理员可直接用 Swagger (`/docs`) 操作管理 API，管理后台可放在 Phase 6 再做。
