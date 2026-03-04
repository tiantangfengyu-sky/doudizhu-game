# 🚀 斗地主游戏 - 3 分钟快速部署指南

## 📌 必备条件

1. ✅ **GitHub 账号** - https://github.com
2. ✅ **Vercel 账号** - https://vercel.com (用 GitHub 登录)
3. ✅ **Git 已安装** - https://git-scm.com

---

## ⚡ 快速部署（3 分钟）

### 第 1 分钟：推送代码到 GitHub

打开 PowerShell，执行：

```powershell
cd C:\Users\h\Documents\trae_projects\miaoda\app-9w05fp7p6n7l
git init
git add .
git commit -m "部署斗地主游戏"

# 在 GitHub 创建仓库后（名称：doudizhu-game）
git remote add origin https://github.com/你的用户名/doudizhu-game.git
git branch -M main
git push -u origin main
```

### 第 2 分钟：Vercel 部署

1. 访问 https://vercel.com
2. 用 GitHub 登录
3. 点击 **"Add New Project"**
4. 选择 **doudizhu-game** 仓库
5. 点击 **"Deploy"**

### 第 3 分钟：配置环境变量

在 Vercel 项目设置中，添加 3 个环境变量：

```
Settings → Environment Variables → Add

1. VITE_SUPABASE_URL
   = https://backend.appmiaoda.com/projects/supabase285238056003350528

2. VITE_SUPABASE_ANON_KEY
   = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoyMDg3NDMzMjUyLCJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIiwic3ViIjoiYW5vbiJ9.3AO3Wkd10CoyyHqGeAk8wkuQff076qvFTWjVhLCESPI

3. VITE_APP_ID
   = app-9w05fp7p6n7l
```

点击 **Redeploy** 重新部署。

---

## 🎉 完成！

你的游戏现在可以通过以下地址访问：

```
https://doudizhu-game-xxx.vercel.app
```

---

## 📱 分享给玩家

- ✅ 复制链接分享给朋友
- ✅ 在手机/电脑上测试
- ✅ 创建房间开始游戏

---

## 🔄 后续更新

修改代码后，只需：

```bash
git add .
git commit -m "修复 bug"
git push
```

Vercel 会**自动重新部署**！

---

## 📊 查看部署状态

- Vercel Dashboard: https://vercel.com/dashboard
- 查看日志：项目 → Deployments → 点击最新部署

---

## ⚠️ 常见问题

**Q: 部署后页面空白？**
A: 检查环境变量是否正确配置

**Q: 无法连接数据库？**
A: 确认 Supabase URL 和 Key 正确

**Q: 如何自定义域名？**
A: Vercel → Settings → Domains → 添加域名

---

## 📞 需要帮助？

- 详细指南：查看 `DEPLOY_GUIDE.md`
- 检查清单：查看 `DEPLOY_CHECKLIST.md`
- 一键部署：运行 `deploy.ps1`

---

**祝你部署顺利！🎉**
