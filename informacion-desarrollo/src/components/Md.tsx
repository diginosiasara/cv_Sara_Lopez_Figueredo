import type { ReactNode } from 'react';
/** Mini-markdown seguro (sin HTML): **negrita**, listas con «- », enlaces y emails. */
const inline = (s: string): ReactNode[] => s.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+|[\w.-]+@[\w.-]+\.\w+)/g).map((p, i) => {
  if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
  if (/^https?:/.test(p)) return <a key={i} href={p} target="_blank" rel="noopener noreferrer">{p}</a>;
  if (/^[\w.-]+@[\w.-]+\.\w+$/.test(p)) return <a key={i} href={`mailto:${p}`}>{p}</a>;
  return p;
});
export function Md({ text }: { text: string }) {
  const out: ReactNode[] = []; let ul: string[] = [];
  const flush = () => { if (ul.length) { out.push(<ul key={out.length}>{ul.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>); ul = []; } };
  text.split('\n').forEach(l => { if (/^[-•] /.test(l)) ul.push(l.slice(2)); else { flush(); if (l.trim()) out.push(<p key={out.length}>{inline(l)}</p>); } });
  flush(); return <>{out}</>;
}
