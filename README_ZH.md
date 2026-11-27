# GPT Business Free

**中文** | [English](README.md)

一个用于在 `chatgpt.com` 浏览器控制台运行的轻量脚本，可生成 **ChatGPT Business（Team）首月免费**（`team-1-month-free`）的结账页面链接。

> [!NOTE]
> 本脚本**仅创建一个未支付的结账会话（Unpaid Checkout Session）**，不会自动扣款或开通订阅；只有在你手动确认付款后才会生效。

## 效果预览

![结账效果预览](assets/preview.png)

## 功能特点

- **自动识别登录态与地区货币**：读取当前登录的 `/api/auth/session` 凭据和 `/backend-api/me` 账号信息，自动匹配账号所在国家/地区对应的结算货币。
- **优惠资格预检**：在创建结账会话前，先调用 `/backend-api/promo_campaign/check_coupon` 检查当前账号是否符合 `team-1-month-free` 活动资格。
- **支持托管长链与内嵌结账**：支持 `hosted`（可分享的 `pay.openai.com` 长链接）和 `custom`（站内 `/checkout` 页面）两种模式。
- **自动复制并跳转**：自动将生成的结账链接复制到剪贴板，并在控制台输出会话信息表后自动跳转。

## 使用方法

1. 在浏览器中打开 [chatgpt.com](https://chatgpt.com) 并登录你的账号。
2. 按 `F12`（或 `Ctrl+Shift+I` / `Cmd+Option+I`）打开浏览器开发者工具，切换到 **Console（控制台）** 面板（请确保执行上下文为 **top** 主页面，而非 iframe）。
3. 复制 [`script.js`](script.js) 的全部代码，粘贴到控制台中并按 `Enter` 执行。
   - 如果浏览器首次禁止粘贴代码，请先在控制台输入 `allow pasting` 并回车，然后再粘贴脚本。
4. 稍等片刻，控制台会打印包含会话详情的表格以及 `LINK:` 链接；如果 `openCheckout` 为 `true`，页面会自动跳转到结账页，显示 **今日应付合计 0.00**。

> [!IMPORTANT]
> 每次创建新的结账会话都会使上一次生成的会话立即失效，因此请运行一次后直接使用该链接。

## 参数配置

运行前可按需修改 [`script.js`](script.js) 顶部的 `CONFIG` 配置项：

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `seats` | `5` | 席位数量（最低 `2` 个）。 |
| `interval` | `'month'` | 计费周期：`'month'`（按月）或 `'year'`（按年）。 |
| `promo` | `'team-1-month-free'` | 优惠活动 ID。 |
| `currency` | `null` | 设为 `null` 时根据账号国家自动推断货币；也可手动指定如 `'USD'`、`'JPY'`、`'EUR'`。 |
| `uiMode` | `'hosted'` | `'hosted'` 生成可分享的 `pay.openai.com` 长链；`'custom'` 使用站内 `/checkout` 页面。 |
| `copyLink` | `true` | 是否自动将生成的链接复制到剪贴板。 |
| `openCheckout` | `true` | 是否在生成后自动跳转到结账页面。 |

## 免责声明

- 本项目仅供学习交流与个人测试使用。
- 优惠资格由 OpenAI 后端接口（`/backend-api/promo_campaign/check_coupon`）实时校验，不同账号、地区或活动周期的可用性可能存在差异。
- 首月免费期结束后将按正常席位价格自动续费，如不需要请记得在到期前取消订阅。

## 开源协议

[MIT](LICENSE)
