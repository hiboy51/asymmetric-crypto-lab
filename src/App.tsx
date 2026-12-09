const CHAPTERS = [
  { id: 'ch01', no: '01', zh: '钥匙的困境', en: 'The key problem' },
  { id: 'ch02', no: '02', zh: '时钟算术与单向函数', en: 'Clock arithmetic' },
  { id: 'ch03', no: '03', zh: 'Diffie–Hellman 密钥交换', en: 'Diffie–Hellman' },
  { id: 'ch04', no: '04', zh: 'RSA：公开的锁', en: 'RSA' },
  { id: 'ch05', no: '05', zh: '签名、证书与 TLS', en: 'Trust & TLS' },
  { id: 'ch06', no: '06', zh: '安全边界与后量子', en: 'Limits' },
];

export function App() {
  return (
    <div className="min-h-dvh bg-ink-950 text-paper">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="font-mono text-xs tracking-[0.2em] text-copper-soft uppercase">public-key lab</span>
          <span className="font-mono text-xs text-paper-dim">v0.1 · scaffold</span>
        </div>
      </header>

      <main className="grid-paper">
        <section className="mx-auto max-w-6xl px-6 pt-24 pb-20">
          <p className="font-mono text-xs tracking-[0.28em] text-cyan uppercase">asymmetric cryptography, step by step</p>
          <h1 className="mt-6 max-w-4xl font-display text-5xl leading-[1.08] tracking-tight text-balance sm:text-6xl md:text-7xl">
            公钥可以公开，
            <br />
            因为「反着算」太难。
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper-dim">
            从时钟算术开始，亲手改数字，看着 Diffie–Hellman 协商出同一把密钥、RSA
            把一句话锁成乱码、签名被篡改后验证失败。不需要数学基础。
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-28">
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS.map((chapter) => (
              <li key={chapter.id} className="bg-ink-900 p-6">
                <span className="font-mono text-xs text-copper">{chapter.no}</span>
                <h2 className="mt-3 text-lg">{chapter.zh}</h2>
                <p className="mt-1 font-mono text-xs text-paper-dim uppercase">{chapter.en}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 font-mono text-xs text-paper-dim">
            P0 脚手架占位页 · 章节与演示将由后续阶段填充
          </p>
        </section>
      </main>
    </div>
  );
}
