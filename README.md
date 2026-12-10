# 看得懂的非对称加密 · Asymmetric Crypto Lab

一个面向非专业读者的中英双语互动科普页：从时钟算术、Diffie–Hellman 到 RSA、数字签名与 TLS 1.3，每一步都能亲手改数字、逐步回放。

**在线体验：<https://hiboy51.github.io/asymmetric-crypto-lab/>**

## 你会看到什么

| 章节 | 可操作演示 |
| --- | --- |
| 00 首屏 | 写一句话 → 公钥上锁 → 私钥开锁；换别人的私钥会失败 |
| 01 钥匙的困境 | 共享密钥位移、安全/被窃听信道切换、Eve 侧栏 |
| 02 时钟算术 | 模运算表盘、平方-乘逐位回放、反向暴力枚举计数 |
| 03 Diffie–Hellman | Alice / Bob / Eve 四列同屏、中间人攻击开关 |
| 04 RSA | 玩具数字工作台（11 步）、签名与篡改验签、真实 2048 位 WebCrypto 面板 |
| 05 签名·证书·TLS | TLS 1.3 握手时间线、伪造证书/证书过期分支 |
| 06 安全边界 | 安全强度对照表、量子威胁、后量子标准迁移 |

全部 7 个演示都支持：**逐步回放 / 键盘操作 / 深链还原**（如 `/#/ch04/6`）、**中英切换**、`prefers-reduced-motion` 降级。

## 结构原则

- **一屏规则**：演示紧跟第一次引用它的小节，而不是统一堆在章末
- **回声规则**：正文提到演示时给出可点击深链（如 `#/ch04/sign/0`）
- **断行规则**：中文标题只在标点后换行；数字与量词不拆行；正文避免 2 字尾行
- 演示步骤顺序与章节顺序一致；一章两个机制就拆两个入口，不拆则必须深链

## 技术栈

- Vite 8 + React 19 + TypeScript 5.9（strict）
- Tailwind CSS 4（设计 token 来自 `design/tokens.json`）
- Radix 无障碍原语（滑块等）+ KaTeX（按章懒加载）
- 自研 BigInt 教学密码库（模幂、扩展欧几里得、DH、RSA）与 97 个单元测试
- Vitest + Playwright + axe-core

## 质量

- Lighthouse（移动端，2026-12）：Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100；LCP 0.8s，CLS 0.018
- 首屏 JS ≈ 105 KB gzip（预算 250 KB），KaTeX 与各章演示按需懒加载
- 109 个单元测试 + 40 个 Playwright 用例：axe 无障碍扫描、纯键盘步进、深链还原、390/1440 无横向溢出

## 本地运行

需要 Node.js ≥ 22.12 与 pnpm（本机 npm 缓存权限异常，请勿使用 npm）。

```sh
pnpm install
pnpm dev            # http://127.0.0.1:4173
pnpm typecheck
pnpm test
pnpm build
pnpm check:bundle   # 首屏 JS/CSS 体积预算
pnpm exec playwright install chromium
pnpm test:e2e
```

## 项目结构

```
src/
├─ chapters/ch00…ch06/   每个章节的互动演示（按约定自动注册）
├─ components/           UI kit、布局与章节壳
├─ content/              中英双语文案、术语表、自测题、来源
├─ lib/crypto/           BigInt 教学密码库
├─ lib/                  回放引擎、深链路由、格式化
└─ styles/               设计 token 与基础样式
design/                  设计稿：tokens、规范、截图、可点击样张
tests/                   单元测试与 Playwright 回归
```

## 设计

视觉方向「日间工作台 / Daylight Bench」：暖纸阅读面 + 深色仪器面板，正文 19.5px / 行高 1.85 / 680px 阅读栏，演示面板 1104px 破栏。完整规范、色板对比度与组件解剖见 [design/v2/DESIGN-v2.md](design/v2/DESIGN-v2.md)；可点击样张见 `design/v2/mock-b.html`。

## 准确性说明

- 页面中的小数字（`p=23`、`n=3233`）是教学道具，**不可用于真实场景**；真实规模由 WebCrypto 面板演示。
- 强断言在「来源」一节列出 RFC / NIST / 原始论文链接。
- 站内所有计算在浏览器本地完成：无后端、无追踪、不上传任何输入。

## 许可

代码 MIT；文案 CC BY 4.0。© 2026 KinnonZ
