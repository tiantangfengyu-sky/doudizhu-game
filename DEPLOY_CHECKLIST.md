# ✅ 斗地主游戏部署检查清单

## 📋 部署前准备

### 1. GitHub 账号
- [ ] 已注册 GitHub 账号 (https://github.com)
- [ ] 已安装 Git (https://git-scm.com)

### 2. 部署平台账号 (3 选 1)
- [ ] **Vercel** (推荐) - https://vercel.com
- [ ] **Netlify** - https://netlify.com
- [ ] **Cloudflare Pages** - https://pages.cloudflare.com

### 3. Supabase 检查
- [ ] Supabase 项目正常运行
- [ ] 数据库连接正常
- [ ] API 密钥有效

---

## 🚀 Vercel 部署步骤（推荐）

### 第 1 步：初始化 Git 仓库
```bash
cd C:\Users\h\Documents\trae_projects\miaoda\app-9w05fp7p6n7l
git init
git add .
git commit -m "Initial commit"
```
- [ ] 完成

### 第 2 步：创建 GitHub 仓库
1. 访问 https://github.com/new
2. 仓库名：`doudizhu-game`
3. 公开/私有均可
4. 不要初始化（不要勾选 README/.gitignore）
- [ ] 完成

### 第 3 步：推送到 GitHub
```bash
# 替换 yourname 为你的 GitHub 用户名
git remote add origin https://github.com/yourname/doudizhu-game.git
git branch -M main
git push -u origin main
```
- [ ] 完成

### 第 4 步：Vercel 部署
1. 访问 https://vercel.com
2. 使用 GitHub 登录
3. 点击 "Add New Project"
4. 选择 `doudizhu-game` 仓库
5. 配置会自动识别（无需修改）
6. 点击 "Deploy"
- [ ] 完成

### 第 5 步：验证部署
- [ ] 等待部署完成（2-5 分钟）
- [ ] 点击预览链接
- [ ] 测试创建房间
- [ ] 测试加入房间
- [ ] 测试游戏功能

---

## 🎯 部署后配置

### 环境变量检查
确保以下环境变量已设置：
- [ ] `VITE_SUPABASE_URL`
- [ ] `VITE_SUPABASE_ANON_KEY`
- [ ] `VITE_APP_ID`

### 功能测试
- [ ] 页面加载正常
- [ ] 创建房间成功
- [ ] 加入房间成功
- [ ] 发牌功能正常
- [ ] 出牌功能正常
- [ ] 游戏结束结算正常

---

## 🌐 获取公网访问链接

### Vercel 免费域名
格式：`https://doudizhu-game-xxx.vercel.app`

### 分享链接
- [ ] 复制链接分享给玩家
- [ ] 测试在手机上访问
- [ ] 测试在不同浏览器访问

---

## 📊 监控与维护

### 查看访问数据
- [ ] Vercel Dashboard -> Analytics
- [ ] Supabase Dashboard -> Database

### 更新代码
```bash
# 修改代码后
git add .
git commit -m "修复 bug"
git push
# Vercel 会自动重新部署
```

---

## ⚠️ 常见问题排查

### 部署失败
- [ ] 检查 build 命令：`npm run build`
- [ ] 检查 Node.js 版本：18+
- [ ] 查看 Vercel 部署日志

### 无法连接数据库
- [ ] 检查环境变量是否正确
- [ ] 检查 Supabase 项目状态
- [ ] 测试 Supabase URL 是否可访问

### 页面空白
- [ ] 打开浏览器控制台查看错误
- [ ] 检查路由配置
- [ ] 检查静态资源路径

---

## 🎉 部署成功！

恭喜！你的斗地主游戏已经可以在公网上访问了！

### 下一步
- [ ] 分享链接给朋友
- [ ] 收集玩家反馈
- [ ] 持续优化游戏
- [ ] 考虑自定义域名（可选）

---

## 📞 需要帮助？

- Vercel 文档：https://vercel.com/docs
- 部署指南：查看 DEPLOY_GUIDE.md
- Supabase 文档：https://supabase.com/docs
