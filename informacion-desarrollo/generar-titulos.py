import zipfile,re,json,unicodedata,collections
dec=lambda s:re.sub(r'#U([0-9a-fA-F]{4})',lambda m:chr(int(m.group(1),16)),s)
nz=lambda s:re.sub(' +',' ',re.sub(r'[^a-z0-9 ]',' ',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()))
SKIP=r'resolucion|notificacion|justificante|admision|asesoramiento|registro decision|estimatoria|tasa|acreditacion|certificacion provisional|informe mdmd|recomendaciones de estilo|evaluacion registro'
CATS=[('Ciberseguridad',r'ciberseg|amenazas|vulnerab|seguridad del sistema|seguridad de la red|gobernanza riesgo|seguridad en la nube|postura de seguridad|infraestructura de seguridad|ibm y seguridad|medidas de segurida|seguridad en la economia'),
('IA y Machine Learning',r'\bia\b|inteligencia artificial|machine learning|aprendizaje|vision|openai|copilot|gemini|\bai\b|reconocimiento|transcripcion|generativ|cognitive|language understanding|voz|lenguaje|chat|agrupacion|clasificacion de imagenes|deteccion|mineria|texto|traduc'),
('Datos y Business Intelligence',r'power bi|datos|data|sql|synapse|dax|purview|analytics|analisis|big data|cloudera|hadoop|oracle|apex|visualiz|ciencia|tabular|dato\b|spark|python|calculo|pbi'),
('Cloud y Microsoft',r'azure|cloud|nube|microsoft|teams|power apps|power platform|iot|office|word 2016|windows|onenote|ibm'),
('Desarrollo web y software',r'web|pagina|html|programacion|django|flask|testing|debugging|github|software|ifcd0110|desarrollo|digital world|design|ibmdesign|badge'),
('Prevención y riesgos laborales',r'riesgo|prevencion|estres|pantallas|psicosociales|quimicos|biologicos|manipulacion de alimentos|higiene'),
('Salud y sector sanitario',r'sanit|salud|paciente|atencion primaria|calidad asistencial|comunitaria|epsalud|dase|ghce|asistencia|hospital|facturacion|gestores formadrid|subdireccion general'),
('Docencia y formación',r'docencia|formacion profesional|proyecto educativo|ssce|educad|educacion|formacion avanzada|formador'),
('Administración pública y competencias digitales',r'administracion|funcionari|empleado publico|competencias digitales|convivencia digital|identidad digital|firma digital|certificados digitales|tic|gobierno abierto|open data|adapta|teletrabajo|nexus|derechos|ley|servicios sociales|proteccion|conocimiento nivel|resolucion de problemas|solucion de problemas|dispositivos|conflictos|buen trato|tratato|copetecias|competrencias'),
('Marketing, negocio y gestión',r'marketing|comercio|commerce|ventas|mba|master|negocio|empresa|redes sociales|community|proyectos|agile|customer|business|activate|miriada|tesoreria|contables|mf0|uc0|recursos humanos|promocion|comunicacion|escritura|interpersonales|tiempo|estrategia|productividad|habilidades|trabajo|alta calidad|mkt|innovacion|demanda'),
('Diseño y audiovisual',r'artes plasticas|imagen y sonido|diseno|grafic|video')]
ISS=[('IBM SkillsBuild',r'ibm|skillsbuild|bejob'),('Cisco',r'cisco'),('LinkedIn Learning',r'certificadodefinalizacion'),('Cloudera',r'cloudera|hadoop'),('Coursera',r'coursera'),('MiríadaX',r'miriada'),('Unimooc',r'unimooc'),('Google',r'gemini|google'),('Udemy',r'^uc-[0-9a-f]'),('FUNDAE',r'fundae'),('Microsoft',r'azure|power bi|power apps|microsoft|purview|teams|synapse|dax|copilot|ms-700|power platform')]
z=zipfile.ZipFile('/mnt/user-data/uploads/titulos.zip');seen={};out=[];skipped=0
for i in z.infolist():
    if i.is_dir():continue
    base=dec(i.filename.split('/')[-1]);m=re.match(r'(.*)\.(pdf|jpg)$',base,re.I)
    if not m:continue
    raw,ext=m.group(1),m.group(2).lower();raw0=raw
    if re.search(SKIP,nz(raw)):skipped+=1;continue
    t=re.sub(r'^[0-9A-F]{8}-[0-9A-F-]{27}_','',raw);t=re.sub(r'\d{8}[A-Z]_?','',t)  # sin DNI
    t=re.sub(r'\s*\((\d)\)$','',t).strip(' ._-')
    if re.match(r'^UC-[0-9a-f]{8}',t):t='Certificado Udemy (ref. '+t[3:7]+')'
    elif not re.search(r'[A-Za-zÁ-ú]{4}',t) or re.match(r'^[\d_ ]+$',t):t='Documento sin título (ref. '+re.sub(r'\D','',t)[:4]+')'
    elif ' ' not in t:t=re.sub(r'(?<=[a-z])(?=[A-Z])',' ',t.replace('_',' '))
    t=t.replace('_',' ');t=t[0].upper()+t[1:]
    k=nz(t).replace(' ','')
    if k in seen:continue
    seen[k]=1;n=nz(raw0+' '+t)
    c=next((c for c,r in CATS if re.search(r,n)),'Sin clasificar');h=nz(raw0).replace(' ','')+' '+n;iss=next((s_ for s_,r in ISS if re.search(r,raw0.lower() if s_=='Udemy' else h)),'')
    y=i.date_time[0];y=y if y>1990 else None
    out.append(dict(t=t,c=c,i=iss,y=y,f=ext))
out.sort(key=lambda d:(d['c'],d['t']))
open('src/data/titulos.ts','w').write("export type Titulo = { t: string; c: string; i: string; y: number | null; f: string };\n/** Generado desde la carpeta de títulos (nombre de archivo). Año = fecha del archivo, no de emisión. */\nexport const titulos: Titulo[] = "+json.dumps(out,ensure_ascii=False)+";\n")
print(len(out),'skipped',skipped);print(collections.Counter(d['c'] for d in out));print(collections.Counter(d['i'] for d in out));print(collections.Counter(d['y'] for d in out))
print([d['t'] for d in out if d['c']=='Sin clasificar'][:25])
