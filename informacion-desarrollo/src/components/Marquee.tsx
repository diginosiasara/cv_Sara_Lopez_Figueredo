const T = ['IA aplicada', 'Python', 'SQL', 'Power BI', 'Azure', 'Ollama', 'MCP', 'React', 'Node.js', 'PHP 8', 'Accesibilidad ARIA', 'PWA', 'Salud digital', 'Datos', 'Docencia web'];
/** Cinta decorativa de tecnologías en movimiento continuo. */
export function Marquee() {
  const row = T.map(t => `✦ ${t}`);
  return <div className="marquee" aria-hidden="true"><div className="marq-in">{[...row, ...row].map((t, i) => <span key={i}>{t}</span>)}</div></div>;
}
