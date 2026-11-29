import { ArrowUpRight } from 'lucide-react';
export function ExtLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (se abre en una pestaña nueva)</span></a>;
}
