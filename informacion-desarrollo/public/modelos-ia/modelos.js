/* Configuración del asistente. Guarda en localStorage 'sl-ai' (el mismo que lee el chat). */
const KEY = 'sl-ai';
const D = { mode: 'auto', ollama: { url: 'http://localhost:11434', model: '' }, openai: { url: 'http://localhost:1234/v1', key: '', model: '' }, anthropic: { key: '', model: 'claude-haiku-5-5' },
  voice: { auto: false, name: '', rate: 1, pitch: 1, volume: 1 },
  adv: { style: 'normal', hist: 6, persist: false, tools: true, temp: 0.4, maxTokens: 700, useCV: true, stream: true, k: 4, timeout: 60, remember: true, system: 'Eres el asistente del portfolio de Sara López-Figueredo Sainz. Responde en español, breve y amable, usando solo el contexto aportado. Si no sabes algo, dilo y sugiere contactar por email.' } };
const $ = s => document.querySelector(s), fields = [...document.querySelectorAll('[name]')];
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const put = (o, p, v) => { const a = p.split('.'), l = a.pop(); a.reduce((x, k) => x[k] ??= {}, o)[l] = v; };
const rd = s => { try { return JSON.parse(s || '{}'); } catch { return {}; } };
const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' ? merge(a[k] || {}, b[k]) : b[k]; return a; };
const say = (t, c = '') => { const s = $('#st'); s.textContent = t; s.className = c; };

const load = () => merge(merge(structuredClone(D), rd(localStorage.getItem(KEY))), rd(sessionStorage.getItem(KEY + '-keys')));
function fill(c) {
  fields.forEach(el => { if (el.type === 'radio') el.checked = el.value === c.mode; else { const v = get(c, el.name); if (el.type === 'checkbox') el.checked = !!v; else el.value = v ?? ''; } });
  sync();
}
function read() {
  const c = structuredClone(D);
  fields.forEach(el => { if (el.type === 'radio') { if (el.checked) c.mode = el.value; } else put(c, el.name, el.type === 'checkbox' ? el.checked : el.type === 'number' || el.type === 'range' ? el.valueAsNumber : el.value.trim()); });
  return c;
}
function sync() {
  const mode = fields.find(e => e.type === 'radio' && e.checked)?.value;
  document.querySelectorAll('[data-modes]').forEach(s => { s.hidden = !s.dataset.modes.split(' ').includes(mode); });
  $('#tout').textContent = $('[name="adv.temp"]').value;
}
function save(c) {
  const keys = { openai: { key: c.openai.key }, anthropic: { key: c.anthropic.key } };
  if (!c.adv.remember) { sessionStorage.setItem(KEY + '-keys', JSON.stringify(keys)); c.openai.key = c.anthropic.key = ''; } else sessionStorage.removeItem(KEY + '-keys');
  localStorage.setItem(KEY, JSON.stringify(c));
}
const J = async (u, h = {}) => { const r = await fetch(u, { headers: h, signal: AbortSignal.timeout(4000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
async function listModels(c, mode) {
  if (mode === 'ollama') return (await J(c.ollama.url + '/api/tags')).models.map(m => m.name);
  if (mode === 'openai') return (await J(c.openai.url + '/models', c.openai.key ? { Authorization: 'Bearer ' + c.openai.key } : {})).data.map(m => m.id);
  return (await J('https://api.anthropic.com/v1/models', { 'x-api-key': c.anthropic.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' })).data.map(m => m.id);
}
async function detect() {
  const c = read(); if (c.mode === 'local') return say('El modo «Solo CV» no necesita conexión.', 'ok');
  say('Comprobando conexión…');
  for (const m of c.mode === 'auto' ? ['ollama', 'openai', 'anthropic'] : [c.mode]) {
    try {
      const l = await listModels(c, m); $('#models').replaceChildren(...l.map(n => Object.assign(document.createElement('option'), { value: n })));
      return say(`✓ Conectado (${m}). ${l.length} modelos disponibles: ${l.slice(0, 6).join(', ')}${l.length > 6 ? '…' : ''}`, 'ok');
    } catch { /* probar el siguiente */ }
  }
  say('✗ No se pudo conectar. Revisa la URL, que el programa esté en marcha y el permiso de origen (CORS). Ver guía.', 'err');
}
$('#f').addEventListener('submit', e => { e.preventDefault(); save(read()); say('✓ Guardado. El asistente del portfolio usará esta configuración.', 'ok'); });
$('#f').addEventListener('input', sync);
$('#detect').addEventListener('click', detect);
$('#reset').addEventListener('click', () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY + '-keys'); fill(structuredClone(D)); say('Configuración restablecida (modo Automático).', 'ok'); });
$('#preset').addEventListener('change', e => { if (e.target.value) { $('[name="openai.url"]').value = e.target.value; } });
function voices() {
  const s = $('[name="voice.name"]'); if (!('speechSynthesis' in window)) return;
  const want = s.value || load().voice.name, l = speechSynthesis.getVoices().sort((a, b) => b.lang.startsWith('es') - a.lang.startsWith('es'));
  s.replaceChildren(new Option('Predeterminada del sistema', ''), ...l.map(v => new Option(`${v.name} (${v.lang})`, v.name))); s.value = want;
}
$('#tv').addEventListener('click', () => {
  if (!('speechSynthesis' in window)) return say('Tu navegador no admite lectura en voz alta.', 'err');
  const c = read().voice, u = new SpeechSynthesisUtterance('Hola, soy el asistente de Sara. Así sonará la lectura de mis respuestas.'), v = speechSynthesis.getVoices().find(x => x.name === c.name);
  u.lang = v?.lang || 'es-ES'; if (v) u.voice = v; u.rate = c.rate; u.pitch = c.pitch; u.volume = c.volume; speechSynthesis.cancel(); speechSynthesis.speak(u);
});
if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', voices);
voices(); fill(load());
