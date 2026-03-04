# 🚀 斗地主游戏公网部署指南（完全免费）

## 📋 目录
1. [Vercel 部署（推荐）](#方案一-vercel-部署最简单推荐)
2. [Netlify 部署](#方案二-netlify-部署)
3. [Cloudflare Pages 部署](#方案三-cloudflare-pages-部署)
4. [Supabase 配置](#supabase-配置)
5. [自定义域名（可选）](#自定义域名可选)

---

## 方案一：Vercel 部署（最简单，推荐）

### ✅ 优势
- ⚡ 自动 CI/CD，推送代码即部署
- 🌍 全球 CDN，访问速度快
- 🔒 免费 SSL 证书
- 📊 免费分析功能
- 🎯 无需配置服务器

### 📝 步骤

#### 1️⃣ 创建 GitHub 仓库

```bash
# 初始化 git 仓库
cd C:\Users\h\Documents\trae_projects\miaoda\app-9w05fp7p6n7l
git init

# 添加文件
git add .
git commit -m "Initial commit - 斗地主游戏"

# 在 GitHub 创建新仓库后，关联远程仓库
# 假设你的 GitHub 用户名是 yourname
git remote add origin https://github.com/yourname/doudizhu-game.git
git push -u origin main
```

#### 2️⃣ 在 Vercel 部署

1. **访问 Vercel**: https://vercel.com
2. **注册/登录**: 使用 GitHub 账号登录
3. **导入项目**: 
   - 点击 "Add New Project"
   - 选择 "Import Git Repository"
   - 选择你的 `doudizhu-game` 仓库

4. **配置项目**:
   ```
   Framework Preset: Vite
   Root Directory: ./
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

5. **添加环境变量** (重要！):
   点击 "Environment Variables"，添加以下变量：
   ```
   VITE_SUPABASE_URL = https://backend.appmiaoda.com/projects/supabase285238056003350528
   VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoyMDg3NDMzMjUyLCJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIiwic3ViIjoiYW5vbiJ9.3AO3Wkd10CoyyHqGeAk8wkuQff076qvFTWjVhLCESPI
   VITE_APP_ID = app-9w05fp7p6n7l
   ```

6. **点击 "Deploy"**
   - 等待 2-5 分钟
   - 部署成功后会获得一个免费域名：`https://doudizhu-game-xxx.vercel.app`

#### 3️⃣ 自动部署

之后每次推送到 GitHub：
```bash
git add .
git commit -m "修复 bug"
git push
```

Vercel 会自动重新部署，无需手动操作！

---

## 方案二：Netlify 部署

### ✅ 优势
- 🎨 表单功能
- 🔐 身份验证
- 📧 邮件功能

### 📝 步骤

#### 1️⃣ 使用 Netlify CLI

```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录 Netlify
netlify login

# 初始化项目
netlify init

# 配置
? What would you like to do? Create & configure a new site
? Team: Your Team
? Site name: doudizhu-game (可自定义)

# 设置构建命令
netlify build

# 部署
netlify deploy --prod
```

#### 2️⃣ 创建 netlify.toml

在项目根目录创建 `netlify.toml`：

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

#### 3️⃣ 设置环境变量

```bash
netlify env:set VITE_SUPABASE_URL https://backend.appmiaoda.com/projects/supabase285238056003350528
netlify env:set VITE_SUPABASE_ANON_KEY eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoyMDg3NDMzMjUyLCJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIiwic3ViIjoiYW5vbiJ9.3AO3Wkd10CoyyHqGeAk8wkuQff076qvFTWjVhLCESPI
netlify env:set VITE_APP_ID app-9w05fp7p6n7l
```

---

## 方案三：Cloudflare Pages 部署

### ✅ 优势
- 🚀 全球最快 CDN
- 💯 完全免费，无带宽限制
- 🔒 免费 SSL
- 🛡️ DDoS 防护

### 📝 步骤

#### 1️⃣ 通过 Cloudflare Dashboard

1. 访问 https://pages.cloudflare.com
2. 点击 "Create a project"
3. 连接 GitHub 账号
4. 选择你的仓库
5. 配置：
   ```
   Production branch: main
   Build command: npm run build
   Build output directory: dist
   ```
6. 添加环境变量（同上）
7. 点击 "Save and Deploy"

#### 2️⃣ 使用 Wrangler CLI

```bash
# 安装 Wrangler
npm install -g wrangler

# 登录
wrangler login

# 部署
wrangler pages deploy dist --project-name=doudizhu-game
```

---

## 🔧 Supabase 配置

### 检查数据库连接

1. **访问 Supabase Dashboard**: https://supabase.com/dashboard
2. **检查项目**: 确认项目状态为 Active
3. **检查表结构**: 确保以下表存在：
   - `rooms` - 游戏房间
   - `room_players` - 玩家信息
   - `players` - 玩家账户

### 更新 API 密钥（如需要）

如果当前密钥失效，需要：
1. 在 Supabase Dashboard 获取新的 anon key
2. 更新部署平台的环境变量
3. 重新部署

---

## 🌐 自定义域名（可选）

### Vercel 自定义域名

1. 在 Vercel Dashboard 选择项目
2. 点击 "Domains"
3. 添加你的域名
4. 按照提示配置 DNS：
   ```
   类型：CNAME
   名称：www
   值：cname.vercel-dns.com
   ```

### 免费域名选择

1. **Freenom**: 提供 .tk, .ml, .ga 等免费域名
2. **Eu.org**: 免费二级域名
3. **GitHub Pages**: 使用 `username.github.io`

---

## 📊 访问人数监控

### Vercel Analytics

```bash
# Vercel 自带分析功能
Dashboard -> Analytics -> Enable
```

### Supabase 实时数据

```sql
-- 查询在线玩家数
SELECT COUNT(*) FROM room_players 
WHERE status = 'playing';
```

---

## ⚠️ 常见问题

### Q1: 部署后无法连接数据库？
**A**: 检查环境变量是否正确，确保：
- `VITE_SUPABASE_URL` 完整
- `VITE_SUPABASE_ANON_KEY` 正确
- Supabase 项目未欠费

### Q2: 玩家反馈加载慢？
**A**: 
- 使用 CDN（Vercel/Cloudflare 已内置）
- 开启 Gzip 压缩
- 优化图片资源

### Q3: 如何支持更多玩家？
**A**: Supabase 免费版限制：
- 500MB 数据库
- 50,000 月活用户
- 如超出需升级或优化数据库

---

## 🎯 推荐方案

**新手推荐**: Vercel
- 最简单，3 分钟部署完成
- 自动 HTTPS
- 自动 CI/CD

**追求速度**: Cloudflare Pages
- 全球最快 CDN
- 无带宽限制

**功能需求**: Netlify
- 表单、认证等高级功能

---

## 📞 获取帮助

- Vercel 文档：https://vercel.com/docs
- Netlify 文档：https://docs.netlify.com
- Cloudflare 文档：https://developers.cloudflare.com/pages/
- Supabase 文档：https://supabase.com/docs

---

**祝你部署成功！🎉**

如有问题，欢迎查阅以上文档或搜索相关社区。
