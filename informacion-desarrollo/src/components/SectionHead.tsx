export function SectionHead({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return <header className="head"><p className="kicker">{kicker}</p><h2 id={id}>{title}</h2></header>;
}
