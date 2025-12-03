/**
 * Frontend de MODO - Mentor de Micro-Objetivos
 * UI con Tailwind CSS y guía de estilos UPC
 */

// Estado de la aplicación
let sessionId = null;
let isLoading = false;

// Elementos del DOM
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChatBtn');

// ============================================
// INICIALIZACIÓN
// ============================================

async function initSession() {
  try {
    const response = await fetch('/api/session', {
      method: 'POST',
    });
    
    if (!response.ok) {
      throw new Error('Error al crear sesión');
    }
    
    const data = await response.json();
    sessionId = data.sessionId;
    console.log('🎯 Sesión iniciada:', sessionId);
    
    clearChat();
    
  } catch (error) {
    console.error('Error iniciando sesión:', error);
    showError('No se pudo conectar con el servidor. ¿Está corriendo?');
  }
}

// ============================================
// ENVÍO DE MENSAJES
// ============================================

async function sendMessage(message) {
  if (!sessionId || isLoading || !message.trim()) return;
  
  isLoading = true;
  updateSendButton();
  
  hideWelcome();
  addMessage('user', message);
  
  const typingId = showTyping();
  
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId,
        message,
      }),
    });
    
    removeTyping(typingId);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error del servidor');
    }
    
    const data = await response.json();
    addMessage('bot', data.response);
    
  } catch (error) {
    console.error('Error enviando mensaje:', error);
    removeTyping(typingId);
    showError(error.message);
  } finally {
    isLoading = false;
    updateSendButton();
    messageInput.focus();
  }
}

// Función para enviar sugerencias rápidas
window.sendSuggestion = function(text) {
  messageInput.value = text;
  sendMessage(text);
  messageInput.value = '';
};

// ============================================
// MANIPULACIÓN DEL DOM
// ============================================

function addMessage(type, content) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `flex gap-3 message-enter ${type === 'user' ? 'justify-end' : 'justify-start'}`;
  
  const formattedContent = type === 'bot' ? formatMessage(content) : escapeHtml(content);
  
  if (type === 'user') {
    messageDiv.innerHTML = `
      <div class="max-w-[80%] sm:max-w-[70%]">
        <div class="bg-upc-red text-white px-4 py-3 rounded-2xl rounded-br-md shadow-md">
          <p class="text-sm sm:text-base leading-relaxed">${formattedContent}</p>
        </div>
      </div>
      <div class="w-9 h-9 bg-upc-gray rounded-full flex items-center justify-center flex-shrink-0 shadow">
        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
      </div>
    `;
  } else {
    messageDiv.innerHTML = `
      <div class="w-9 h-9 bg-gradient-to-br from-upc-red to-upc-red-dark rounded-full flex items-center justify-center flex-shrink-0 shadow">
        <span class="text-lg">🎯</span>
      </div>
      <div class="max-w-[80%] sm:max-w-[70%]">
        <div class="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
          <div class="text-sm sm:text-base text-gray-700 leading-relaxed">${formattedContent}</div>
        </div>
      </div>
    `;
  }
  
  chatMessages.appendChild(messageDiv);
  scrollToBottom();
}

function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'flex gap-3 justify-start message-enter';
  errorDiv.innerHTML = `
    <div class="w-9 h-9 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
      <span class="text-lg">⚠️</span>
    </div>
    <div class="max-w-[80%]">
      <div class="bg-red-50 border border-red-200 px-4 py-3 rounded-2xl rounded-bl-md">
        <p class="text-sm text-red-600">Ups, hubo un problema: ${escapeHtml(message)}</p>
      </div>
    </div>
  `;
  chatMessages.appendChild(errorDiv);
  scrollToBottom();
}

function showTyping() {
  const id = 'typing-' + Date.now();
  const typingDiv = document.createElement('div');
  typingDiv.id = id;
  typingDiv.className = 'flex gap-3 justify-start message-enter';
  typingDiv.innerHTML = `
    <div class="w-9 h-9 bg-gradient-to-br from-upc-red to-upc-red-dark rounded-full flex items-center justify-center flex-shrink-0 shadow">
      <span class="text-lg">🎯</span>
    </div>
    <div class="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
      <div class="flex gap-1">
        <div class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></div>
        <div class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></div>
        <div class="w-2 h-2 bg-gray-400 rounded-full typing-dot"></div>
      </div>
    </div>
  `;
  chatMessages.appendChild(typingDiv);
  scrollToBottom();
  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function hideWelcome() {
  const welcome = document.getElementById('welcomeMessage');
  if (welcome) welcome.remove();
}

function clearChat() {
  chatMessages.innerHTML = `
    <div id="welcomeMessage" class="flex flex-col items-center justify-center h-full text-center py-12">
      <div class="w-20 h-20 bg-gradient-to-br from-upc-red to-upc-red-dark rounded-2xl flex items-center justify-center mb-6 shadow-lg">
        <span class="text-4xl">👋</span>
      </div>
      <h2 class="text-2xl font-bold text-upc-gray mb-2">¡Hola! Soy MODO</h2>
      <p class="text-gray-500 max-w-md leading-relaxed">
        Tu mentor de micro-objetivos. Cuéntame, ¿en qué proyecto estás trabajando o qué te tiene agobiado hoy?
      </p>
      
      <div class="mt-8 flex flex-wrap justify-center gap-2">
        <button onclick="sendSuggestion('Tengo que entregar mi tesis y no sé por dónde empezar')" 
                class="bg-gray-100 hover:bg-upc-red hover:text-white text-gray-600 px-4 py-2 rounded-full text-sm transition-all duration-200">
          📝 Ayuda con mi tesis
        </button>
        <button onclick="sendSuggestion('Tengo parciales esta semana y me siento muy estresado')"
                class="bg-gray-100 hover:bg-upc-red hover:text-white text-gray-600 px-4 py-2 rounded-full text-sm transition-all duration-200">
          📚 Organizar parciales
        </button>
        <button onclick="sendSuggestion('Quiero armar mi portafolio profesional pero no sé cómo empezar')"
                class="bg-gray-100 hover:bg-upc-red hover:text-white text-gray-600 px-4 py-2 rounded-full text-sm transition-all duration-200">
          💼 Crear portafolio
        </button>
      </div>
    </div>
  `;
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateSendButton() {
  const hasText = messageInput.value.trim().length > 0;
  sendBtn.disabled = isLoading || !hasText;
}

// ============================================
// FORMATEO DE TEXTO
// ============================================

function formatMessage(text) {
  let formatted = escapeHtml(text);
  
  // Negrita
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-upc-gray">$1</strong>');
  formatted = formatted.replace(/__(.*?)__/g, '<strong class="font-semibold text-upc-gray">$1</strong>');
  
  // Cursiva
  formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
  formatted = formatted.replace(/_(.*?)_/g, '<em>$1</em>');
  
  // Código inline
  formatted = formatted.replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-upc-red">$1</code>');
  
  // Listas con viñetas
  formatted = formatted.replace(/^[\-\*]\s+(.*)$/gm, '<li class="ml-4">$1</li>');
  formatted = formatted.replace(/(<li.*<\/li>\n?)+/g, '<ul class="list-disc space-y-1 my-2">$&</ul>');
  
  // Listas numeradas
  formatted = formatted.replace(/^\d+\.\s+(.*)$/gm, '<li class="ml-4">$1</li>');
  
  // Saltos de línea
  formatted = formatted.replace(/\n\n/g, '</p><p class="mt-2">');
  formatted = formatted.replace(/\n/g, '<br>');
  
  return formatted;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============================================
// AUTO-RESIZE DEL TEXTAREA
// ============================================

function autoResize() {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 128) + 'px';
}

// ============================================
// EVENT LISTENERS
// ============================================

// Envío del formulario
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const message = messageInput.value.trim();
  if (message) {
    sendMessage(message);
    messageInput.value = '';
    autoResize();
    updateSendButton();
  }
});

// Actualizar botón mientras se escribe
messageInput.addEventListener('input', () => {
  autoResize();
  updateSendButton();
});

// Enter para enviar (Shift+Enter para nueva línea)
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatForm.dispatchEvent(new Event('submit'));
  }
});

// Botón de nueva conversación
newChatBtn.addEventListener('click', () => {
  if (confirm('¿Iniciar una nueva conversación? Se perderá el historial actual.')) {
    initSession();
  }
});

// ============================================
// INICIAR
// ============================================

// Iniciar sesión al cargar la página
initSession();
