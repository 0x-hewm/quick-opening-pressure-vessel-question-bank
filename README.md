# 快开式压力容器理论考试题库系统

> 在线演示: [点击访问](https://你的用户名.github.io/仓库名/)

## 📚 项目简介

这是一个纯前端的在线考试系统,专为快开式压力容器理论考试设计。系统包含586道精选题目,支持智能抽题、自动评分、错题分析等功能。

### ✨ 核心特性

- 📊 **586道题库** - 6个章节,282道判断题 + 304道单选题
- 🎲 **智能抽题** - 支持按比例分配或自定义章节题数
- 💾 **断点续答** - LocalStorage自动保存,刷新不丢失
- 📈 **详细分析** - 成绩统计、章节分析、历史记录
- 📱 **响应式设计** - 完美适配手机、平板、桌面端
- ⚡ **纯前端架构** - 无需后端,可离线使用
- 👆 **手势支持** - 移动端滑动切题,桌面端键盘快捷键

## 🚀 快速开始

### 在线使用

直接访问: https://你的用户名.github.io/仓库名/

### 本地运行

#### 方法1: 直接打开
```bash
git clone https://github.com/你的用户名/仓库名.git
cd 仓库名
open index.html  # macOS / 或直接双击文件
```

#### 方法2: 本地服务器(推荐)
```bash
git clone https://github.com/你的用户名/仓库名.git
cd 仓库名
python3 -m http.server 8000
# 访问 http://localhost:8000
```

## 🎯 功能特点

### 1️⃣ 首页
- 题库统计概览(总题数、章节分布)
- 快速开始考试
- 进入详细设置

### 2️⃣ 考试设置
- **基础模式**: 设置总题数(1-586),系统按比例抽题
- **高级模式**: 自定义每章题数
  - 第一章: 161题 (压力容器基础知识)
  - 第二章: 97题 (快开式压力容器)
  - 第三章: 81题 (安全附件及安全保护装置)
  - 第四章: 82题 (压力容器使用)
  - 第五章: 117题 (事故案例)
  - 第六章: 48题 (相关法规知识)

### 3️⃣ 答题界面
- 题目编号、章节、内容清晰展示
- 实时保存答案到本地
- 进度条显示答题进度
- 多种切题方式:
  - 上一题/下一题按钮
  - 移动端左右滑动手势
  - 桌面端左右方向键
- 答题卡快速跳转

### 4️⃣ 答题卡
- 答题状态可视化(已答/未答)
- 点击题号快速跳转
- 确认交卷

### 5️⃣ 成绩分析
- 总分及正确率
- 各章节得分明细
- 答题时长统计
- 错题详细列表(显示正确答案)

### 6️⃣ 错题复习
- 历史所有错题汇总
- 章节分类展示
- 支持清空记录
- 支持导出错题(开发中)

## 🛠️ 技术栈

- **前端框架**: 纯 HTML5 + CSS3 + Vanilla JavaScript
- **数据存储**: LocalStorage API
- **响应式**: CSS Media Queries + Flexbox
- **算法**: Fisher-Yates 洗牌算法(随机抽题)
- **无依赖**: 零外部库,开箱即用

## 📂 项目结构

```
.
├── index.html              # 主页面 - SPA单页应用
├── css/
│   └── style.css          # 全局样式(500+ 行)
├── js/
│   ├── utils.js           # 工具函数库(随机、存储、格式化)
│   ├── question-bank.js   # 题库管理(加载、分析、抽题)
│   ├── exam.js            # 考试逻辑(生成试卷、评分、历史)
│   └── app.js             # 主控制器(路由、事件、渲染)
├── data/
│   └── questions.json     # 题库数据(586题)
├── .nojekyll              # GitHub Pages 配置
├── README.md              # 项目文档
└── DEPLOYMENT.md          # 部署指南
```

## 🌐 浏览器兼容性

| 浏览器 | 最低版本 | 测试状态 |
|--------|----------|----------|
| Chrome | 90+ | ✅ 完全支持 |
| Edge | 90+ | ✅ 完全支持 |
| Safari | 14+ | ✅ 完全支持 |
| Firefox | 88+ | ✅ 完全支持 |
| iOS Safari | 14+ | ✅ 完全支持 |
| Android Chrome | 90+ | ✅ 完全支持 |

## 🔧 开发与部署

### 开发环境
```bash
# 启动开发服务器
python3 -m http.server 8000

# 或使用 Node.js
npx http-server . -p 8000
```

### 更新题库

编辑 `data/questions.json`,格式如下:

```json
{
  "title": "题库标题",
  "total": 586,
  "questions": [
    {
      "id": 1,
      "chapter": "第一章 压力容器的基础知识",
      "question": "压力容器是指盛装气体或液体...",
      "type": "判断题",
      "answer": "A",
      "options": {
        "A": "正确",
        "B": "错误"
      }
    }
  ]
}
```

### 部署到 GitHub Pages

详见 [DEPLOYMENT.md](./DEPLOYMENT.md) 完整部署指南。

快速步骤:
```bash
# 1. 创建仓库并推送代码
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main

# 2. GitHub 仓库设置
Settings > Pages > Source: main 分支 > Folder: / (root)

# 3. 访问
https://你的用户名.github.io/仓库名/
```

## 📊 数据统计

- **题库总量**: 586 题
- **章节分布**:
  - 第一章: 161题 (27.5%)
  - 第二章: 97题 (16.6%)
  - 第三章: 81题 (13.8%)
  - 第四章: 82题 (14.0%)
  - 第五章: 117题 (20.0%)
  - 第六章: 48题 (8.2%)
- **题型分布**:
  - 判断题: 282题 (48.1%)
  - 单选题: 304题 (51.9%)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request!

### 贡献指南
1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 开源协议

本项目采用 MIT 协议开源 - 详见 [LICENSE](LICENSE) 文件

## 👨‍💻 作者

快开式压力容器题库系统开发团队

## 🙏 致谢

- 题库来源: 2025版快开式压力容器理论考试大纲
- 感谢所有参与测试和反馈的用户

## 📮 联系方式

- 问题反馈: [GitHub Issues](https://github.com/你的用户名/仓库名/issues)
- 功能建议: [GitHub Discussions](https://github.com/你的用户名/仓库名/discussions)

---

**祝考试顺利! 🎉**


