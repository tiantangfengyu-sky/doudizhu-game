# 斗地主游戏一键部署脚本（Windows PowerShell）
# 使用方法：右键 -> 使用 PowerShell 运行

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  斗地主游戏一键部署脚本" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# 检查 Git 是否安装
Write-Host "检查 Git 安装..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "✓ Git 已安装：$gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git 未安装！" -ForegroundColor Red
    Write-Host "请先安装 Git: https://git-scm.com/download/win" -ForegroundColor Yellow
    Read-Host "按回车键退出"
    exit
}

Write-Host ""

# 检查 Node.js 是否安装
Write-Host "检查 Node.js 安装..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js 已安装：$nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js 未安装！" -ForegroundColor Red
    Write-Host "请先安装 Node.js: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "按回车键退出"
    exit
}

Write-Host ""

# 询问 GitHub 用户名
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  配置信息" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
$githubUsername = Read-Host "请输入你的 GitHub 用户名"
$repoName = Read-Host "请输入仓库名称（默认：doudizhu-game）"

if ([string]::IsNullOrWhiteSpace($repoName)) {
    $repoName = "doudizhu-game"
}

Write-Host ""
Write-Host "GitHub 用户名：$githubUsername" -ForegroundColor Green
Write-Host "仓库名称：$repoName" -ForegroundColor Green
Write-Host ""

# 确认
$confirm = Read-Host "确认开始部署？(y/n)"
if ($confirm -ne 'y') {
    Write-Host "部署已取消" -ForegroundColor Yellow
    Read-Host "按回车键退出"
    exit
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  步骤 1: 初始化 Git 仓库" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

if (Test-Path ".git") {
    Write-Host "✓ Git 仓库已存在" -ForegroundColor Green
} else {
    git init
    Write-Host "✓ Git 仓库初始化完成" -ForegroundColor Green
}

Write-Host ""
Write-Host "添加文件到 Git..." -ForegroundColor Yellow
git add .
git commit -m "Initial commit - 斗地主游戏部署"
Write-Host "✓ 文件已提交" -ForegroundColor Green

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  步骤 2: 创建 GitHub 仓库" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "请按照以下步骤操作：" -ForegroundColor Yellow
Write-Host "1. 访问：https://github.com/new" -ForegroundColor White
Write-Host "2. 仓库名称输入：$repoName" -ForegroundColor White
Write-Host "3. 选择公开或私有" -ForegroundColor White
Write-Host "4. 不要勾选 'Initialize this repository with a README'" -ForegroundColor White
Write-Host "5. 点击 'Create repository'" -ForegroundColor White
Write-Host ""

$repoCreated = Read-Host "仓库创建完成了吗？(y/n)"
if ($repoCreated -ne 'y') {
    Write-Host "请先创建 GitHub 仓库" -ForegroundColor Yellow
    Read-Host "按回车键退出"
    exit
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  步骤 3: 推送到 GitHub" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

$remoteUrl = "https://github.com/$githubUsername/$repoName.git"
Write-Host "远程仓库地址：$remoteUrl" -ForegroundColor Yellow

try {
    git remote remove origin 2>$null
} catch {}

git remote add origin $remoteUrl
git branch -M main
git push -u origin main

Write-Host ""
Write-Host "✓ 代码已推送到 GitHub" -ForegroundColor Green

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  步骤 4: Vercel 部署" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "请按照以下步骤操作：" -ForegroundColor Yellow
Write-Host "1. 访问：https://vercel.com" -ForegroundColor White
Write-Host "2. 使用 GitHub 账号登录" -ForegroundColor White
Write-Host "3. 点击 'Add New Project'" -ForegroundColor White
Write-Host "4. 选择 '$repoName' 仓库" -ForegroundColor White
Write-Host "5. 点击 'Deploy'" -ForegroundColor White
Write-Host ""
Write-Host "Vercel 会自动识别 Vite 框架并配置" -ForegroundColor Green
Write-Host ""

$vercelDeployed = Read-Host "Vercel 部署完成了吗？(y/n)"
if ($vercelDeployed -ne 'y') {
    Write-Host "请继续完成 Vercel 部署" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  环境变量配置" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "请在 Vercel 项目设置中添加以下环境变量：" -ForegroundColor Yellow
Write-Host ""
Write-Host "VITE_SUPABASE_URL" -ForegroundColor Cyan
Write-Host "= https://backend.appmiaoda.com/projects/supabase285238056003350528" -ForegroundColor White
Write-Host ""
Write-Host "VITE_SUPABASE_ANON_KEY" -ForegroundColor Cyan
Write-Host "= eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoyMDg3NDMzMjUyLCJpc3MiOiJzdXBhYmFzZSIsInJvbGUiOiJhbm9uIiwic3ViIjoiYW5vbiJ9.3AO3Wkd10CoyyHqGeAk8wkuQff076qvFTWjVhLCESPI" -ForegroundColor White
Write-Host ""
Write-Host "VITE_APP_ID" -ForegroundColor Cyan
Write-Host "= app-9w05fp7p6n7l" -ForegroundColor White
Write-Host ""

$envConfigured = Read-Host "环境变量配置完成了吗？(y/n)"
if ($envConfigured -ne 'y') {
    Write-Host "请记得配置环境变量，否则游戏无法连接数据库" -ForegroundColor Red
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  部署完成！" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "你的游戏公网访问地址：" -ForegroundColor Yellow
Write-Host "https://$repoName.vercel.app" -ForegroundColor Green
Write-Host ""
Write-Host "后续更新代码只需：" -ForegroundColor Yellow
Write-Host "git add ." -ForegroundColor White
Write-Host "git commit -m '更新说明'" -ForegroundColor White
Write-Host "git push" -ForegroundColor White
Write-Host ""
Write-Host "Vercel 会自动重新部署！" -ForegroundColor Green
Write-Host ""

Read-Host "按回车键退出"
