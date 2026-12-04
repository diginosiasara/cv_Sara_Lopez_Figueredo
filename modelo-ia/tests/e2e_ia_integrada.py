import json,os,re,time
from playwright.sync_api import sync_playwright
BASE=os.environ.get('BASE_URL','http://localhost:8765')
FAKE_LIB=r'''window.__wl = window.__wl || { creados: [], borrados: [], interrumpido: 0, enCache: false };
export const prebuiltAppConfig = { model_list: [] };
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
export async function CreateMLCEngine(id, cfg) {
  const reg = cfg.appConfig.model_list[0];
  window.__wl.creados.push({ id, model: reg.model, lib: reg.model_lib });
  for (const p of [0.1, 0.5, 1]) { cfg.initProgressCallback({ progress: p, text: 'Cargando ' + Math.round(p * 100) + '%' }); await dormir(80); }
  window.__wl.enCache = true;
  return {
    unload: async () => {},
    interruptGenerate: () => { window.__wl.interrumpido++; window.__wl.stop = true; },
    chat: { completions: { create: async (o) => {
      window.__wl.peticion = o;
      const texto = window.__wl.respuesta || 'Sara trabaja como **auxiliar administrativa** en el SERMAS [1].';
      const trozos = texto.match(/[\s\S]{1,10}/g);
      window.__wl.stop = false;
      return { [Symbol.asyncIterator]() {
        let i = 0;
        return { next: async () => {
          if (window.__wl.stop || i >= trozos.length) return { done: true };
          await dormir(window.__wl.retardo || 15);
          return { done: false, value: { choices: [{ delta: { content: trozos[i++] } }] } };
        } };
      } };
    } } }
  };
}
export async function hasModelInCache() { return !!window.__wl.enCache; }
export async function deleteModelAllInfoInCache(id) { window.__wl.borrados.push(id); window.__wl.enCache = false; }
'''
def init(gpu='f16',chrome=False,sin_worker=True):
    g={'f16':"{requestAdapter:async()=>({features:new Set(['shader-f16']),info:{description:'GPU simulada'}})}",'f32':"{requestAdapter:async()=>({features:new Set([]),info:{description:'GPU sin f16'}})}",'no':None}[gpu]
    s="window.MODELOIA_OPCIONES={sinWorker:%s};"%('true' if sin_worker else 'false')
    s+="Object.defineProperty(navigator,'gpu',{value:%s,configurable:true});"%(g if g else 'undefined')
    if chrome: s+="""window.__cr={creada:0};window.LanguageModel={availability:async()=>'available',create:async(o)=>{window.__cr.creada++;if(o&&o.monitor)o.monitor({addEventListener:(_,f)=>{f({loaded:0.4});f({loaded:1})}});return {promptStreaming:()=>({getReader:()=>{const p=['Hola',' desde',' Chrome'];let i=0;return {read:async()=>i<p.length?{done:false,value:p[i++]}:{done:true}}}}),destroy(){}}}};"""
    return s
fallos=[]
def chk(c,msg):
    print(('  ✔ ' if c else '  ✘ ')+msg)
    if not c: fallos.append(msg)
def contexto(b,gpu='f16',chrome=False,fake=True,empaquetados=None,viewport=(1280,900)):
    ctx=b.new_context(viewport={'width':viewport[0],'height':viewport[1]}); ctx.add_init_script(init(gpu,chrome))
    if fake: ctx.route('**/modelo-ia/vendor/web-llm/index.js',lambda r:r.fulfill(body=FAKE_LIB,content_type='application/javascript'))
    if empaquetados is not None: ctx.route('**/modelo-ia/modelos/catalogo.json',lambda r:r.fulfill(body=json.dumps({'empaquetados':empaquetados}),content_type='application/json'))
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto(BASE+'/index.html'); pg.wait_for_selector('main#contenido'); pg.wait_for_timeout(1000)
    pg.evaluate("document.querySelector('.cc')&&document.querySelector('.cc').remove()"); pg.click('.mi-fab'); pg.wait_for_selector('#mi-panel:not([hidden])'); pg.wait_for_timeout(600)
    return ctx,pg,errs
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch()
    print('A · Oferta, progreso accesible y primera respuesta')
    ctx,pg,errs=contexto(b)
    chk(pg.locator('.mi-oferta').count()==1 and 'sin instalar nada' in pg.inner_text('.mi-oferta'),'con WebGPU se ofrece activar la IA integrada, sin instalar nada')
    chk(pg.locator('.mi-oferta button').count()==2,'ofrece «Activar» y «Ahora no»')
    pg.click('.mi-oferta >> text=Activar la IA integrada'); pg.wait_for_selector('.mi-msg progress',timeout=4000)
    chk(pg.get_attribute('.mi-msg progress','aria-label')=='Progreso de preparación de la IA','la barra de progreso tiene nombre accesible')
    pg.wait_for_selector('text=Listo: la IA integrada',timeout=8000)
    chk('IA integrada' in pg.inner_text('.mi-estado') and 'modelo recomendado' in pg.inner_text('.mi-estado'),'el estado muestra el motor: '+pg.inner_text('.mi-estado'))
    wl=pg.evaluate('window.__wl'); chk(len(wl['creados'])==1 and wl['creados'][0]['id']=='Llama-3.2-1B-Instruct-q4f16_1-MLC','arranca el modelo recomendado (variante f16)')
    chk(wl['creados'][0]['model'].startswith('https://huggingface.co/mlc-ai/') and '/vendor/web-llm/libs/' in wl['creados'][0]['lib'],'pesos desde Hugging Face (no empaquetados) y librería wasm empaquetada en la web')
    pg.fill('#mi-q','¿Qué experiencia tiene Sara?'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-msg.a:not(.mi-error) .mi-fuentes',timeout=8000); pg.wait_for_timeout(300)
    pet=pg.evaluate('window.__wl.peticion'); chk(pet['stream'] is True and pet['messages'][0]['role']=='system' and 'Contexto de la web' in pet['messages'][-1]['content'],'la petición lleva instrucciones y fragmentos de la web (RAG)')
    ult=pg.locator('.mi-msg.a >> nth=-1'); chk(ult.locator('strong').count()==1 and ult.locator('.mi-cita').count()>=1,'respuesta en Markdown con cita [1] accesible')
    pg.fill('#mi-q','¿Y la docencia?'); pg.keyboard.press('Enter'); pg.wait_for_function("document.querySelectorAll('.mi-msg.a:not(.mi-error)').length>=4",timeout=8000)
    chk(len(pg.evaluate('window.__wl.creados'))==1,'la segunda pregunta reutiliza el modelo ya cargado')
    chk(not errs,'sin errores de JavaScript: '+str(errs)); ctx.close()
    print('B · Detener una generación')
    ctx,pg,errs=contexto(b); pg.click('.mi-oferta >> text=Activar la IA integrada'); pg.wait_for_selector('text=Listo: la IA integrada',timeout=8000)
    pg.evaluate("window.__wl.respuesta='palabra '.repeat(80); window.__wl.retardo=60"); pg.fill('#mi-q','docencia FPE formadora'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-msg.a .mi-txt:not(:has(.mi-escribiendo))',timeout=8000); pg.wait_for_timeout(300)
    pg.click('.mi-enviar'); pg.wait_for_timeout(500); chk(pg.evaluate('window.__wl.interrumpido')>=1,'«Detener» interrumpe al motor'); chk('Respuesta detenida' in pg.inner_text('.mi-msg.a >> nth=-1'),'se conserva el texto recibido con aviso de detención'); ctx.close()
    print('C · Modelo empaquetado, y equipo sin f16')
    ctx,pg,errs=contexto(b,empaquetados=['Llama-3.2-1B-Instruct-q4f16_1-MLC']); pg.click('.mi-oferta >> text=Activar la IA integrada'); pg.wait_for_selector('text=Listo: la IA integrada',timeout=8000)
    m=pg.evaluate('window.__wl.creados[0].model'); chk(m.endswith('/modelo-ia/modelos/Llama-3.2-1B-Instruct-q4f16_1-MLC/resolve/main/') and 'huggingface' not in m,'con el modelo empaquetado lee los pesos de la propia web: '+m.replace(BASE,'')); ctx.close()
    ctx,pg,errs=contexto(b,gpu='f32'); pg.click('.mi-oferta >> text=Activar la IA integrada'); pg.wait_for_selector('text=Listo: la IA integrada',timeout=8000)
    chk(pg.evaluate('window.__wl.creados[0].id')=='Llama-3.2-1B-Instruct-q4f32_1-MLC','sin soporte f16 elige la variante de 32 bits'); ctx.close()
    print('D · Sin WebGPU: no se ofrece y, si se fuerza, el error es comprensible')
    ctx,pg,errs=contexto(b,gpu='no'); chk(pg.locator('.mi-oferta').count()==0,'sin WebGPU ni IA de Chrome no se muestra la oferta')
    pg.evaluate("ModeloIA.Config.nuevo('integrada')"); pg.fill('#mi-q','docencia FPE formadora'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-error',timeout=8000)
    er=pg.inner_text('.mi-error'); chk('WebGPU' in er or 'tarjeta gráfica' in er,'explica que falta WebGPU: '+er.replace('\n',' ')[:110]); chk(pg.locator('.mi-error >> text=Buscar en la web sin IA').count()==1,'ofrece la búsqueda sin IA como alternativa'); ctx.close()
    print('E · Ajustes de la IA integrada')
    ctx,pg,errs=contexto(b); pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.click('[data-a="nuevo"]'); pg.select_option('#mi-n-plantilla','integrada'); pg.click('[data-a="crear"]'); pg.wait_for_function("document.querySelectorAll('#mi-wl-modelo option').length>=5",timeout=6000)
    chk(pg.locator('[data-solo="srv"]').first.is_hidden() and pg.locator('[data-solo="wl"]').first.is_visible(),'se muestran las opciones de IA integrada y se ocultan las de servidor'); chk('✓' in pg.inner_text('#mi-wl-sop'),'comprueba la compatibilidad: '+pg.inner_text('#mi-wl-sop')[:70])
    chk('recomendado' in pg.inner_text('#mi-wl-modelo'),'el modelo recomendado está marcado')
    pg.select_option('#mi-wl-modelo','qwen-2.5-0.5b'); pg.wait_for_timeout(300); chk(pg.evaluate("ModeloIA.Config.activo().modelo")=='qwen-2.5-0.5b','al elegir un modelo se guarda en el perfil')
    pg.click('[data-a="wl-preparar"]'); pg.wait_for_selector('#mi-wl-prog:not([hidden])',timeout=4000); pg.wait_for_selector('#mi-wl-estado.ok',timeout=8000); chk('listo' in pg.inner_text('#mi-wl-estado'),'«Descargar y preparar ahora»: '+pg.inner_text('#mi-wl-estado'))
    pg.once('dialog',lambda d:d.accept()); pg.click('[data-a="wl-borrar"]'); pg.wait_for_timeout(400); chk(pg.evaluate('window.__wl.borrados')==['Qwen2.5-0.5B-Instruct-q4f16_1-MLC'],'«Borrar del navegador» elimina ese modelo de la caché'); ctx.close()
    print('F · IA integrada de Chrome')
    ctx,pg,errs=contexto(b,gpu='no',chrome=True,fake=False); chk('Chrome' in pg.inner_text('.mi-oferta'),'sin WebGPU pero con la IA de Chrome, ofrece esa')
    pg.click('.mi-oferta >> text=Activar la IA de Chrome'); pg.wait_for_selector('text=Listo: la IA integrada',timeout=6000); chk(pg.evaluate('window.__cr.creada')>=1,'prepara el modelo de Chrome')
    pg.fill('#mi-q','docencia FPE formadora'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-msg.a:not(.mi-error) .mi-fuentes',timeout=6000); chk('Hola desde Chrome' in pg.inner_text('.mi-msg.a >> nth=-1'),'responde con la IA de Chrome'); ctx.close()
    print('G · Librería REAL vendida (sin simulación)')
    ctx,pg,errs=contexto(b,gpu='no',fake=False)
    r=pg.evaluate("""async()=>{const lib=await import(location.origin+'/modelo-ia/vendor/web-llm/index.js');const cat=await (await fetch('/modelo-ia/vendor/web-llm/modelos.json')).json();const ids=new Set(lib.prebuiltAppConfig.model_list.map(x=>x.model_id));const falta=[];for(const m of cat.modelos)for(const v of Object.values(m.variantes))if(!ids.has(v.id))falta.push(v.id);return {funciones:['CreateMLCEngine','CreateWebWorkerMLCEngine','hasModelInCache','deleteModelAllInfoInCache','WebWorkerMLCEngineHandler'].map(k=>k+':'+typeof lib[k]),falta,total:cat.modelos.length}}""")
    chk(all(f.endswith('function') for f in r['funciones']) and not r['falta'],'la librería real carga y contiene los %d modelos del catálogo'%r['total'])
    pg.evaluate("ModeloIA.Config.nuevo('integrada')"); pg.fill('#mi-q','docencia FPE formadora'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-error',timeout=10000)
    chk('WebGPU' in pg.inner_text('.mi-error') or 'tarjeta gráfica' in pg.inner_text('.mi-error'),'con la librería real y sin WebGPU, el fallo es comprensible'); ctx.close()
    print('H · Móvil')
    ctx,pg,errs=contexto(b,viewport=(390,780)); chk(pg.locator('.mi-oferta').count()==1,'la oferta aparece en móvil'); rr=pg.evaluate("(()=>{const r=document.getElementById('mi-panel').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth,innerHeight]})()"); chk(rr[0]>=0 and rr[2]<=rr[4]+1 and rr[3]<=rr[5],'el panel cabe: '+str([round(x) for x in rr])); ctx.close()
    b.close()
  print('\nRESULTADO:','TODO CORRECTO' if not fallos else f'{len(fallos)} fallos: {fallos}')
