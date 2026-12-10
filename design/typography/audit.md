# 全站排版审校 · typography audit

> 只读审计：没有修改 `src/`、没有 build、没有提交。
> 本地 http://127.0.0.1:4173（最新构建）· 线上 https://hiboy51.github.io/asymmetric-crypto-lab/（旧构建）
> 宽度 360 / 390 / 768 / 1024 / 1440，2026-12-10 实测。

## 0. 一句话结论

**用户报告的断词问题在线上仍然存在，在本地构建里已经修好**：本地把标题改成了
`word-break: keep-all` + 标点后的 `<wbr>`（并把 360 宽下的小节标题从 24px 收到 22px），
线上跑的还是旧包（`word-break: normal`、h3 24px）。
先发版，再处理两个两边都有的小问题：数字与量词分家、术语表尾行孤字。

复现命令：

```bash
PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/typography/tools/audit.mjs        # 本地
SITE=live PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/typography/tools/audit.mjs # 线上
```

检测方式：对每段文本逐字取 `Range.getClientRects()`，相邻字符 `top` 不同即判定换行；
再用原子词表（公开 / 钥匙 / 对称 / 加密 / 什么 …）判断断点是否落在词内。
结果在 `findings-local.json` / `findings-live.json`，含每条断点的字符、字号、栏宽、行数。

---

## 1. 问题表

严重度：**P0** 影响阅读、必须修；**P1** 明显不专业；**P2** 打磨项。

| # | 级别 | 位置 | 宽度 | 实际断点 | 证据 | 建议 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **P0** | 首屏 h1「锁可以公开，钥匙不能」 | 360 / 390 / 1024 / 1440（线上） | `锁可以公 / 开，钥匙不能` —— 拆开「公开」 | `screens/live-hero-360/390/1024/1440.png`，对照 `screens/local-hero-390.png` | 标题加 `word-break: keep-all` + 逗号后 `<wbr>`（本地已实现，待发版） |
| 2 | **P0** | ch05 h3「HTTPS 保证什么，不保证什么」 | 360 / 390（线上） | `HTTPS 保证什 / 么，不保证什么` —— 拆开「什么」 | `screens/live-ch05-h3-https-360.png` / `-390.png`，对照 `screens/local-ch05-h3-https-360.png` | 同上 |
| 3 | P1 | ch03 h2「不用见面，也有同一个秘密」 | 360 / 390（线上） | 行尾停在 `也` | `screens/live-ch03-title-360.png` | 由 wbr 控制断点；本地已变为 `不用见面，/ 也有同一个秘密` |
| 4 | P1 | ch05 h2「证明是你，也证明没被改」 | 360 / 390（线上） | 行尾停在 `也` | `screens/live-ch05-title-360.png` | 同上 |
| 5 | P1 | ch05 h3「证书把名字和公钥绑在一起」 | 360（线上） | 行尾停在 `和`（线上 24px / 269px 栏 → 必两行；本地 22px 恰好单行） | `screens/live-ch05-h3-lineend-he-360.png` / `screens/local-ch05-h3-lineend-he-360.png` | 若保留 24px：在「和」前加 `<wbr>`，把「和公钥」粘成不可断 |
| 6 | P1 | 正文「2048 位 / 1024 位 / 1883 年 / 617 位 / 9500 把」 | 360 / 390 / 1024 / 1440（线上+本地） | `2048 / 位`，数字与量词被拆到两行（共 8 处） | `screens/live-number-unit-360.png` | 数字与量词之间插 U+2060，或包 `<span class="nowrap">`；见 §2.3 |
| 7 | P2 | 术语表 dd | 390 / 1024（线上+本地） | 末行只剩「上。」「一类。」等 2 字（4 条） | `screens/live-glossary-widow-390.png` | `text-wrap: pretty`，或把 `dd` 的行宽 ±1ch 微调 |
| 8 | P2 | 参考列表 NIST 条 | 360（线上+本地） | 外链箭头 `↗` 单独占一行 | `screens/live-sources-link-360.png` | 把 `↗` 与最后一个词放进同一个 `nowrap` |

**已确认没有发生的**（同样跑了 5 个宽度，0 命中，可以写进回归清单）：

- 标点落在行首：`，。；：、！？` 0 处（`line-break: strict` 生效）
- 开引号/括号落在行尾：`「（` 0 处
- 英文单词被拆：0 处（`Diffie–Hellman`、`ChaCha20`、`ECDHE` 都完整换行）
- 横向溢出：0（五个宽度 `scrollWidth === innerWidth`）

---

## 2. 中文标题断行规则（建议统一实现）

### 2.1 标题：keep-all + 显式 wbr

```css
h1, h2, h3, h4 {
  word-break: keep-all;      /* 中文词组内不断行 */
  overflow-wrap: normal;     /* 注意：不要 anywhere，它会绕过 keep-all 再断词 */
  line-break: strict;        /* 行首禁则 */
  text-wrap: balance;        /* 两行标题力求等长 */
  hyphens: none;
}
```

断点只由内容里的 `<wbr>` 提供，规则是：**只在分句处**

- 逗号、顿号、冒号、分号之后：`锁可以公开，<wbr>钥匙不能`
- 并列词之间（无标点时）：`公开<wbr>与<wbr>私钥`

> 本地 `src/styles/index.css` 已加 `keep-all`，但同时写了 `overflow-wrap: anywhere`。
> 这两个属性互相抵消：当一行放不下且没有 `<wbr>` 时，`anywhere` 会重新允许词中断行。
> 建议改成 `normal`，把溢出风险交给「标题栏宽 ≥ 560px」和 `clamp()` 字号来控制。

### 2.2 虚词不落行尾

`和 / 与 / 或 / 的 / 也 / 而 / 就 / 在 / 是 / 把 / 被 / 对 / 从` 不应成为一行最后一字。
标题里由 wbr 控制断点即可；正文里用「粘住」：

```html
<span class="nowrap">和公钥</span>
```

或用 U+00A0 / U+2060 连接虚词与后一词。这条规则比「词内不断」更常被忽略，
本次 5 处里有 3 处属于这一类。

### 2.3 数字与量词

```js
// 在格式化函数里统一处理，不要散落在组件
text.replace(/(\d)\s+(位|个|年|次|把|章|步|秒|条|人|倍|层|轮|块)/g, '$1\u2060$2');
```

`2²⁵⁶` 这类指数是单个 token，不需要处理；但数字与量词之间的普通空格会被当成断行点，
这是本次 8 处问题的直接原因。

### 2.4 孤字与孤行

- 标题：`text-wrap: balance` + 断点控制后，末行不超过总字数的 1/3 视为平衡；只剩 1 字必须改文案或断点。
- 正文：`text-wrap: pretty`（Chrome 117+）让最后一行尽量 ≥ 2 字；术语表这类 3 行短定义仍可能出现 2 字尾行，
  可接受，但同一屏出现 4 条就说明栏宽偏窄。

### 2.5 行首/行尾禁则

`line-break: strict` 已覆盖中文标点，但**开引号**（`「『【《`）的「行尾禁则」需要
`hanging-punctuation: allow-end`（Safari）或人工保证——本次 0 命中，保持现状即可。

---

## 3. 其他非断行问题（同一轮看到）

1. **首屏标题栏偏窄**：`lg:grid-cols-[1.05fr_0.95fr]` + `max-w-[620px]`，在 1024 实际只有 **487px**、
   1440 只有 **529px**，而字号是 55–68px → 每行只能放 7.7–8 个字。
   这是「必须断词才能排下」的根因；建议 ≥1024 时给文本列 **≥560px**，或把 `display-xl` 上限降到 60px。
2. **页面高度**：360 宽下 41,800px，1440 宽下 27,048px（1.55×）。移动端滚动成本过高，
   建议章节内用折叠/锚点分散。
3. **术语表字号**：dd 在 390 是 15.5px，三行定义读起来偏小；与正文 18px 的落差过大。
4. **外链箭头**：`↗` 直接拼在标题字符串里，任何宽度都可能单独换行（本次 360 命中）。
   建议 `<span class="nowrap">最后词&nbsp;↗</span>` 或把箭头做成 `position:relative` 的伪元素，不参与断行。
5. **演示面板**：ch03 四列、ch04 数字格、ch06 表格在 360–1024 均无溢出错位（`break-all` 只作用在数字上，
   没有拆到英文单词），这一块是好的。

---

## 4. 全站排版检查清单（每次改文案/布局后跑一遍）

| # | 检查项 | 判定 | 工具 |
| --- | --- | --- | --- |
| 1 | h1–h4 是否在词中断行 | 断点两侧不构成原子词 | `tools/audit.mjs` 的 `title-word-split` |
| 2 | 行首是否出现 `，。；：、！？` | 0 处 | `punct-at-line-start` |
| 3 | 行尾是否出现 `「（` | 0 处 | `opening-at-line-end` |
| 4 | 行尾是否是虚词（和/也/的/与/或） | 0 处 | 人工 + 检查表 |
| 5 | 标题末行是否 ≥2 字 | 1 字必须修 | `heading-orphan` |
| 6 | 段落末行是否 ≥2 字 | 1 字必须修 | `paragraph-widow` |
| 7 | 英文单词是否被拆 | 0 处 | `latin-word-split` |
| 8 | 数字与量词是否分家 | 0 处 | `number-unit-split` |
| 9 | 指数 token（2²⁵⁶）是否被拆 | 0 处 | `number-token-split` |
| 10 | 是否有横向溢出 | 0 | `documentElement.scrollWidth` |
| 11 | 标题是否压住下一段 | 0 | `overlaps` |
| 12 | 五个宽度（360/390/768/1024/1440）各跑一次 | 全绿 | 同上 |

当前结果：1/2/3/7/9/10/11 全部通过；4 在线上有 3 处、8 有 8 处、5/6 有 7 处。

---

## 5. 截图索引（`design/typography/screens/`）

| 组 | 文件 |
| --- | --- |
| 首屏 5 宽（线上） | `live-hero-{360,390,768,1024,1440}.png` |
| 首屏对照（本地已修） | `local-hero-390.png`、`local-hero-1024.png` |
| 章标题 6 章 × 5 宽 | `live-ch0X-title-{360,390,768,1024,1440}.png` |
| 问题标题 | `live-ch05-h3-https-{360,390,1024}.png`、`local-ch05-h3-https-{360,390}.png`、`live-ch05-h3-lineend-he-{360,390}.png` |
| 演示面板 | `live-demo-ch0{3,4,6}-{360,390,768,1024}.png` |
| 尾行/孤字/数字 | `live-glossary-widow-390.png`、`live-sources-link-360.png`、`live-number-unit-{360,390}.png` |

---

## 6. 给实现的最小改动清单

1. 发布本地构建（`keep-all` + `<wbr>` 已就绪），P0 立即消失。
2. `src/styles/index.css`：`overflow-wrap: anywhere` → `normal`（标题）。
3. 首屏文本列 `max-w-[620px]` 在 `lg` 下放宽到 `minmax(560px, 1fr)`；或 `display-xl` 上限 60px。
4. 正文格式化函数加「数字 + 量词」粘合（§2.3），一次修掉 8 处。
5. `SourcesSection` 的 `↗` 包 `nowrap`；术语表 `dd` 加 `text-wrap: pretty`。
6. 把 `tools/audit.mjs` 接进 CI（五宽度、断言上表 1–11 为 0）。
