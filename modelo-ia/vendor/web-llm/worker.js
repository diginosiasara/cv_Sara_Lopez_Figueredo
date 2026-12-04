// Hilo de trabajo de WebLLM: así la interfaz no se bloquea mientras el modelo carga y genera.
import { WebWorkerMLCEngineHandler } from './index.js';
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (msg) => handler.onmessage(msg);
