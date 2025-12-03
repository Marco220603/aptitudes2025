/**
 * Servidor Express para MODO
 * Maneja el chat vía API REST y sirve el frontend
 */

import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { chat } from './gemini';
import {
  createSession,
  getHistory,
  addMessage,
  sessionExists,
  getStats,
} from './session';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

/**
 * POST /api/session
 * Crea una nueva sesión de chat
 * Se llama cuando el usuario carga/recarga la página
 */
app.post('/api/session', (_req: Request, res: Response) => {
  const sessionId = uuidv4();
  createSession(sessionId);
  res.json({ sessionId });
});

/**
 * POST /api/chat
 * Envía un mensaje y recibe respuesta de MODO
 * Body: { sessionId: string, message: string }
 */
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { sessionId, message } = req.body;

    // Validar entrada
    if (!sessionId || !message) {
      res.status(400).json({ error: 'Faltan sessionId o message' });
      return;
    }

    if (!sessionExists(sessionId)) {
      res.status(404).json({ error: 'Sesión no encontrada. Recarga la página.' });
      return;
    }

    // Obtener historial actual
    const history = getHistory(sessionId) || [];

    // Agregar mensaje del usuario al historial
    addMessage(sessionId, 'user', message);

    // Obtener respuesta de Gemini
    const response = await chat(message, history);

    // Agregar respuesta al historial
    addMessage(sessionId, 'model', response);

    res.json({ response });
  } catch (error) {
    console.error('Error en /api/chat:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error interno del servidor';
    res.status(500).json({ error: errorMessage });
  }
});

/**
 * GET /api/stats
 * Estadísticas del servidor (para debug)
 */
app.get('/api/stats', (_req: Request, res: Response) => {
  res.json(getStats());
});

/**
 * GET /health
 * Health check
 */
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║   🎯 MODO - Mentor de Micro-Objetivos            ║
║                                                  ║
║   Servidor corriendo en:                         ║
║   → http://localhost:${PORT}                        ║
║                                                  ║
║   ¡Vamos con todo! 💪                            ║
║                                                  ║
╚══════════════════════════════════════════════════╝
  `);
});
