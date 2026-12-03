/** Fuente: certificados de funciones, hoja de servicios y contratos. Sin datos personales (DNI, SS, CIF…). */
export const lanes = ['Tecnología y docencia', 'Sector sanitario', 'Experiencia previa'];
export type Role = { lane: number; from: number; to: number; role: string; org: string; place: string; years: string; points: string[]; tools: string[]; projects: string[] };
const ym = (y: number, m: number, d = 1) => y + (m - 1) / 12 + (d - 1) / 365;
const SERMAS = 'Servicio Madrileño de Salud';
const admin = ['Información, acogida y atención al ciudadano', 'Cita previa en Atención Primaria y Especializada', 'Registro, archivo y distribución de documentación clínica y administrativa', 'Petición y envío de historias clínicas, gestión de llamadas y justificantes'];

export const experience: Role[] = [
  { lane: 0, from: ym(2025, 9, 22), to: ym(2026, 9, 24), role: 'Docente · IFCD0110 Confección y publicación de páginas web', org: 'Centro Aranda Schola S.L.', place: 'Madrid', years: 'sep 2025 — sep 2026',
    points: ['Docencia presencial con apoyo de aula virtual en 6 acciones formativas de 480 h de duración', 'Desarrollo y publicación de páginas web, herramientas y tecnologías del entorno web'], tools: ['HTML', 'CSS', 'JavaScript', 'Aula virtual'], projects: ['DevAcademy', 'Rutas del Alma'] },
  { lane: 0, from: ym(2024, 1, 16), to: ym(2024, 3, 20), role: 'Tutora · IFCT163PO Inteligencia Artificial Aplicada a la Empresa', org: 'Centro Cultural y Deportivo Tajamar', place: 'Madrid', years: 'ene — mar 2024',
    points: ['250 horas de tutoría certificadas por Fundae', 'IA aplicada a procesos empresariales: automatización, análisis y productividad'], tools: ['IA generativa', 'Automatización'], projects: ['HiSDataWiki'] },
  { lane: 1, from: ym(2025, 2, 26), to: ym(2026, 11), role: 'Auxiliar administrativa · CS Isla de Oza', org: `Atención Primaria · ${SERMAS}`, place: 'Madrid', years: 'feb 2025 — actualidad', points: admin, tools: ['AP-Madrid', 'Historia clínica'], projects: ['CODISALUD', 'HiSDataWiki'] },
  { lane: 1, from: ym(2022, 9, 19), to: ym(2025, 2, 25), role: 'Auxiliar administrativa · CS Cercedilla', org: `Atención Primaria · ${SERMAS}`, place: 'Cercedilla', years: 'sep 2022 — feb 2025', points: admin, tools: ['AP-Madrid', 'Historia clínica'], projects: ['CODISALUD'] },
  { lane: 1, from: ym(2022, 4, 8), to: ym(2022, 4, 22), role: 'Auxiliar administrativa · EAP Los Alpes (suplencia)', org: `Atención Primaria · ${SERMAS}`, place: 'Madrid', years: 'abr 2022 · 15 días', points: ['Suplencia como Auxiliar Administrativa en un equipo de Atención Primaria'], tools: [], projects: [] },
  { lane: 1, from: ym(2022, 4, 28), to: ym(2022, 9, 16), role: 'Auxiliar administrativa · Admisión Central', org: 'Hospital Clínico San Carlos', place: 'Madrid', years: 'abr — sep 2022',
    points: ['Gestión de citas y de libre elección de especialista', 'Inclusión y gestión de pacientes en lista de espera quirúrgica', 'Transporte sanitario no urgente y atención presencial y telefónica'], tools: ['Admisión', 'Lista de espera'], projects: ['CODISALUD', 'HiSDataWiki'] },
  { lane: 1, from: ym(2021, 10, 8), to: ym(2022, 3, 31), role: 'Auxiliar administrativa · Centro de Atención Telefónica', org: `CAT-AP · Gerencia Asistencial de Atención Primaria`, place: 'Madrid', years: 'oct 2021 — mar 2022',
    points: ['Recepción de llamadas de pacientes, familiares y cuidadores', 'Información general del SERMAS y explicación de trámites', 'Confirmación de citas'], tools: ['AP-Madrid', 'Onesait Healthcare', 'CIBELES'], projects: ['CODISALUD'] },
  { lane: 0, from: ym(2017, 3, 15), to: ym(2017, 6, 14), role: 'Analista y diseñadora de software y multimedia', org: 'Fundas Espiral', place: 'Madrid', years: 'mar — jun 2017',
    points: ['Diseño y desarrollo de un sistema de comercio electrónico', 'Automatización de la preparación de pedidos e integración con el flujo de producción'], tools: ['E-commerce', 'Photoshop', 'Web'], projects: ['diginosia.com'] },
  { lane: 2, from: ym(2007, 5), to: ym(2019, 9), role: 'Experiencia profesional anterior', org: 'Diferentes empresas y sectores', place: 'Madrid', years: '2007 — 2019',
    points: ['Unos 25 contratos temporales en comercio y ventas, administración, atención telefónica e industria', 'Adaptación a distintos equipos, procedimientos y entornos'], tools: [], projects: [] },
];
