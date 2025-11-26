# GitHub Pages 部署指南

## 📋 部署前检查清单

- ✅ 代码已清理,无调试日志
- ✅ 所有功能已测试通过
- ✅ 题库数据完整(586题)
- ✅ 响应式设计已验证
- ✅ README.md 已创建
- ✅ .gitignore 已配置

## 🚀 部署步骤

### 步骤 1: 创建 GitHub 仓库

1. 访问 https://github.com/new
2. 创建新仓库:
   - 仓库名: `pressure-vessel-exam` (或其他名称)
   - 描述: `快开式压力容器理论考试题库系统`
   - 公开或私有: Public (如果要用 GitHub Pages 必须是 Public)
   - 不要初始化 README (我们已经有了)

### 步骤 2: 推送代码到 GitHub

在项目根目录执行:

```bash
# 初始化 Git 仓库(如果还没有)
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: 完整的题库系统"

# 关联远程仓库(替换为你的仓库地址)
git remote add origin https://github.com/你的用户名/pressure-vessel-exam.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### 步骤 3: 配置 GitHub Pages

进入仓库的 Settings > Pages:
- **Source**: Deploy from a branch
- **Branch**: main
- **Folder**: / (root)
- 点击 **Save**

等待 1-3 分钟,GitHub Pages 将自动部署。

### 步骤 4: 访问网站

部署完成后(通常需要1-3分钟),你的网站将在以下地址可用:

```
https://你的用户名.github.io/仓库名/
```

## 📝 更新 README 中的链接

部署成功后,记得更新 README.md 中的演示链接:

```bash
# 编辑 README.md,替换演示链接为你的实际地址
# 例如: https://你的用户名.github.io/仓库名/

# 提交更新
git add README.md
git commit -m "Update demo link in README"
git push
```

## 🔧 常见问题

### 1. 页面显示 404

- 检查 GitHub Pages 是否已启用
- 确认分支和文件夹设置正确
- 等待几分钟让 GitHub 构建完成

### 2. 样式/JS 文件加载失败

- 检查文件路径是否使用相对路径
- 确认所有资源文件都已提交到仓库

### 3. 题库数据加载失败

- 确认 `data/questions.json` 文件存在
- 检查浏览器控制台的错误信息
- 确认 JSON 格式正确

## 🔄 后续更新流程

当需要更新网站内容时:

```bash
# 1. 修改代码
# 2. 本地测试
python3 -m http.server 8000

# 3. 提交并推送更改
git add .
git commit -m "描述你的更改"
git push

# GitHub Pages 将自动重新部署(1-3分钟)
```

## 📊 自定义域名 (可选)

如果你有自己的域名:

1. 在仓库根目录创建 `CNAME` 文件:
   ```bash
   echo "exam.yourdomain.com" > CNAME
   git add CNAME
   git commit -m "Add custom domain"
   git push
   ```

2. 在域名提供商处添加 DNS 记录:
   - 类型: CNAME
   - 名称: exam (或 www)
   - 值: 你的用户名.github.io

## ✅ 部署检查清单

部署后请检查:

- [ ] 首页正常显示
- [ ] 可以开始考试
- [ ] 设置功能正常
- [ ] 答题功能正常
- [ ] 手势滑动有效(移动端)
- [ ] 交卷和成绩显示正常
- [ ] 错题分析功能正常
- [ ] LocalStorage 保存功能正常
- [ ] 响应式布局在不同设备上正常

## 🎉 完成!

现在你的题库系统已经成功部署到 GitHub Pages,全世界都可以访问了!

分享链接给需要的人:
```
https://你的用户名.github.io/仓库名/
```
