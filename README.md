# Gemini Ask Skill

<div align="center">

**跨平台 AI 协作 - Claude Code ↔ Google Gemini**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node](https://img.shields.io/badge/Node-%3E=14.0.0-green.svg)](https://nodejs.org)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blue.svg)](https://code.claude.com)

</div>

## 🎯 简介

`gemini-ask` 是一个 Claude Code 自定义技能，让你能够从命令行直接向 Google Gemini 发送问题并获取回复，实现跨平台 AI 协作。

## ✨ 核心特性

- 🔗 **无缝连接**：通过 CDP 连接到 AdsPower 浏览器中的 Gemini
- 💬 **自然对话**：支持任意复杂度的问题
- 📸 **自动截图**：保存完整回复截图
- 📝 **文本提取**：自动提取 Gemini 的文本回复
- 🚀 **快捷使用**：简单的斜杠命令调用

## 📦 安装

### 1. 前置要求

- **AdsPower 浏览器**：[下载地址](https://adspower.net)
- **Node.js**：>= 14.0.0
- **Claude Code**：已安装并配置

### 2. 安装 Skill

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/gemini-ask-skill.git ~/.claude/skills/gemini-ask

# 安装依赖
cd ~/.claude/skills/gemini-ask
npm install
```

### 3. 配置 AdsPower

在 AdsPower 的启动参数中添加：
```
--remote-debugging-port=9222
```

## 🚀 使用方法

### 方式1：斜杠命令（推荐）

```bash
/gemini-ask "你的问题"
```

### 方式2：自然语言

```
请用 gemini-ask 帮我问一下：什么是量子计算？
```

### 方式3：直接调用

```bash
cd ~/.claude/skills/gemini-ask
npm run ask "你的问题"
```

## 📝 使用示例

### 示例1：技术问题

```bash
/gemini-ask "解释一下 React 和 Vue 的区别"
```

### 示例2：代码审查

```bash
/gemini-ask "请审查这段 Python 代码的性能和安全问题：[粘贴代码]"
```

### 示例3：学习辅助

```bash
/gemini-ask "帮我制定一个为期4周的机器学习学习计划"
```

### 示例4：跨平台协作

```
我想要 Claude 写一段代码，然后让 Gemini 提出改进建议
```

## 🎨 应用场景

### 1. 视觉自愈系统

```
CC 运行脚本
  ↓ (报错)
自动截图
  ↓
发送给 Gemini 分析
  ↓
获取修复建议
  ↓
自动调整代码
```

### 2. 双 AI 代码审查

```
Claude 编写代码
  ↓
Gemini 审查代码
  ↓
Claude 根据建议重构
  ↓
Gemini 二次确认
```

### 3. 数据处理协作

```
Claude: 结构化数据处理
Gemini: 非结构化数据分析（图片、文本）
结果: 完整的自动化数据处理管道
```

## 🔧 配置

### 修改端口

如果 AdsPower 使用其他端口，编辑 `ask-gemini.js`：

```javascript
const CONFIG = {
  targetPort: 9223,  // 改成你的端口
  // ...
};
```

### 修改截图路径

```javascript
const CONFIG = {
  screenshotPath: '/path/to/your/screenshot.png',
  // ...
};
```

## 📂 项目结构

```
gemini-ask-skill/
├── SKILL.md           # Claude Code Skill 定义
├── README.md          # 项目文档
├── package.json       # 依赖配置
├── ask-gemini.js      # 核心脚本
└── .git/              # Git 仓库（初始化后）
```

## 🛠️ 技术细节

### 连接方式

使用 Playwright 的 `connectOverCDP()` 方法：
- 通过 WebSocket 连接到 Chrome DevTools Protocol
- 接管已打开的浏览器实例
- 不需要启动新的浏览器进程

### 页面查找

```javascript
const pages = context.pages();
const geminiPage = pages.find(p => p.url().includes('gemini.google.com'));
```

### 消息发送

1. 定位输入框（支持多种选择器）
2. 填充问题内容
3. 模拟 Enter 键发送

### 回复检测

- 监控页面内容变化
- 连续 N 次内容相同 → 回复完成
- 超时机制防止死等

## 🐛 故障排除

### 连接失败

**症状**：`❌ 连接失败`

**解决方法**：
1. 确认 AdsPower 已打开
2. 检查启动参数：`--remote-debugging-port=9222`
3. 验证端口：访问 `http://127.0.0.1:9222/json/version`

### 找不到 Gemini 页面

**症状**：`❌ 未找到 Gemini 页面`

**解决方法**：
1. 在 AdsPower 中打开 `gemini.google.com`
2. 刷新页面后重试
3. 确保页面完全加载

### 找不到输入框

**症状**：`❌ 找不到输入框`

**解决方法**：
1. 等待页面完全加载
2. 手动点击输入框后重试
3. 检查 Gemini 界面是否有更新

## 📊 性能优化

- **超时控制**：默认 30 秒超时，可根据网络调整
- **稳定检测**：连续 3 次内容相同即认为回复完成
- **资源清理**：自动断开连接，释放资源

## 🔐 安全注意事项

1. **端口暴露**：`9222` 端口仅本地使用，不要暴露到公网
2. **敏感信息**：避免在问题中包含密码、密钥等敏感信息
3. **浏览器历史**：对话会保存在浏览器中，注意清理

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'Add amazing feature'`
4. 推送分支：`git push origin feature/amazing-feature`
5. 提交 Pull Request

### 代码规范

- 使用 ESLint 进行代码检查
- 遵循 Airbnb JavaScript Style Guide
- 添加必要的注释和文档

## 📝 更新日志

### v1.0.0 (2025-01-07)

- ✨ 初始版本发布
- ✅ 支持基本提问功能
- ✅ 支持截图保存
- ✅ 支持文本提取
- 📖 完整文档

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🔗 相关资源

- [Claude Code 文档](https://code.claude.com)
- [Playwright 文档](https://playwright.dev)
- [AdsPower 文档](https://docs.adspower.net)
- [Gemini 官网](https://gemini.google.com)

## 💬 反馈与支持

- **Issues**: [GitHub Issues](https://github.com/YOUR_USERNAME/gemini-ask-skill/issues)
- **Discussions**: [GitHub Discussions](https://github.com/YOUR_USERNAME/gemini-ask-skill/discussions)

---

<div align="center">

**让 Claude Code 和 Gemini 强强联手！** 🚀

Made with ❤️ by [Your Name]

</div>
