# 看得懂的非对称加密 · Asymmetric Crypto Lab

一个面向非专业读者的双语互动科普页：从时钟算术、Diffie–Hellman 到 RSA、数字签名与 TLS 1.3，每一步都可以亲手改数字、逐步回放。

> 建设中。当前为 P0 脚手架，章节与演示在后续阶段填充。

## 本地运行

需要 Node.js ≥ 22.12，使用 pnpm（本机 npm 缓存权限异常，请勿使用 npm）。

```sh
pnpm install
pnpm dev          # http://127.0.0.1:4173
pnpm typecheck
pnpm test
pnpm build
pnpm check:bundle
pnpm exec playwright install chromium
pnpm test:e2e
```

## 结构

| 路径 | 用途 |
| --- | --- |
| `src/chapters/` | 每章一个目录，附主交互演示 |
| `src/lib/crypto/` | BigInt 教学密码库（模幂、扩展欧几里得、DH、RSA） |
| `src/content/` | 中英双语文案、术语表、自测题、来源 |
| `design/` | 设计稿导出：tokens、规范、截图 |
| `tests/unit/` | 数学库与内容对齐测试 |
| `tests/e2e/` | Playwright 交互、无障碍与移动端回归 |

## 许可

代码 MIT；文案 CC BY 4.0。
