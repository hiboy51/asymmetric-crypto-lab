// Post-processes the raw geometry into the section↔step mapping and the
// "how far is the explanation from the demo it needs" gaps.
import { readFileSync, writeFileSync } from 'node:fs';

const raw = JSON.parse(readFileSync('design/review/metrics.json', 'utf8'));

// Hand-authored mapping, from reading the copy against the live step labels.
// section/para are 1-based; `note` records the judgement call.
const MAPPING = {
  ch01: [
    { step: 1, label: '明文', section: 2, para: 1, note: '1.2 ¶1「加密是改写规则」— 明文/密文的概念对' },
    { step: 2, label: '共享密钥', section: 3, para: 2, note: '1.3 ¶2 钥匙空间 25 把' },
    { step: 3, label: '加密', section: 3, para: 1, note: '1.3 ¶1 凯撒位移规则' },
    { step: 4, label: '密文', section: 3, para: 2, note: '1.3 ¶2 穷举 25 次' },
    { step: 5, label: '信道', section: 6, para: 1, note: '1.6 ¶1 Eve 抄走密文' },
    { step: 6, label: '结论', section: 4, para: 1, note: '1.4 ¶1 循环依赖（小节顺序在 1.6 之前）' },
  ],
  ch02: [
    { step: 1, label: '第 1/3 位', section: 2, para: 2, note: '2.2 ¶2 平方-乘逐位' },
    { step: 2, label: '第 2/3 位', section: 2, para: 2, note: '2.2 ¶2' },
    { step: 3, label: '第 3/3 位', section: 2, para: 2, note: '2.2 ¶2' },
    { step: 4, label: '结果', section: 2, para: 2, note: '2.2 ¶2' },
    { step: null, label: '「试试反向」（非步骤控件）', section: 3, para: 1, note: '2.3 ¶1 从 1 试到 22 — 只是按钮，不在步骤轨上' },
  ],
  ch03: [
    { step: 1, label: '公开参数 p、g', section: 2, para: 1, note: '3.2 ¶1' },
    { step: 2, label: 'Alice 选私钥 a', section: 2, para: 1, note: '3.2 ¶1' },
    { step: 3, label: 'A = g^a', section: 2, para: 1, note: '3.2 ¶1 算出 8' },
    { step: 4, label: 'Bob 选私钥 b', section: 2, para: 2, note: '3.2 ¶2' },
    { step: 5, label: 'B = g^b', section: 2, para: 2, note: '3.2 ¶2 算出 19' },
    { step: 6, label: '交换 A 与 B', section: 2, para: 2, note: '3.2 ¶2' },
    { step: 7, label: 's = B^a', section: 2, para: 2, note: '3.2 ¶2' },
    { step: 8, label: 's = A^b', section: 2, para: 2, note: '3.2 ¶2' },
    { step: 9, label: '两把 s 相同', section: 3, para: 1, note: '3.3 ¶1 Eve 只有四个数' },
    { step: null, label: '「中间人攻击」开关', section: 4, para: 1, note: '3.4 ¶1 — 开关不在步骤轨上' },
  ],
  ch04: [
    { step: 1, label: '选两个素数', section: 3, para: 1, note: '4.3 ¶1 p=61 q=53' },
    { step: 2, label: 'n = p·q', section: 3, para: 1, note: '4.3 ¶1 3233' },
    { step: 3, label: 'φ = (p−1)(q−1)', section: 3, para: 1, note: '4.3 ¶1 3120' },
    { step: 4, label: '选公钥指数 e', section: 3, para: 1, note: '4.3 ¶1 e=17' },
    { step: 5, label: '求 d', section: 3, para: 1, note: '4.3 ¶1 d=2753' },
    { step: 6, label: '公开 (n, e)', section: 2, para: 1, note: '4.2 ¶1 公钥/私钥分工' },
    { step: 7, label: '加密 c = m^e', section: 3, para: 2, note: '4.3 ¶2 65 → 2790' },
    { step: 8, label: '保存 (n, d)', section: 2, para: 1, note: '4.2 ¶1' },
    { step: 9, label: '解密 m′ = c^d', section: 3, para: 2, note: '4.3 ¶2' },
    { step: 10, label: '验证 m′ = m', section: 3, para: 2, note: '4.3 ¶2' },
    { step: 11, label: '外人为什么做不到', section: 1, para: 2, note: '4.1 ¶2 分解成本' },
    { step: null, label: '签名模式 5 步', section: 4, para: 1, note: '4.4 ¶1-2 — 需切换 mode，默认不可见' },
    { step: null, label: '4.5 教科书 RSA', section: 5, para: 1, note: '4.5 两个毛病 — 演示里没有任何对应步骤' },
  ],
  ch05: [
    { step: 1, label: 'ClientHello + key_share', section: 3, para: 1, note: '5.3 ¶1 ECDHE' },
    { step: 2, label: 'ServerHello + key_share', section: 3, para: 1, note: '5.3 ¶1' },
    { step: 3, label: '证书 + 签名', section: 2, para: 1, note: '5.2 ¶1 证书 / 5.3 ¶2 验证' },
    { step: 4, label: 'Finished', section: 3, para: 2, note: '5.3 ¶2 握手结束' },
    { step: 5, label: '应用数据', section: 3, para: 2, note: '5.3 ¶2 换成对称加密' },
    { step: null, label: '前向保密', section: 4, para: 1, note: '5.4 ¶1 — 演示无对应步骤，只在「临时密钥」里隐含' },
    { step: null, label: '5.5 HTTPS 边界', section: 5, para: 1, note: '5.5 不保证网站善良 — 演示无对应' },
  ],
  ch06: [
    { step: 1, label: '安全强度不是位数', section: 1, para: 1, note: '6.1 ¶1 112 / 128' },
    { step: 2, label: 'RSA 位数与分解成本', section: 1, para: 2, note: '6.1 ¶2 位数只能同类比' },
    { step: 3, label: 'Shor：三条路一起断', section: 2, para: 1, note: '6.2 ¶1' },
    { step: 4, label: 'Grover：强度减半', section: 2, para: 2, note: '6.2 ¶2' },
    { step: 5, label: '2024-08 标准已定稿', section: 3, para: 1, note: '6.3 ¶1' },
    { step: 6, label: '现在能做的三件事', section: 4, para: 2, note: '6.4 ¶2 先存后解 / 6.5 迁移' },
  ],
};

// Which prose passages point at the demo in words at all.
const POINTER_RE = /(演示|实验台|试试|下面|下方|这张表|动手)/;

const out = { ...raw, mapping: MAPPING, analysis: {} };

for (const chapter of out.chapters) {
  const vp = chapter.desktop;
  if (!vp || !vp.demo) continue;
  const demoTop = vp.demo.top;
  const rawDesktop = chapter.rawDesktop;
  const rawMobile = chapter.rawMobile;
  const secAt = (n, raw) => raw?.sections?.[n - 1] ?? null;
  const paraTop = (raw, n, p) => {
    const s = secAt(n, raw);
    const para = s?.paragraphs?.find((x) => x.index === p);
    return para?.top ?? s?.top ?? null;
  };

  const rows = (MAPPING[chapter.id] ?? []).map((m) => {
    const t = paraTop(rawDesktop, m.section, m.para);
    const tm = paraTop(rawMobile, m.section, m.para);
    return {
      ...m,
      paraTopPx: t,
      gapPx: t === null ? null : demoTop - t,
      gapScreens: t === null ? null : +((demoTop - t) / 900).toFixed(2),
      gapPxMobile: tm === null ? null : (rawMobile.demo?.top ?? 0) - tm,
      gapScreensMobile: tm === null ? null : +(((rawMobile.demo?.top ?? 0) - tm) / 844).toFixed(2),
    };
  });

  const gaps = rows.filter((r) => r.gapScreens !== null && r.step !== null).map((r) => r.gapScreens);
  const worst = rows.reduce((a, b) => (b.gapScreens > (a?.gapScreens ?? -1) ? b : a), null);

  // Prose pointers to the demo, chapter-wide.
  const pointers = [];
  for (const s of rawDesktop.sections) {
    for (const p of s.paragraphs) {
      if (POINTER_RE.test(p.text)) pointers.push({ section: s.number, para: p.index, top: p.top, text: p.text });
    }
  }

  out.analysis[chapter.id] = {
    demoTopPx: demoTop,
    demoFromChapterTopScreens: vp.demo.fromChapterTopScreens,
    demoFromChapterTopScreensMobile: chapter.mobile?.demo?.fromChapterTopScreens ?? null,
    steps: chapter.steps?.stepCount ?? null,
    mappedSteps: rows.filter((r) => r.step !== null).length,
    stepsWithNoMatch: rows.filter((r) => r.step === null).length,
    medianGapScreens: gaps.length ? +gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)].toFixed(2) : null,
    maxGapScreens: gaps.length ? Math.max(...gaps) : null,
    worstOffender: worst ? { step: worst.step, label: worst.label, section: worst.section, screens: worst.gapScreens } : null,
    prosePointersToDemo: pointers.length,
    pointerDetail: pointers,
    rows,
  };
}

writeFileSync('design/review/metrics.json', `${JSON.stringify(out, null, 2)}\n`);

for (const [id, a] of Object.entries(out.analysis)) {
  console.log(
    id.padEnd(5),
    'steps', String(a.steps).padStart(2),
    '| demo at', a.demoFromChapterTopScreens, 'screens ('+a.demoFromChapterTopScreensMobile+')',
    '| median gap', a.medianGapScreens, 'max', a.maxGapScreens,
    '| pointers', a.prosePointersToDemo,
    '| unmapped', a.stepsWithNoMatch,
  );
}
