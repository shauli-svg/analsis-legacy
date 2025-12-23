// Main Application Entry Point
import { ChatManager } from './chat.js';
import { AnalyticsManager } from './analytics.js';
import { ModalManager } from './modal.js';
import { ExportManager } from './export.js';

class App {
  constructor() {
    console.log('🚀 App initializing...');
    
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
    
    console.log('📋 Session ID:', this.sessionId);
    
    // Initialize managers
    this.chatManager = new ChatManager(this.sessionId);
    console.log('✅ ChatManager initialized');
    
    this.analyticsManager = new AnalyticsManager(this.sessionId, this.startTime);
    console.log('✅ AnalyticsManager initialized');
    
    this.modalManager = new ModalManager();
    console.log('✅ ModalManager initialized');
    
    this.exportManager = new ExportManager(this.sessionId, this.startTime);
    console.log('✅ ExportManager initialized');
    
    // Make modal manager global for onclick handlers
    window.modalManager = this.modalManager;
    window.openModal = (type) => this.modalManager.open(type, this.getData());
    window.exportData = () => this.exportManager.export(this.getData());
    
    this.init();
  }
  
  generateSessionId() {
    return 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  init() {
    // Setup chat listener
    this.chatManager.onMessage((message, response) => {
      this.analyticsManager.update(message, response);
    });
    
    // Initialize analytics UI
    this.analyticsManager.render();
    
    console.log('🚀 DRAFFIQ Analytics initialized');
    console.log('Session ID:', this.sessionId);
  }
  
  getData() {
    return {
      sessionId: this.sessionId,
      startTime: this.startTime,
      chat: this.chatManager.getHistory(),
      analytics: this.analyticsManager.getData()
    };
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new App());
} else {
  new App();
}
