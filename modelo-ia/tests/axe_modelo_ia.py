import json
from playwright.sync_api import sync_playwright
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'e2e_modelo_ia.py'),encoding='utf8').read().split("estado={")[0])
AXE=open(os.environ.get('AXE_PATH','node_modules/axe-core/axe.min.js'),encoding='utf8').read()
def correr(pg,etiqueta,ctx='#mi-panel'):
    pg.evaluate(AXE)
    r=pg.evaluate("sel=>axe.run(document.querySelector(sel),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ayuda:v.help,ej:v.nodes[0].html.slice(0,140),res:v.nodes[0].failureSummary.slice(0,160)})))",ctx)
    print(f'{etiqueta}: {len(r)} problemas')
    for v in r: print('   -',v['impact'],v['id'],'x'+str(v['n']),'|',v['ayuda'],'|',v['ej'])
    return r
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for esquema in ('light','dark'):
        ctx=b.new_context(viewport={'width':1280,'height':900},color_scheme=esquema); ctx.add_init_script(INIT); pg=ctx.new_page()
        pg.goto(BASE+'/index.html'); pg.wait_for_selector('main#contenido'); pg.wait_for_timeout(1200); pg.evaluate("document.querySelector('.cc')&&document.querySelector('.cc').remove()")
        pg.click('.mi-fab'); pg.wait_for_selector('#mi-panel:not([hidden])'); pg.wait_for_timeout(500)
        print('—',esquema)
        correr(pg,'chat (bienvenida y atajos)')
        pg.click('.mi-chip >> nth=1'); pg.wait_for_selector('.mi-msg.a .mi-res'); pg.wait_for_timeout(400); correr(pg,'chat con resultados y acciones')
        pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.wait_for_selector('.mi-aj h3'); pg.click('[data-a="nuevo"]'); pg.wait_for_timeout(200); correr(pg,'ajustes (perfil nuevo abierto)')
        pg.select_option('#mi-prov','gemini'); pg.wait_for_timeout(200); correr(pg,'ajustes con Gemini (clave visible)')
        ctx.close()
    b.close()
