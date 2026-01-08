---
name: "gemini-ask"
description: "通过 Claude Code 命令行向 Google Gemini 发送问题并获取回复"
author: "PC"
version: "1.0.0"
tags: ["gemini", "ai", "automation", "browser", "adspower"]
---

# Gemini Ask

通过 Claude Code 直接向 Google Gemini 发送问题并获取完整回复，实现跨平台 AI 联动。

## 功能说明

这个技能允许你从 Claude Code 命令行直接控制 AdsPower 浏览器中的 Gemini，实现：
- 向 Gemini 发送任意问题
- 自动获取 Gemini 的回复
- 保存回复截图
- 提取回复文本内容
- 实现 CC ↔ Gemini 的跨平台协作

## 使用方法

### 方式1：斜杠命令（推荐）
```bash
/gemini-ask "你的问题"
```

### 方式2：自然语言
```
请用 gemini-ask 帮我问一下：什么是量子计算？
```

### 方式3：明确指定
```
使用 gemini-ask 技能询问 Gemini 关于 Python 的最佳实践
```

## 前置要求

### 1. AdsPower 浏览器配置
- 安装 AdsPower 浏览器
- 打开 Gemini 配置文件
- **重要**：在启动参数中添加 `--remote-debugging-port=9222`
- 确保浏览器已打开并在后台运行

### 2. 依赖安装
```bash
cd ~/.claude/skills/gemini-ask
npm install
```

### 3. 端口配置
默认使用端口 `9222`，如需修改，编辑 `ask-gemini.js` 中的 `targetPort` 变量。

## 工作流程

1. **连接浏览器**：通过 CDP (Chrome DevTools Protocol) 连接到 AdsPower
2. **查找 Gemini**：自动查找已打开的 Gemini 标签页
3. **发送问题**：在输入框中输入问题并按 Enter 发送
4. **等待回复**：监控页面变化，等待 Gemini 完成回复
5. **保存结果**：截图保存 + 提取文本内容

## 输出结果

运行后会生成：
- **控制台输出**：Gemini 回复的文本内容
- **截图文件**：`C:\Users\pc\gemini-reply-screenshot.png`（完整页面截图）
- **状态提示**：连接状态、发送状态、等待进度

## 示例

### 示例1：简单提问
```bash
/gemini-ask "解释一下什么是递归"
```

### 示例2：复杂问题
```bash
/gemini-ask "帮我设计一个Python爬虫架构，要求使用异步IO，包含错误处理和重试机制"
```

### 示例3：代码相关
```bash
/gemini-ask "这段JavaScript代码有什么潜在问题？[粘贴代码]"
```

### 示例4：跨平台协作
```
我想要 Claude 写一段 Python 代码，然后让 Gemini 审查代码质量，请用 gemini-ask 实现
```

## 创造性应用场景

### 1. 视觉自愈系统
- CC 运行脚本出错时自动截图
- 发送截图给 Gemini 分析
- 获取修复建议并自动调整

### 2. 双 AI 代码审查
- Claude 编写代码
- Gemini 进行代码审查
- Claude 根据 Gemini 建议重构

### 3. 数据处理管道
- CC 处理结构化数据
- Gemini 处理非结构化数据（图片、文本）
- 两者协作完成复杂任务

## 配置文件

### ask-gemini.js
主脚本文件，包含：
- 连接逻辑
- 页面查找
- 消息发送
- 回复获取

### package.json
依赖管理：
```json
{
  "name": "gemini-ask-skill",
  "version": "1.0.0",
  "dependencies": {
    "axios": "^1.6.0",
    "playwright": "^1.40.0"
  }
}
```

## 故障排除

### 问题1：连接失败
**症状**：`❌ 连接失败`
**解决方案**：
1. 确认 AdsPower 已打开
2. 确认启动参数包含 `--remote-debugging-port=9222`
3. 尝试访问 `http://127.0.0.1:9222/json/version` 验证端口

### 问题2：找不到 Gemini 页面
**症状**：`❌ 没有找到Gemini页面`
**解决方案**：
1. 在 AdsPower 中手动打开 Gemini
2. 确保至少有一个标签页在 gemini.google.com
3. 刷新页面后重试

### 问题3：输入框找不到
**症状**：`❌ 没有找到输入框`
**解决方案**：
1. 等待页面完全加载
2. 检查 Gemini 界面是否有更新
3. 手动点击输入框后重试

### 问题4：回复内容不完整
**症状**：文本提取不完整
**解决方案**：
1. 查看截图文件（`C:\Users\pc\gemini-reply-screenshot.png`）
2. Gemini 回复可能包含格式化内容，建议查看浏览器

## 技术细节

### 连接方式
使用 Playwright 的 `connectOverCDP()` 方法连接到已打开的浏览器实例，而不是启动新浏览器。

### 页面查找策略
```javascript
const pages = context.pages();
let geminiPage = pages.find(p => p.url().includes('gemini.google.com'));
```

### 输入框定位
尝试多个选择器以适应 Gemini 界面变化：
```javascript
const textarea = await geminiPage.locator(
  'textarea, div[contenteditable="true"], [role="textbox"]'
).first();
```

### 回复检测
通过监控页面内容变化来判断回复是否完成，连续3次内容相同即认为回复完成。

## 高级用法

### 自定义端口
修改 `ask-gemini.js`：
```javascript
const targetPort = 9223; // 改成你的端口
```

### 批量提问
创建脚本循环调用：
```javascript
const questions = ['问题1', '问题2', '问题3'];
for (const q of questions) {
  await askGemini(q);
  await sleep(5000); // 间隔5秒
}
```

### 集成到工作流
```bash
# 在 CC 中写代码
cc-write "script.py"

# 发送给 Gemini 审查
/gemini-ask "请审查 script.py 的代码质量"

# 根据建议修改
cc-fix "根据 Gemini 的建议修改代码"
```

## 注意事项

1. **浏览器状态**：确保 AdsPower 始终在后台运行
2. **网络连接**：需要稳定的网络连接访问 Gemini
3. **API限制**：遵守 Gemini 的使用限制和政策
4. **隐私**：对话内容会保存在浏览器历史中
5. **截图占用**：定期清理 `C:\Users\pc\gemini-reply-screenshot.png`

## 更新日志

### v1.0.0 (2025-01-07)
- 初始版本
- 支持基本提问功能
- 支持截图保存
- 支持文本提取

## 相关资源

- [Claude Code 文档](https://code.claude.com)
- [Playwright CDP 文档](https://playwright.dev/docs/api/class-browserserver)
- [AdsPower 文档](https://docs.adspower.net)
- [Gemini 官网](https://gemini.google.com)

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

---

**提示**：这是实现跨平台 AI 协作的关键技能，让 Claude Code 和 Gemini 强强联手！🚀
