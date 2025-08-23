// Sage Chrome Extension - Content Script
// Injects floating chat icon and handles page content interaction

class SageFloatingChat {
  constructor() {
    this.isOpen = false;
    this.chatIcon = null;
    this.chatContainer = null;
    this.pageContent = '';
    this.init();
  }

  init() {
    // Wait for page to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.createFloatingIcon());
    } else {
      this.createFloatingIcon();
    }
    
    // Extract page content
    this.extractPageContent();
    
    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'getPageContent') {
        sendResponse({ content: this.pageContent, url: window.location.href });
      } else if (request.action === 'toggleChat') {
        this.toggleChat();
      }
    });
  }

  createFloatingIcon() {
    // Create floating chat icon
    this.chatIcon = document.createElement('div');
    this.chatIcon.id = 'sage-floating-icon';
    this.chatIcon.innerHTML = `
      <div class="sage-icon-content">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.17L4 17.17V4H20V16Z" fill="currentColor"/>
          <circle cx="12" cy="10" r="2" fill="currentColor"/>
          <circle cx="8" cy="10" r="1" fill="currentColor"/>
          <circle cx="16" cy="10" r="1" fill="currentColor"/>
        </svg>
      </div>
    `;
    
    this.chatIcon.addEventListener('click', () => this.toggleChat());
    document.body.appendChild(this.chatIcon);
    
    // Make icon draggable
    this.makeDraggable(this.chatIcon);
  }

  makeDraggable(element) {
    let isDragging = false;
    let startX, startY, initialX, initialY;

    element.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initialX = element.offsetLeft;
      initialY = element.offsetTop;
      element.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      const newX = Math.max(0, Math.min(window.innerWidth - element.offsetWidth, initialX + deltaX));
      const newY = Math.max(0, Math.min(window.innerHeight - element.offsetHeight, initialY + deltaY));
      
      element.style.left = newX + 'px';
      element.style.top = newY + 'px';
    });

    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        element.style.cursor = 'pointer';
      }
    });
  }

  extractPageContent() {
    // Extract meaningful text content from the page
    const content = [];
    
    // Get title
    if (document.title) {
      content.push('Title: ' + document.title);
    }
    
    // Get main content areas
    const contentSelectors = [
      'main',
      'article',
      '[role="main"]',
      '.content',
      '#content',
      '.post',
      '.article'
    ];
    
    let mainContent = null;
    for (const selector of contentSelectors) {
      mainContent = document.querySelector(selector);
      if (mainContent) break;
    }
    
    // If no main content found, use body but exclude navigation, header, footer
    if (!mainContent) {
      mainContent = document.body;
    }
    
    // Extract text while excluding unwanted elements
    const excludeSelectors = 'script, style, nav, header, footer, .navigation, .menu, .sidebar, .ads, .advertisement';
    const textNodes = this.getTextContent(mainContent, excludeSelectors);
    
    if (textNodes) {
      content.push('Content: ' + textNodes);
    }
    
    // Get meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && metaDesc.content) {
      content.push('Description: ' + metaDesc.content);
    }
    
    this.pageContent = content.join('\\n\\n').substring(0, 10000); // Limit content size
  }

  getTextContent(element, excludeSelectors) {
    const clone = element.cloneNode(true);
    
    // Remove excluded elements
    const excludedElements = clone.querySelectorAll(excludeSelectors);
    excludedElements.forEach(el => el.remove());
    
    // Get text content and clean it up
    let text = clone.textContent || clone.innerText || '';
    
    // Clean up whitespace
    text = text.replace(/\\s+/g, ' ').trim();
    
    return text;
  }

  toggleChat() {
    if (this.isOpen) {
      this.closeChat();
    } else {
      this.openChat();
    }
  }

  openChat() {
    if (this.chatContainer) return;
    
    this.isOpen = true;
    this.chatIcon.classList.add('sage-chat-open');
    
    // Create chat container
    this.chatContainer = document.createElement('div');
    this.chatContainer.id = 'sage-chat-container';
    
    // Load the popup HTML content
    this.loadChatInterface();
    
    document.body.appendChild(this.chatContainer);
    
    // Position chat container near the icon
    this.positionChatContainer();
  }

  closeChat() {
    if (!this.chatContainer) return;
    
    this.isOpen = false;
    this.chatIcon.classList.remove('sage-chat-open');
    this.chatContainer.remove();
    this.chatContainer = null;
  }

  positionChatContainer() {
    const iconRect = this.chatIcon.getBoundingClientRect();
    const containerWidth = 400;
    const containerHeight = 500;
    
    let left = iconRect.right + 10;
    let top = iconRect.top;
    
    // Adjust if container would go off screen
    if (left + containerWidth > window.innerWidth) {
      left = iconRect.left - containerWidth - 10;
    }
    
    if (top + containerHeight > window.innerHeight) {
      top = window.innerHeight - containerHeight - 20;
    }
    
    if (top < 20) top = 20;
    if (left < 20) left = 20;
    
    this.chatContainer.style.left = left + 'px';
    this.chatContainer.style.top = top + 'px';
  }

  loadChatInterface() {
    this.chatContainer.innerHTML = `
      <div class="sage-chat-header">
        <div class="sage-chat-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2Z" fill="currentColor"/>
          </svg>
          <span>Sage AI Chat</span>
        </div>
        <button class="sage-close-btn" onclick="document.querySelector('#sage-chat-container').parentNode.removeChild(document.querySelector('#sage-chat-container')); document.querySelector('#sage-floating-icon').classList.remove('sage-chat-open');">×</button>
      </div>
      <div class="sage-chat-messages" id="sage-chat-messages">
        <div class="sage-message sage-bot-message">
          <div class="sage-message-content">
            Hi! I'm Sage, your AI assistant. I can help you understand and discuss the content of this webpage. What would you like to know?
          </div>
        </div>
      </div>
      <div class="sage-chat-input-container">
        <textarea 
          id="sage-chat-input" 
          placeholder="Ask me anything about this page..." 
          rows="2"
        ></textarea>
        <button id="sage-send-btn" class="sage-send-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    `;
    
    // Add event listeners
    const sendBtn = this.chatContainer.querySelector('#sage-send-btn');
    const input = this.chatContainer.querySelector('#sage-chat-input');
    
    sendBtn.addEventListener('click', () => this.sendMessage());
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
    
    // Focus input
    setTimeout(() => input.focus(), 100);
  }

  sendMessage() {
    const input = this.chatContainer.querySelector('#sage-chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    this.addMessage(message, 'user');
    input.value = '';
    
    // Show typing indicator
    this.showTypingIndicator();
    
    // Send message to background script for processing
    chrome.runtime.sendMessage({
      action: 'chatMessage',
      message: message,
      pageContent: this.pageContent,
      url: window.location.href
    }, (response) => {
      this.hideTypingIndicator();
      if (response && response.reply) {
        this.addMessage(response.reply, 'bot');
      } else {
        this.addMessage('Sorry, I encountered an error processing your message. Please try again.', 'bot');
      }
    });
  }

  addMessage(content, sender) {
    const messagesContainer = this.chatContainer.querySelector('#sage-chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `sage-message sage-${sender}-message`;
    
    messageDiv.innerHTML = `
      <div class="sage-message-content">${this.formatMessage(content)}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  formatMessage(content) {
    // Basic markdown-like formatting
    return content
      .replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>')
      .replace(/\\*(.*?)\\*/g, '<em>$1</em>')
      .replace(/\\n/g, '<br>');
  }

  showTypingIndicator() {
    const messagesContainer = this.chatContainer.querySelector('#sage-chat-messages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'sage-message sage-bot-message sage-typing';
    typingDiv.id = 'sage-typing-indicator';
    
    typingDiv.innerHTML = `
      <div class="sage-message-content">
        <div class="sage-typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  hideTypingIndicator() {
    const typingIndicator = this.chatContainer.querySelector('#sage-typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }
}

// Initialize the floating chat when the script loads
// Only initialize on Sage-related domains
function isSageDomain(url) {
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

if (isSageDomain(window.location.href)) {
  new SageFloatingChat();
}
