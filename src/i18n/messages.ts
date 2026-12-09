import type { L10n } from '../lib/types';

/**
 * Every UI string lives here as a bilingual pair. Chapter prose is separate
 * (src/content) because it is long-form; this file is chrome and controls only.
 */
export const messages = {
  skipToContent: { zh: '跳到正文', en: 'Skip to content' },
  siteTitle: { zh: '看得懂的非对称加密', en: 'Asymmetric encryption, explained' },
  siteTagline: {
    zh: '公钥、私钥，与「反着算很难」',
    en: 'Public keys, private keys, and why reversing is hard',
  },
  chapters: { zh: '章节', en: 'Chapters' },
  glossary: { zh: '术语表', en: 'Glossary' },
  quiz: { zh: '自测', en: 'Quiz' },
  sources: { zh: '来源', en: 'Sources' },
  language: { zh: '语言', en: 'Language' },
  langZh: { zh: '中文', en: '中文' },
  langEn: { zh: 'English', en: 'English' },
  prev: { zh: '上一步', en: 'Previous step' },
  next: { zh: '下一步', en: 'Next step' },
  play: { zh: '自动播放', en: 'Play' },
  pause: { zh: '暂停', en: 'Pause' },
  reset: { zh: '回到第一步', en: 'Reset' },
  demo: { zh: '动手演示', en: 'Hands-on demo' },
  demoPending: { zh: '演示组件加载中…', en: 'Loading demo…' },
  takeaway: { zh: '一句话记住', en: 'Takeaway' },
  misconception: { zh: '常见误解', en: 'Common misconception' },
  readMore: { zh: '延伸阅读', en: 'Further reading' },
  backToTop: { zh: '回到顶部', en: 'Back to top' },
  github: { zh: '在 GitHub 上查看源码', en: 'View source on GitHub' },
  license: { zh: '代码 MIT · 文案 CC BY 4.0', en: 'Code MIT · Text CC BY 4.0' },
  builtNote: {
    zh: '浏览器本地计算，无后端、无追踪。',
    en: 'Everything runs locally in your browser. No backend, no tracking.',
  },
  verify: { zh: '验证', en: 'Verify' },
  tampered: { zh: '被篡改', en: 'Tampered' },
  valid: { zh: '通过', en: 'Valid' },
  invalid: { zh: '不通过', en: 'Invalid' },
  correct: { zh: '答对了', en: 'Correct' },
  incorrect: { zh: '再想想', en: 'Not quite' },
  score: { zh: '得分', en: 'Score' },
  retryQuiz: { zh: '重做', en: 'Retry' },
  question: { zh: '第', en: 'Question' },
  readingTime: { zh: '阅读', en: 'Read' },
  minutes: { zh: '分钟', en: 'min' },
  sections: { zh: '个小节', en: 'sections' },
  note: { zh: '提示', en: 'Note' },
  startChapter: { zh: '开始第 1 章', en: 'Start chapter 1' },
} satisfies Record<string, L10n>;

export type MessageKey = keyof typeof messages;
