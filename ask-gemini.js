#!/usr/bin/env node

/**
 * Gemini Ask Skill - 主脚本
 * 通过 CDP 连接到 AdsPower 浏览器，向 Gemini 发送问题并获取回复
 */

const axios = require('axios');
const { chromium } = require('playwright');
const path = require('path');

// 配置
const CONFIG = {
  targetPort: 9222,  // AdsPower 调试端口
  screenshotPath: path.join(require('os').homedir(), 'gemini-reply-screenshot.png'),
  timeout: 30000,    // 等待回复的超时时间（毫秒）
  stableCount: 3     // 内容稳定次数（判断回复完成）
};

/**
 * 延迟函数
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 连接到 AdsPower 浏览器
 */
async function connectToAdsPower() {
  try {
    const response = await axios.get(`http://127.0.0.1:${CONFIG.targetPort}/json/version`);
    const wsEndpoint = response.data.webSocketDebuggerUrl;
    const browser = await chromium.connectOverCDP(wsEndpoint);
    return browser.contexts()[0];
  } catch (error) {
    throw new Error(`连接失败: ${error.message}\n请确认 AdsPower 已打开，且启动参数包含 --remote-debugging-port=${CONFIG.targetPort}`);
  }
}

/**
 * 查找 Gemini 页面
 */
async function findGeminiPage(context) {
  const pages = context.pages();
  const geminiPage = pages.find(p => p.url().includes('gemini.google.com'));

  if (!geminiPage) {
    throw new Error('未找到 Gemini 页面。请在 AdsPower 中打开 gemini.google.com');
  }

  await geminiPage.bringToFront();
  return geminiPage;
}

/**
 * 发送消息到 Gemini
 */
async function sendMessage(page, message) {
  // 等待页面加载
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  await sleep(1500);

  // 查找输入框
  const textarea = await page.locator('textarea, div[contenteditable="true"], [role="textbox"]').first();

  if (!await textarea.isVisible()) {
    throw new Error('找不到输入框。请确保 Gemini 页面已完全加载');
  }

  // 输入并发送
  await textarea.click();
  await textarea.fill(message);
  await sleep(800);
  await page.keyboard.press('Enter');
}

/**
 * 等待并获取回复
 */
async function getReply(page) {
  console.log('⏳ 等待 Gemini 回复...\n');
  await sleep(3000);

  let lastContent = '';
  let stableCount = 0;
  let startTime = Date.now();

  while (Date.now() - startTime < CONFIG.timeout) {
    await sleep(1000);

    try {
      // 尝试获取页面文本
      const pageText = await page.evaluate(() => {
        const mainContent = document.querySelector('main, [role="main"], .conversation-container');
        return mainContent ? mainContent.innerText : document.body.innerText;
      });

      // 过滤并提取相关内容
      const lines = pageText.split('\n').filter(line =>
        line.trim() &&
        line.length > 20 &&
        !line.includes('Google Gemini') &&
        !line.includes('Ctrl+Shift') &&
        !line.includes('搜索')
      );

      if (lines.length > 0) {
        const currentContent = lines.slice(-10).join('\n');

        // 检查内容是否稳定
        if (currentContent === lastContent) {
          stableCount++;
        } else {
          stableCount = 0;
          lastContent = currentContent;
        }

        if (stableCount >= CONFIG.stableCount) {
          return lastContent;
        }
      }

      // 显示进度
      if (Date.now() - startTime > 5000 && (Date.now() - startTime) % 5000 < 1000) {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        console.log(`   ⏳ 等待中... (${elapsed}秒)`);
      }
    } catch (error) {
      // 继续等待
    }
  }

  throw new Error('等待回复超时');
}

/**
 * 保存截图
 */
async function saveScreenshot(page) {
  await page.screenshot({
    path: CONFIG.screenshotPath,
    fullPage: true
  });
  return CONFIG.screenshotPath;
}

/**
 * 主函数
 */
async function main() {
  const message = process.argv[2] || '你好';

  try {
    console.log('📡 连接到 AdsPower 浏览器...\n');

    // 连接浏览器
    const context = await connectToAdsPower();
    const page = await findGeminiPage(context);

    // 发送消息
    console.log('📝 发送问题到 Gemini...\n');
    console.log('━'.repeat(60));
    console.log(message);
    console.log('━'.repeat(60));
    console.log();

    await sendMessage(page, message);
    console.log('✅ 消息已发送！\n');

    // 获取回复
    const reply = await getReply(page);

    // 保存截图
    const screenshotPath = await saveScreenshot(page);
    console.log(`\n📸 已保存截图: ${screenshotPath}\n`);

    // 显示回复
    console.log('━'.repeat(60));
    console.log('🤖 Gemini 回复:');
    console.log('━'.repeat(60));
    console.log();
    console.log(reply);
    console.log();
    console.log('━'.repeat(60));
    console.log('✅ 对话完成！');
    console.log(`📸 完整截图: ${screenshotPath}`);
    console.log('━'.repeat(60));

  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    console.error('\n💡 提示:');
    console.error('  1. 确认 AdsPower 浏览器已打开');
    console.error(`  2. 确认启动参数包含: --remote-debugging-port=${CONFIG.targetPort}`);
    console.error('  3. 确认已打开 gemini.google.com 页面');
    console.error('  4. 尝试访问 http://127.0.0.1:9222/json/version 验证连接\n');
    process.exit(1);
  }
}

// 运行
if (require.main === module) {
  main();
}

module.exports = { main, CONFIG };
