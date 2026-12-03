/** Recorrido técnico verificado en el catálogo de cursos (fechas y horas certificadas). */
export type Kind = 'cert' | 'curso' | 'ia' | 'docencia';
export type Hito = { y: string; k: Kind; t: string; e: string; h?: number; approx?: boolean; tags: string[]; live?: boolean };
export const KINDS: Record<Kind, string> = { cert: 'Certificado de profesionalidad', curso: 'Curso', ia: 'IA', docencia: 'Experiencia docente' };
export const ruta: Hito[] = [
  { y: '2009', k: 'curso', t: 'Herramientas software de análisis de datos', e: 'Servicio Regional de Empleo · Comunidad de Madrid', h: 109, tags: ['Datos'] },
  { y: '2014', k: 'curso', t: 'Aplicación del cloud computing', e: 'CEIM / IFE · Comunidad de Madrid', h: 20, tags: ['Cloud'] },
  { y: '2015', k: 'curso', t: 'Cloud Computing', e: 'EOI · Google Actívate', h: 40, tags: ['Cloud'] },
  { y: '2016', k: 'cert', t: 'IFCD0110 Confección y publicación de páginas web', e: 'Colegio Valle del Miró · Fundae', h: 560, tags: ['Web', 'Publicación'] },
  { y: '2016', k: 'curso', t: 'Desarrollador Big Data Cloudera Apache Hadoop (IFCD19)', e: 'Core Networks · Fundae', h: 150, tags: ['Big Data', 'Hadoop'] },
  { y: '2019', k: 'cert', t: 'IFCD0111 Programación en lenguajes estructurados de aplicaciones de gestión', e: 'Centro de Formación Zarzaquema', h: 620, tags: ['Programación', 'Bases de datos'] },
  { y: '2020', k: 'curso', t: 'Oracle Developer: desarrollo de aplicaciones PL/SQL', e: 'CRN Getafe · Comunidad de Madrid', h: 260, tags: ['Oracle', 'PL/SQL'] },
  { y: '2021', k: 'docencia', t: 'Docencia para el empleo y teleformación (SSCE0110, SSCE001PO, SSCE002PO)', e: 'Habilitación docente', tags: ['Docencia', 'Teleformación'] },
  { y: '2022', k: 'ia', t: 'Introducción a la Inteligencia Artificial', e: 'Agencia para la Administración Digital', h: 14, tags: ['IA'] },
  { y: '2023', k: 'curso', t: 'Azure, Power BI, Azure AI, Machine Learning y Synapse · 126 módulos', e: 'Microsoft Learn (horas aproximadas)', h: 197, approx: true, tags: ['Azure', 'Power BI', 'Azure AI', 'Synapse'] },
  { y: '2023', k: 'curso', t: 'Ciberseguridad: introducción y riesgos en el ámbito sanitario', e: 'Agencia para la Administración Digital', h: 14, tags: ['Ciberseguridad'] },
  { y: '2024', k: 'ia', t: 'Introducción a Machine Learning', e: 'Agencia para la Administración Digital', h: 6, tags: ['Machine Learning'] },
  { y: '2024', k: 'ia', t: 'GEMINI: IA de Google (IFCM007PO)', e: 'Tajamar', h: 30, tags: ['IA generativa', 'Google'] },
  { y: '2024', k: 'docencia', t: 'IFCT163PO Inteligencia Artificial Aplicada a la Empresa · tutora (250 h)', e: 'Tajamar · Fundae', tags: ['IA', 'Tutoría'] },
  { y: '2025', k: 'curso', t: 'Formación avanzada Backend: Python, Flask y Django', e: 'Bejob · IBM SkillsBuild', h: 70, tags: ['Python', 'Flask', 'Django'] },
  { y: '2025', k: 'curso', t: 'Django, Python con IA y testing y debugging de software', e: 'Udemy', h: 66, tags: ['Django', 'Python', 'Testing'] },
  { y: '2025', k: 'docencia', t: 'IFCD0110 Confección y publicación de páginas web · docente', e: 'Centro Aranda Schola', tags: ['Docencia', 'Web'] },
  { y: '2026', k: 'cert', t: 'IFCD0112 Programación con lenguajes orientados a objetos y bases de datos relacionales', e: 'Certificado de profesionalidad · cursando actualmente', live: true, tags: ['POO', 'Bases de datos relacionales'] },
];
export const totalHours = Math.round(ruta.reduce((a, r) => a + (r.k === 'docencia' ? 0 : r.h || 0), 0));
