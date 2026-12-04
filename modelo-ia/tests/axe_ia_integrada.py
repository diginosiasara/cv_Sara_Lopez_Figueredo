import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from e2e_ia_integrada import *
AXE=open(os.environ.get('AXE_PATH','node_modules/axe-core/axe.min.js'),encoding='utf8').read()
def axe(pg,etiqueta):
    pg.evaluate(AXE)
    r=pg.evaluate("axe.run(document.querySelector('#mi-panel'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ej:v.nodes[0].html.slice(0,130)})))")
    print(f'{etiqueta}: {len(r)} problemas'); [print('   -',v['impact'],v['id'],'x'+str(v['n']),v['ej']) for v in r]; return len(r)
tot=0
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for esq in ('light','dark'):
        print('—',esq)
        ctx=b.new_context(viewport={'width':1280,'height':900},color_scheme=esq); ctx.add_init_script(init('f16'))
        ctx.route('**/modelo-ia/vendor/web-llm/index.js',lambda r:r.fulfill(body=FAKE_LIB,content_type='application/javascript'))
        pg=ctx.new_page(); pg.goto(BASE+'/index.html'); pg.wait_for_selector('main#contenido'); pg.wait_for_timeout(1000); pg.evaluate("document.querySelector('.cc')&&document.querySelector('.cc').remove()")
        pg.click('.mi-fab'); pg.wait_for_selector('.mi-oferta',timeout=6000); pg.wait_for_timeout(400); tot+=axe(pg,'oferta de la IA integrada')
        pg.click('.mi-oferta >> text=Activar la IA integrada'); pg.wait_for_selector('.mi-msg progress',timeout=4000); tot+=axe(pg,'progreso de preparación')
        pg.wait_for_selector('text=Listo: la IA integrada',timeout=8000); tot+=axe(pg,'IA lista')
        pg.click('button[aria-label="Abrir ajustes del asistente"]'); pg.wait_for_function("document.querySelectorAll('#mi-wl-modelo option').length>=5",timeout=6000); pg.wait_for_timeout(300); tot+=axe(pg,'ajustes · IA integrada (WebLLM)')
        pg.select_option('#mi-prov','chrome'); pg.wait_for_timeout(300); tot+=axe(pg,'ajustes · IA de Chrome')
        ctx.close()
    b.close()
print('\nTOTAL de problemas:',tot)
