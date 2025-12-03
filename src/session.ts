/**
 * Manejo de sesiones de chat
 * Cada sesión tiene su propio historial de conversación
 * Cuando el usuario recarga la página, se crea una nueva sesión
 */

import { Content } from '@google/generative-ai';

// Almacén de sesiones en memoria
// Key: sessionId, Value: historial de mensajes
const sessions = new Map<string, Content[]>();

// Tiempo de vida de una sesión inactiva (30 minutos)
const SESSION_TTL_MS = 30 * 60 * 1000;

// Registro de última actividad por sesión
const lastActivity = new Map<string, number>();

/**
 * Crea una nueva sesión vacía
 * @param sessionId - ID único de la sesión
 */
export function createSession(sessionId: string): void {
  sessions.set(sessionId, []);
  lastActivity.set(sessionId, Date.now());
  console.log(`📝 Nueva sesión creada: ${sessionId}`);
}

/**
 * Obtiene el historial de una sesión
 * @param sessionId - ID de la sesión
 * @returns Historial de mensajes o undefined si no existe
 */
export function getHistory(sessionId: string): Content[] | undefined {
  lastActivity.set(sessionId, Date.now());
  return sessions.get(sessionId);
}

/**
 * Agrega un mensaje al historial de la sesión
 * @param sessionId - ID de la sesión
 * @param role - 'user' o 'model'
 * @param text - Contenido del mensaje
 */
export function addMessage(
  sessionId: string,
  role: 'user' | 'model',
  text: string
): void {
  const history = sessions.get(sessionId);
  if (history) {
    history.push({
      role: role,
      parts: [{ text }],
    });
    lastActivity.set(sessionId, Date.now());
  }
}

/**
 * Verifica si una sesión existe
 * @param sessionId - ID de la sesión
 */
export function sessionExists(sessionId: string): boolean {
  return sessions.has(sessionId);
}

/**
 * Elimina una sesión
 * @param sessionId - ID de la sesión
 */
export function deleteSession(sessionId: string): void {
  sessions.delete(sessionId);
  lastActivity.delete(sessionId);
  console.log(`🗑️ Sesión eliminada: ${sessionId}`);
}

/**
 * Limpia sesiones inactivas (se ejecuta periódicamente)
 */
export function cleanupSessions(): void {
  const now = Date.now();
  let cleaned = 0;

  for (const [sessionId, lastTime] of lastActivity.entries()) {
    if (now - lastTime > SESSION_TTL_MS) {
      deleteSession(sessionId);
      cleaned++;
    }
  }

  if (cleaned > 0) {
    console.log(`🧹 Limpieza: ${cleaned} sesiones inactivas eliminadas`);
  }
}

/**
 * Obtiene estadísticas de sesiones activas
 */
export function getStats(): { activeSessions: number } {
  return {
    activeSessions: sessions.size,
  };
}

// Limpiar sesiones inactivas cada 5 minutos
setInterval(cleanupSessions, 5 * 60 * 1000);
