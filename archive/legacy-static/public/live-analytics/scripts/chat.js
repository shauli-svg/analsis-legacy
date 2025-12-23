// Chat Manager - Handles all chat functionality
export class ChatManager {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.history = [];
    this.messageCallback = null;
    
    this.messagesContainer = document.getElementById('chat-messages');
    this.input = document.getElementById('chat-input');
    this.sendBtn = document.getElementById('send-btn');
    
    this.setupListeners();
  }
  
  setupListeners() {
    this.sendBtn.addEventListener('click', () => this.send());
    this.input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.send();
      }
    });
  }
  
  async send() {
    const message = this.input.value.trim();
    if (!message) return;
    
    // Add user message to UI
    this.addMessage('user', message);
    this.input.value = '';
    
    // Show typing indicator
    const typingId = this.addTyping();
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message,
          sessionId: this.sessionId,
          context: {
            source: 'live-analytics',
            timestamp: new Date().toISOString()
          }
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Remove typing indicator
      this.removeTyping(typingId);
      
      // Add AI response (handle both 'answer' and 'response' for compatibility)
      const aiResponse = data.answer || data.response || 'אין תשובה';
      this.addMessage('ai', aiResponse);
      
      // Save to history
      this.history.push({ message, response: aiResponse, timestamp: Date.now() });
      
      // Notify listeners
      if (this.messageCallback) {
        this.messageCallback(message, aiResponse);
      }
      
    } catch (error) {
      this.removeTyping(typingId);
      this.addMessage('ai', 'שגיאה בתקשורת עם השרת. נסה שוב.');
      console.error('Chat error:', error);
    }
  }
  
  addMessage(type, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;
    msgDiv.textContent = text;
    this.messagesContainer.appendChild(msgDiv);
    this.scrollToBottom();
  }
  
  addTyping() {
    const id = 'typing-' + Date.now();
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai typing';
    typingDiv.id = id;
    typingDiv.innerHTML = 'המערכת מנתחת<span>.</span><span>.</span><span>.</span>';
    this.messagesContainer.appendChild(typingDiv);
    this.scrollToBottom();
    return id;
  }
  
  removeTyping(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }
  
  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
  
  onMessage(callback) {
    this.messageCallback = callback;
  }
  
  getHistory() {
    return this.history;
  }
}
