export const ECG = 'M0 60H380l20-8 18 8h40l14-6 10 6h40l16 6 12-52 18 96 14-44h60l20-10 22 10H1200';
/** Separador decorativo: electrocardiograma animado entre secciones. */
export function Pulse() {
  return <svg className="ecg alt" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path className="ecg-base" d={ECG} /><path className="ecg-pulse" pathLength={1} d={ECG} /></svg>;
}
