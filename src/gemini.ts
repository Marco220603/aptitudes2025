/**
 * Cliente de Gemini AI
 * Maneja la comunicación con la API de Google Generative AI
 */

import { GoogleGenerativeAI, Content } from '@google/generative-ai';
import { buildSystemInstruction } from './prompt';

// Inicializar cliente de Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Modelo a usar (gemini-2.0-flash es el más reciente y rápido)
const MODEL_NAME = 'gemini-2.0-flash';

/**
 * Envía un mensaje a Gemini y obtiene respuesta
 * @param userMessage - Mensaje del usuario
 * @param history - Historial de la conversación (mensajes anteriores)
 * @returns Respuesta del modelo
 */
export async function chat(
  userMessage: string,
  history: Content[]
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      systemInstruction: buildSystemInstruction(),
    });

    // Iniciar chat con el historial existente
    const chatSession = model.startChat({
      history: history,
      generationConfig: {
        temperature: 0.8,      // Un poco creativo pero coherente
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 1024, // Respuestas concisas
      },
    });

    // Enviar mensaje y obtener respuesta
    const result = await chatSession.sendMessage(userMessage);
    const response = result.response.text();

    return response;
  } catch (error) {
    console.error('Error al comunicarse con Gemini:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('API_KEY')) {
        throw new Error('Error de API Key. Verifica que GEMINI_API_KEY esté configurada correctamente en .env');
      }
      throw new Error(`Error de Gemini: ${error.message}`);
    }
    
    throw new Error('Error desconocido al comunicarse con Gemini');
  }
}
