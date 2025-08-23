// Sage Chrome Extension - Popup Script
// Handles popup interface and communication with content scripts

class SagePopup {
  constructor() {
    this.currentTab = null;
    this.init();
  }

  async init() {
    await this.getCurrentTab();
    this.setupEventListeners();
    this.loadCurrentPageInfo();
    this.loadSavedSettings();
  }

  async getCurrentTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      this.currentTab = tab;
    } catch (error) {
      console.error('Error getting current tab:', error);
    }
  }

  setupEventListeners() {
    // Open Chat button
    const openChatBtn = document.getElementById('open-chat-btn');
    openChatBtn.addEventListener('click', () => this.openChat());

    // Save API Key button
    const saveApiKeyBtn = document.getElementById('save-api-key');
    saveApiKeyBtn.addEventListener('click', () => this.saveApiKey());

    // Help and Feedback links
    document.getElementById('help-link').addEventListener('click', (e) => {
      e.preventDefault();
      this.showHelp();
    });

    document.getElementById('feedback-link').addEventListener('click', (e) => {
      e.preventDefault();
      this.showFeedback();
    });

    // API Key input Enter key
    const apiKeyInput = document.getElementById('api-key-input');
    apiKeyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.saveApiKey();
      }
    });
  }

  async loadCurrentPageInfo() {
    if (!this.currentTab) return;

    const pageTitle = document.getElementById('page-title');
    const pageUrl = document.getElementById('page-url');

    try {
      // Update page info
      pageTitle.textContent = this.currentTab.title || 'Unknown Page';
      pageUrl.textContent = this.currentTab.url || '';

      // Check if page is supported
      if (!this.isPageSupported(this.currentTab.url)) {
        this.showUnsupportedPage();
      }
    } catch (error) {
      console.error('Error loading page info:', error);
      pageTitle.textContent = 'Error loading page';
    }
  }

  isPageSupported(url) {
    if (!url) return false;
    
    // Check for unsupported protocols first
    const unsupportedProtocols = ['chrome:', 'chrome-extension:', 'moz-extension:', 'edge:', 'about:'];
    if (unsupportedProtocols.some(protocol => url.startsWith(protocol))) {
      return false;
    }
    
    // Check if it's a Sage domain
    return this.isSageDomain(url);
  }

  isSageDomain(url) {
    const sagedomains = [
      'sage.com',
      'sageintacct.com',
      'sage.co.uk',
      'sage.ca',
      'sage.com.au'
    ];
    
    try {
      const hostname = new URL(url).hostname.toLowerCase();
      return sagedomains.some(domain => 
        hostname === domain || hostname.endsWith('.' + domain)
      );
    } catch (e) {
      return false;
    }
  }

  showUnsupportedPage() {
    const openChatBtn = document.getElementById('open-chat-btn');
    openChatBtn.disabled = true;
    openChatBtn.textContent = 'Not Available';
    openChatBtn.style.opacity = '0.5';
    
    const pageInfo = document.getElementById('page-info');
    const warningDiv = document.createElement('div');
    warningDiv.className = 'message error';
    if (this.currentTab && !this.isSageDomain(this.currentTab.url)) {
      warningDiv.textContent = 'Chat is only available on Sage websites (*.sage.com, *.sageintacct.com, etc.).';
    } else {
      warningDiv.textContent = 'Chat is not available on this type of page.';
    }
    pageInfo.appendChild(warningDiv);
  }

  async openChat() {
    if (!this.currentTab || !this.isPageSupported(this.currentTab.url)) {
      this.showMessage('Chat is not available on this page.', 'error');
      return;
    }

    try {
      // Send message to content script to open chat
      await chrome.tabs.sendMessage(this.currentTab.id, { action: 'toggleChat' });
      
      // Close popup
      window.close();
    } catch (error) {
      console.error('Error opening chat:', error);
      this.showMessage('Error opening chat. Please refresh the page and try again.', 'error');
    }
  }

  async saveApiKey() {
    const apiKeyInput = document.getElementById('api-key-input');
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      this.showMessage('Please enter an API key.', 'error');
      return;
    }

    try {
      await chrome.storage.sync.set({ sageApiKey: apiKey });
      this.showMessage('API key saved successfully!', 'success');
      
      // Clear the input for security
      apiKeyInput.value = '';
      
      // Update status
      this.updateStatus('API Key Configured');
    } catch (error) {
      console.error('Error saving API key:', error);
      this.showMessage('Error saving API key. Please try again.', 'error');
    }
  }

  async loadSavedSettings() {
    try {
      const result = await chrome.storage.sync.get(['sageApiKey']);
      if (result.sageApiKey) {
        this.updateStatus('API Key Configured');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  updateStatus(statusText) {
    const statusTextElement = document.getElementById('status-text');
    statusTextElement.textContent = statusText;
  }

  showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());

    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;

    // Add to appropriate location
    const settingsSection = document.querySelector('.settings-section');
    settingsSection.appendChild(messageDiv);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.remove();
      }
    }, 3000);
  }

  showHelp() {
    const helpContent = `
      <div class="help-modal">
        <h3>How to Use Sage AI Chat</h3>
        <ol>
          <li>Visit any webpage you want to chat about</li>
          <li>Look for the floating chat icon in the bottom-right corner</li>
          <li>Click the icon to open the chat interface</li>
          <li>Ask questions about the page content</li>
          <li>Get AI-powered insights and explanations</li>
        </ol>
        <p><strong>Tips:</strong></p>
        <ul>
          <li>You can drag the floating icon to reposition it</li>
          <li>Try asking for summaries, explanations, or specific questions</li>
          <li>The chat works on most webpages except browser internal pages</li>
        </ul>
      </div>
    `;
    
    this.showModal('Help', helpContent);
  }

  showFeedback() {
    const feedbackContent = `
      <div class="feedback-modal">
        <p>We'd love to hear your feedback!</p>
        <p>Please share your thoughts, suggestions, or report any issues:</p>
        <ul>
          <li>Email: feedback@sage-extension.com</li>
          <li>GitHub: github.com/sage-extension</li>
        </ul>
        <p>Your feedback helps us improve Sage AI Chat for everyone.</p>
      </div>
    `;
    
    this.showModal('Feedback', feedbackContent);
  }

  showModal(title, content) {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    // Create modal content
    const modal = document.createElement('div');
    modal.style.cssText = `
      background: white;
      border-radius: 8px;
      padding: 20px;
      max-width: 320px;
      width: 90%;
      max-height: 400px;
      overflow-y: auto;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    `;

    modal.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
        <h3 style="margin: 0; color: #1f2937;">${title}</h3>
        <button id="modal-close" style="background: none; border: none; font-size: 20px; cursor: pointer; color: #6b7280;">×</button>
      </div>
      ${content}
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Close modal handlers
    const closeBtn = modal.querySelector('#modal-close');
    closeBtn.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    // Close on Escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        overlay.remove();
        document.removeEventListener('keydown', handleEscape);
      }
    };
    document.addEventListener('keydown', handleEscape);
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new SagePopup();
});
