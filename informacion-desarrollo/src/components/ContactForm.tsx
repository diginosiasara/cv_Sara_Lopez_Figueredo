import { useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, Loader2, Send } from 'lucide-react';
import { contact } from '../data/contact';
import { profile } from '../data/profile';

type St = 'idle' | 'sending' | 'ok' | 'err';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Formulario accesible: validación con avisos, antispam (campo trampa + espera), consentimiento y envío por fetch. */
export function ContactForm() {
  const [st, setSt] = useState<St>('idle'), [errs, setErrs] = useState<Record<string, string>>({}), [len, setLen] = useState(0);
  const last = useRef(0), form = useRef<HTMLFormElement>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), g = (k: string) => String(f.get(k) || '').trim();
    if (g('_honey')) return; // los bots rellenan el campo oculto
    const v = { name: g('name'), email: g('email'), subject: g('subject'), message: g('message') }, er: Record<string, string> = {};
    if (v.name.length < 2) er.name = 'Escribe tu nombre.';
    if (!EMAIL.test(v.email)) er.email = 'Escribe un email válido, por ejemplo nombre@dominio.com.';
    if (v.message.length < 10) er.message = 'El mensaje es demasiado corto (mínimo 10 caracteres).';
    if (!f.get('consent')) er.consent = 'Debes aceptar el uso de tus datos para poder enviarlo.';
    setErrs(er);
    if (Object.keys(er).length) { setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0); return; }
    if (Date.now() - last.current < contact.cooldownMs) return setSt('err');
    setSt('sending');
    try {
      const r = await fetch(contact.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...v, _subject: `[Portfolio] ${v.subject} — ${v.name}`, _template: 'table', _captcha: 'false' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === 'false' || j.success === false) throw new Error();
      last.current = Date.now(); form.current?.reset(); setLen(0); setSt('ok');
    } catch { setSt('err'); }
  };
  const fld = (k: string) => ({ 'aria-invalid': errs[k] ? true : undefined, 'aria-describedby': errs[k] ? `e-${k}` : undefined } as const);
  const Err = ({ k }: { k: string }) => errs[k] ? <p id={`e-${k}`} className="ferr"><AlertTriangle size={14} aria-hidden="true" /> {errs[k]}</p> : null;
  return <form ref={form} className="cform card on-dark" onSubmit={submit} noValidate>
    <h3>Envíame un mensaje</h3>
    <p className="muted" style={{ fontSize: '.85rem' }}>Se envía directamente a mi correo, sin abrir tu gestor de email. Los campos son obligatorios.</p>
    <div className="two">
      <div><label className="label" htmlFor="cf-name">Nombre</label><input id="cf-name" name="name" className="field" autoComplete="name" required {...fld('name')} /><Err k="name" /></div>
      <div><label className="label" htmlFor="cf-email">Tu email</label><input id="cf-email" name="email" type="email" className="field" autoComplete="email" required {...fld('email')} /><Err k="email" /></div>
    </div>
    <div><label className="label" htmlFor="cf-subject">Motivo</label><select id="cf-subject" name="subject" className="field">{contact.subjects.map(s => <option key={s}>{s}</option>)}</select></div>
    <div><label className="label" htmlFor="cf-msg">Mensaje</label><textarea id="cf-msg" name="message" className="field" rows={5} maxLength={2000} required onChange={e => setLen(e.target.value.length)} {...fld('message')} /><div className="fcount" aria-hidden="true">{len}/2000</div><Err k="message" /></div>
    <input name="_honey" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <div><label className="chk"><input type="checkbox" name="consent" {...fld('consent')} /><span>Acepto que se use mi nombre y email solo para responder a este mensaje. El envío se gestiona con el servicio FormSubmit.</span></label><Err k="consent" /></div>
    <button type="submit" className="btn btn-main" disabled={st === 'sending'}>{st === 'sending' ? <><Loader2 size={18} className="spin" aria-hidden="true" />Enviando…</> : <><Send size={18} aria-hidden="true" />Enviar mensaje</>}</button>
    <p role="status" aria-live="polite" className={`fstat ${st}`}>{st === 'ok' && <><Check size={16} aria-hidden="true" /> ¡Mensaje enviado! Te responderé lo antes posible.</>}</p>
    {st === 'err' && <p role="alert" className="fstat err"><AlertTriangle size={16} aria-hidden="true" /> No se ha podido enviar. Espera unos segundos e inténtalo de nuevo, o escribe a <a href={`mailto:${profile.email}`}>{profile.email}</a>.</p>}
  </form>;
}
