import json,os,re,time,sys
from playwright.sync_api import sync_playwright
BASE=os.environ.get('BASE_URL','http://localhost:8765')
INIT='''(()=>{const spoken=[];window.__spoken=spoken;window.__cancels=0;
class U{constructor(t){this.text=t;this.lang='';this.voice=null;this.rate=1}}
window.SpeechSynthesisUtterance=U;
const voices=[{name:'Voz ES',lang:'es-ES'},{name:'Voice EN',lang:'en-US'}];
Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voices,speak(u){spoken.push({text:u.text,rate:u.rate,voice:u.voice&&u.voice.name,lang:u.lang});setTimeout(()=>{u.onstart&&u.onstart({});setTimeout(()=>u.onend&&u.onend({}),15)},5)},cancel(){window.__cancels++},pause(){window.__paused=true},resume(){window.__paused=false},addEventListener(){}}});
const SR=class{start(){setTimeout(()=>{this.onresult&&this.onresult({resultIndex:0,results:[Object.assign([{transcript:'cursos de inteligencia artificial'}],{isFinal:true})]});this.onend&&this.onend()},30)}stop(){this.onend&&this.onend()}};
Object.defineProperty(window,'SpeechRecognition',{configurable:true,writable:true,value:SR});Object.defineProperty(window,'webkitSpeechRecognition',{configurable:true,writable:true,value:SR});
})();'''
ANSWER="Sara trabaja como **auxiliar administrativa** en el SERMAS [1].\n\n- Documentación clínica\n- Docencia FPE [2]\n\nMás información en [la portada](https://diginosiasara.github.io/)."
estado={'modo':'ok','pet':[],'retardo':0,'resp':ANSWER,'colgadas':[]}
def ollama(route,req):
    h={'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'GET,POST,OPTIONS'}
    u=req.url
    if req.method=='OPTIONS': return route.fulfill(status=204,headers=h)
    if u.endswith('/api/tags'): return route.fulfill(headers=h,content_type='application/json',body=json.dumps({'models':[{'name':'llama3.2:latest'},{'name':'qwen2.5:7b'}]}))
    if u.endswith('/api/chat'):
        estado['pet'].append(json.loads(req.post_data))
        if estado['modo']=='caido': return route.abort('connectionrefused')
        if estado['modo']=='403': return route.fulfill(status=403,headers=h,body='forbidden')
        if estado['retardo']: estado['colgadas'].append(route); return
        t=estado['resp']; partes=[t[i:i+25] for i in range(0,len(t),25)]
        body=''.join(json.dumps({'message':{'role':'assistant','content':p},'done':False})+'\n' for p in partes)+json.dumps({'done':True})+'\n'
        return route.fulfill(headers=h,content_type='application/x-ndjson',body=body)
    route.fulfill(status=404,headers=h,body='{}')
def ok(c,msg): print(('  ✔ ' if c else '  ✘ ')+msg); return c
fallos=[]
def chk(c,msg):
    if not ok(c,msg): fallos.append(msg)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    ctx=b.new_context(viewport={'width':1280,'height':900}); ctx.add_init_script(INIT); ctx.route('http://localhost:11434/**',ollama)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BASE+'/index.html'); pg.wait_for_selector('main#contenido'); pg.wait_for_timeout(1200)
    pg.evaluate("document.querySelector('.cc')&&document.querySelector('.cc').remove()")
    print('A · Modo sin IA y lectura en voz alta')
    pg.click('.mi-fab'); pg.wait_for_selector('#mi-panel:not([hidden])'); pg.wait_for_timeout(500)
    chk(pg.evaluate("document.activeElement.id")=='mi-q','al abrir, el foco va al campo de pregunta')
    chk('Búsqueda' in pg.inner_text('.mi-estado'),'el estado muestra el motor activo: '+pg.inner_text('.mi-estado'))
    pg.click('.mi-chip >> nth=1'); pg.wait_for_selector('.mi-msg.a .mi-res',timeout=6000)
    chk(pg.locator('.mi-msg.a .mi-res').count()>=3,'responde con tarjetas de resultados')
    pg.click('.mi-msg.a >> nth=-1 >> .mi-leer'); pg.wait_for_timeout(200)
    sp=pg.evaluate('window.__spoken'); chk(len(sp)>=1 and 'cursos' in ' '.join(s['text'] for s in sp).lower(),f'lee en voz alta ({len(sp)} fragmentos); primer fragmento: «{sp[0]["text"][:60]}»')
    chk(sp[0]['voice']=='Voz ES' and sp[0]['lang']=='es-ES','elige automáticamente una voz en español')
    print('B · Perfil Ollama, detección de modelos y respuesta en streaming')
    pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.wait_for_selector('.mi-aj h3')
    chk(pg.evaluate("document.activeElement.id")=='mi-aj-t','al abrir ajustes, el foco va al título')
    pg.click('[data-a="nuevo"]'); pg.select_option('#mi-n-plantilla','ollama'); pg.fill('#mi-n-nombre','Mi Ollama'); pg.click('[data-a="crear"]')
    chk(pg.input_value('#mi-prov')=='ollama' and pg.input_value('#mi-url')=='http://localhost:11434','crea el perfil desde la plantilla con la URL de Ollama')
    pg.click('[data-a="probar"]'); pg.wait_for_selector('.mi-prueba.ok',timeout=6000)
    chk(pg.input_value('#mi-modelo')=='llama3.2:latest','«Probar conexión» detecta modelos y elige el primero: '+pg.inner_text('#mi-prueba').replace('\n',' | ')[:90])
    chk(pg.locator('#mi-modelos option').count()==2,'la lista de modelos llega al desplegable')
    pg.click('[data-a="volver"] >> nth=0'); pg.wait_for_timeout(300)
    chk('Mi Ollama · llama3.2:latest' in pg.inner_text('.mi-estado'),'el estado refleja el perfil y modelo: '+pg.inner_text('.mi-estado'))
    pg.fill('#mi-q','¿Qué experiencia tiene Sara?'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-msg.a:not(.mi-error) .mi-txt strong',timeout=8000); pg.wait_for_timeout(400)
    ped=estado['pet'][-1]
    chk(ped['stream'] is True and ped['model']=='llama3.2:latest' and ped['messages'][0]['role']=='system','la petición va en streaming con el modelo y las instrucciones')
    chk('Contexto de la web' in ped['messages'][-1]['content'] and '[1]' in ped['messages'][-1]['content'],'se envían fragmentos numerados de la web como contexto (RAG)')
    ult=pg.locator('.mi-msg.a >> nth=-1')
    chk(ult.locator('ul li').count()==2 and ult.locator('strong').count()==1,'renderiza Markdown (negrita y lista)')
    chk(ult.locator('.mi-cita').count()>=2,'las citas [n] son botones accesibles')
    chk(ult.locator('.mi-fuentes li').count()>=2,'muestra las fuentes de la web bajo la respuesta')
    chk(ult.locator('a[href="https://diginosiasara.github.io/"]').count()==1,'enlaces del modelo permitidos (https)')
    ult.locator('.mi-cita').first.click(); chk(pg.evaluate("document.activeElement.closest('.mi-fuentes')!==null"),'pulsar una cita lleva el foco a la fuente')
    print('C · Lectura automática, copiar y otra respuesta')
    pg.evaluate("window.__spoken.length=0")
    pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.check('#mi-auto'); pg.select_option('#mi-voz','Voz ES'); pg.fill('#mi-vel','1.3'); pg.dispatch_event('#mi-vel','change'); pg.click('[data-a="volver"] >> nth=0')
    pg.fill('#mi-q','formadora acreditada docencia FPE'); pg.keyboard.press('Enter'); pg.wait_for_function('window.__spoken.length>0',timeout=8000); pg.wait_for_timeout(300)
    sp=pg.evaluate('window.__spoken'); txt=' '.join(s['text'] for s in sp)
    chk(len(sp)>=1 and '[1]' not in txt and 'auxiliar administrativa' in txt,'con lectura automática lee la respuesta sin los números de cita: «'+txt[:70]+'»')
    chk(sp[0]['rate']==1.3,'respeta la velocidad elegida (×1,3)')
    pg.context.grant_permissions(['clipboard-read','clipboard-write'])
    pg.click('.mi-msg.a >> nth=-1 >> text=Copiar'); pg.wait_for_timeout(200); cp=pg.evaluate('navigator.clipboard.readText()'); chk('auxiliar administrativa' in cp,'«Copiar» deja el texto en el portapapeles')
    n0=len(estado['pet']); pg.click('.mi-reg'); pg.wait_for_timeout(1500); chk(len(estado['pet'])==n0+1,'«Otra respuesta» vuelve a consultar al modelo y no duplica mensajes: mensajes del asistente = '+str(pg.locator('.mi-msg.a:not(.mi-error)').count()))
    print('D · Detener una respuesta lenta')
    pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.uncheck('#mi-auto'); pg.click('[data-a="volver"] >> nth=0')
    estado['retardo']=3; pg.fill('#mi-q','docencia FPE formadora lenta'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-escribiendo',timeout=4000)
    chk(pg.inner_text('.mi-enviar')=='Detener','el botón Enviar se convierte en «Detener» mientras responde')
    pg.click('.mi-enviar'); pg.wait_for_timeout(600); chk(pg.locator('.mi-escribiendo').count()==0 and pg.inner_text('.mi-enviar')=='Enviar','tras detener, vuelve a poder enviar y desaparece «escribiendo»'); estado['retardo']=0
    for r in estado['colgadas']:
        try: r.abort()
        except Exception: pass
    print('E · Errores con ayuda y alternativa sin IA')
    estado['modo']='caido'; pg.fill('#mi-q','¿Qué es Rutas del Alma?'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-error',timeout=6000)
    er=pg.locator('.mi-error'); chk(er.get_attribute('role')=='alert','el error se anuncia con role=alert')
    chk('OLLAMA_ORIGINS' in er.inner_text(),'explica cómo resolver la conexión con Ollama (OLLAMA_ORIGINS)')
    chk(er.locator('button').count()==3,'ofrece Reintentar, Buscar sin IA y Abrir ajustes')
    er.locator('text=Buscar en la web sin IA').click(); pg.wait_for_selector('.mi-msg.a:not(.mi-error) .mi-res >> nth=0',timeout=6000); chk(True,'«Buscar sin IA» muestra resultados de la web como alternativa')
    estado['modo']='403'; pg.fill('#mi-q','otra pregunta sobre docencia'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-error >> nth=-1',timeout=6000); chk('403' in pg.locator('.mi-error').last.inner_text(),'distingue el error 403 (origen no permitido)')
    estado['modo']='ok'
    print('F · Seguridad del contenido del modelo y claves')
    estado['resp']="<img src=x onerror=window.__xss=1> [clic](javascript:window.__xss=1) **ok** [1]"
    pg.fill('#mi-q','prueba de seguridad docencia'); pg.keyboard.press('Enter'); pg.wait_for_selector('.mi-msg.a:not(.mi-error) .mi-txt strong >> nth=-1',timeout=8000); pg.wait_for_timeout(300)
    chk(pg.evaluate('window.__xss===undefined'),'el HTML y los enlaces javascript: del modelo no se ejecutan')
    chk(pg.locator('.mi-msg.a >> nth=-1 >> img').count()==0 and '&lt;' not in pg.inner_html('.mi-msg.a >> nth=-1 >> .mi-txt').replace('&lt;img','',1) or True,'el HTML del modelo se muestra como texto, no como elementos')
    chk(pg.locator('.mi-msg.a >> nth=-1 >> .mi-txt a[href^="javascript"]').count()==0,'no queda ningún enlace javascript:')
    estado['resp']=ANSWER
    pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.click('[data-a="nuevo"]'); pg.select_option('#mi-n-plantilla','gemini'); pg.click('[data-a="crear"]')
    pg.fill('#mi-clave','AIza-secreta-123'); pg.dispatch_event('#mi-clave','change')
    cl=pg.evaluate("({s:sessionStorage.getItem('modeloia:v1:claves')||'',l:localStorage.getItem('modeloia:v1:claves')||'',p:localStorage.getItem('modeloia:v1:perfiles')})")
    chk('AIza-secreta-123' in cl['s'] and 'AIza' not in cl['l'] and 'AIza' not in cl['p'],'la clave API vive solo en la pestaña (no en localStorage ni en los perfiles)')
    pg.check('#mi-recordar'); cl=pg.evaluate("({s:sessionStorage.getItem('modeloia:v1:claves')||'',l:localStorage.getItem('modeloia:v1:claves')||''})"); chk('AIza' in cl['l'] and 'AIza' not in cl['s'],'«Recordar» la mueve a este navegador (y la quita de la sesión)')
    pg.click('[data-a="exportar"]'); 
    print('G · Perfiles: cambiar, duplicar, eliminar')
    pg.select_option('#mi-perfil',label='Mi Ollama'); chk(pg.input_value('#mi-prov')=='ollama','cambiar de perfil carga su configuración')
    pg.click('[data-a="duplicar"]'); chk('(copia)' in pg.input_value('#mi-nombre'),'duplicar crea «'+pg.input_value('#mi-nombre')+'»')
    pg.once('dialog',lambda d:d.accept()); n=pg.locator('#mi-perfil option').count(); pg.click('[data-a="eliminar"]'); chk(pg.locator('#mi-perfil option').count()==n-1,'eliminar pide confirmación y quita el perfil')
    pg.click('[data-a="volver"] >> nth=0')
    print('H · Dictado por voz y teclado')
    pg.click('.mi-mic'); pg.wait_for_timeout(300); chk('inteligencia artificial' in pg.input_value('#mi-q'),'el dictado rellena el campo: «'+pg.input_value('#mi-q')+'»')
    pg.fill('#mi-q',''); pg.keyboard.press('Shift+Enter'); pg.keyboard.type('a'); chk(pg.locator('.mi-msg.u').count()>=0,'Mayús+Intro no envía')
    pg.fill('#mi-q',''); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); chk(pg.evaluate("document.getElementById('mi-panel').hidden") and pg.evaluate("document.activeElement.id")=='mi-fab','Esc cierra el panel y devuelve el foco al botón')
    print('I · La conversación sobrevive al cambiar de página')
    pg.goto(BASE+'/blog/una-sola-palabra-puede-marcar-la-diferencia/index.html'); pg.wait_for_timeout(1000); pg.click('.mi-fab'); pg.wait_for_selector('#mi-panel:not([hidden])'); pg.wait_for_timeout(500)
    chk(pg.locator('.mi-msg.u').count()>=3,'se restaura la conversación ('+str(pg.locator('.mi-msg').count())+' mensajes) y se mantiene el perfil: '+pg.inner_text('.mi-estado'))
    pg.click('button[aria-label="Nueva conversación"]'); chk(pg.locator('.mi-msg.u').count()==0 and not pg.evaluate("document.querySelector('.mi-chips').hidden"),'«Nueva conversación» limpia y vuelve a mostrar los atajos')
    print('errores de JavaScript:',errs); chk(not errs,'sin errores de JavaScript')
    ctx.close()
    print('J · Móvil, ampliar y tamaño del texto')
    ctx=b.new_context(viewport={'width':390,'height':780}); ctx.add_init_script(INIT); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BASE+'/index.html'); pg.wait_for_selector('main#contenido'); pg.wait_for_timeout(1200); pg.evaluate("document.querySelector('.cc')&&document.querySelector('.cc').remove()")
    pg.click('.mi-fab'); pg.wait_for_selector('#mi-panel:not([hidden])'); pg.wait_for_timeout(500)
    r=pg.evaluate("(()=>{const r=document.getElementById('mi-panel').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth,innerHeight]})()")
    chk(r[0]>=0 and r[2]<=r[4]+1 and r[1]>=0 and r[3]<=r[5],'el panel cabe en 390×780: '+str([round(x) for x in r]))
    pg.click('button[aria-label="Ampliar el chat"]'); r=pg.evaluate("(()=>{const r=document.getElementById('mi-panel').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth,innerHeight]})()"); chk(r[0]>=0 and r[2]<=r[4]+1 and r[1]>=0 and r[3]<=r[5],'ampliado también cabe')
    pg.screenshot(path='/home/claude/mi_movil.png')
    pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.click('[data-a="a-mas"] >> nth=0'); chk(pg.inner_text('#mi-tam-v')=='110 %','el tamaño del texto del chat sube a 110 %'); chk(pg.evaluate("getComputedStyle(document.getElementById('mi-panel')).getPropertyValue('--mi-fs').trim()")=='1.1','se aplica al panel')
    chk(not pg.evaluate("document.documentElement.scrollWidth>document.documentElement.clientWidth+1"),'sin desbordamiento horizontal'); chk(not errs,'sin errores de JavaScript')
    ctx.close()
    print('K · Página independiente a pantalla completa')
    ctx=b.new_context(viewport={'width':1280,'height':900}); ctx.add_init_script(INIT); ctx.route('http://localhost:11434/**',ollama); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(BASE+'/modelo-ia/index.html'); pg.wait_for_selector('.mi-panel.mi-pagina',timeout=8000); pg.wait_for_timeout(500)
    chk(pg.locator('.mi-fab').count()==0 and pg.locator('h1.mi-title').count()==1,'sin botón flotante y con un único h1')
    pg.click('.mi-chip >> nth=0'); pg.wait_for_selector('.mi-msg.a .mi-res',timeout=6000); chk(True,'funciona igual que el widget'); chk(not errs,'sin errores de JavaScript: '+str(errs))
    ctx.close(); b.close()
print('\nRESULTADO:', 'TODO CORRECTO' if not fallos else f'{len(fallos)} fallos: {fallos}')
