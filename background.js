// Sage Chrome Extension - Background Script
// Handles message routing and AI chat functionality

class SageBackgroundService {
  constructor() {
    this.setupMessageListeners();
    this.apiKey = null;
    this.loadApiKey();
  }

  setupMessageListeners() {
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'chatMessage') {
        this.handleChatMessage(request, sendResponse);
        return true; // Keep the message channel open for async response
      }
    });

    // Handle extension installation
    chrome.runtime.onInstalled.addListener(() => {
      console.log('Sage AI Chat Extension installed');
    });
  }

  async loadApiKey() {
    try {
      const result = await chrome.storage.sync.get(['sageApiKey']);
      this.apiKey = result.sageApiKey;
    } catch (error) {
      console.error('Error loading API key:', error);
    }
  }

  async saveApiKey(apiKey) {
    try {
      await chrome.storage.sync.set({ sageApiKey: apiKey });
      this.apiKey = apiKey;
    } catch (error) {
      console.error('Error saving API key:', error);
    }
  }

  async handleChatMessage(request, sendResponse) {
    const { message, pageContent, url } = request;

    try {
      // For demo purposes, we'll use a mock AI response
      // In a real implementation, you would integrate with an AI service like OpenAI, Anthropic, etc.
      const aiResponse = await this.generateAIResponse(message, pageContent, url);
      sendResponse({ reply: aiResponse });
    } catch (error) {
      console.error('Error handling chat message:', error);
      sendResponse({ 
        reply: 'Sorry, I encountered an error processing your message. Please try again later.',
        error: error.message 
      });
    }
  }

  async generateAIResponse(userMessage, pageContent, pageUrl) {
    // Mock AI responses for demonstration - Enhanced for Sage websites
    // In a real implementation, replace this with actual AI API calls
    
    const responses = {
      greeting: [
        "Hello! I'm here to help you understand this Sage page. What would you like to know about Sage's features or content?",
        "Hi there! I can analyze and discuss Sage platform content with you. What's your question?",
        "Welcome! I'm ready to help you explore Sage's features and understand this page's content."
      ],
      summary: [
        "This Sage page appears to focus on " + this.extractMainTopic(pageContent) + ". I can help you understand how this relates to Sage's business solutions.",
        "Based on this Sage content, this seems to cover " + this.extractMainTopic(pageContent) + ". I can explain specific Sage features or answer questions about the platform.",
        "This Sage webpage discusses " + this.extractMainTopic(pageContent) + ". What specific aspect of Sage's offerings would you like to explore?"
      ],
      sage_specific: [
        "This looks like information about Sage's business management solutions. " + this.generateSageContextualResponse(userMessage, pageContent),
        "I can see this relates to Sage's platform features. " + this.generateSageContextualResponse(userMessage, pageContent),
        "This appears to be about Sage's business tools and services. " + this.generateSageContextualResponse(userMessage, pageContent)
      ],
      default: [
        "That's an interesting question about this Sage page. Based on the content I can see, " + this.generateContextualResponse(userMessage, pageContent),
        "Let me help you with that Sage-related question. From what I understand about this page, " + this.generateContextualResponse(userMessage, pageContent),
        "Great question about Sage! Looking at the page content, " + this.generateContextualResponse(userMessage, pageContent)
      ]
    };

    // Simple keyword matching for demo purposes
    const lowerMessage = userMessage.toLowerCase();
    
    if (this.isGreeting(lowerMessage)) {
      return this.getRandomResponse(responses.greeting);
    } else if (this.isSummaryRequest(lowerMessage)) {
      return this.getRandomResponse(responses.summary);
    } else if (this.isSageSpecificQuestion(lowerMessage)) {
      return this.getRandomResponse(responses.sage_specific);
    } else {
      return this.getRandomResponse(responses.default);
    }
  }

  isGreeting(message) {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(greeting => message.includes(greeting));
  }

  isSummaryRequest(message) {
    const summaryKeywords = ['summary', 'summarize', 'what is this about', 'main topic', 'overview', 'explain this page'];
    return summaryKeywords.some(keyword => message.includes(keyword));
  }

  isSageSpecificQuestion(message) {
    const sageKeywords = [
      'accounting', 'payroll', 'hrms', 'crm', 'erp', 'business management',
      'intacct', 'sage 50', 'sage 100', 'sage 300', 'sage x3',
      'financial management', 'reporting', 'invoicing', 'inventory',
      'fixed assets', 'budgeting', 'cash flow', 'compliance'
    ];
    return sageKeywords.some(keyword => message.includes(keyword));
  }

  extractMainTopic(content) {
    if (!content) return "various topics";
    
    // Simple topic extraction - look for title or first meaningful sentence
    const lines = content.split('\\n');
    for (const line of lines) {
      if (line.startsWith('Title: ')) {
        return line.replace('Title: ', '').toLowerCase();
      }
    }
    
    // Fallback to first few words of content
    const words = content.split(' ').slice(0, 10).join(' ');
    return words || "this topic";
  }

  generateContextualResponse(userMessage, pageContent) {
    const contentLength = pageContent ? pageContent.length : 0;
    
    if (contentLength > 5000) {
      return "this appears to be a comprehensive page with detailed information. I'd be happy to help you focus on specific sections or concepts you're interested in.";
    } else if (contentLength > 1000) {
      return "there's quite a bit of information here. I can help break it down or explain specific parts that interest you.";
    } else {
      return "I can see the key points on this page. Feel free to ask me about any specific details or concepts you'd like me to explain further.";
    }
  }

  generateSageContextualResponse(userMessage, pageContent) {
    const lowerMessage = userMessage.toLowerCase();
    const lowerContent = pageContent ? pageContent.toLowerCase() : '';
    
    if (lowerContent.includes('accounting') || lowerMessage.includes('accounting')) {
      return "I can help explain Sage's accounting features and how they support your business financial management needs.";
    } else if (lowerContent.includes('payroll') || lowerMessage.includes('payroll')) {
      return "This relates to Sage's payroll solutions. I can explain how Sage handles payroll processing and compliance.";
    } else if (lowerContent.includes('reporting') || lowerMessage.includes('report')) {
      return "Sage offers comprehensive reporting capabilities. I can help you understand the available reports and analytics.";
    } else if (lowerContent.includes('integration') || lowerMessage.includes('integration')) {
      return "Sage platforms offer various integration options. I can explain how Sage connects with other business systems.";
    } else {
      return "I can help you understand how this Sage feature fits into your overall business management strategy.";
    }
  }

  getRandomResponse(responses) {
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Method to integrate with real AI APIs (for future implementation)
  async callAIAPI(message, context) {
    // Example structure for OpenAI integration:
    /*
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are Sage, a helpful AI assistant that helps users understand webpage content. Here is the page content: ${context}`
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    return data.choices[0].message.content;
    */
  }
}

// Initialize the background service
const sageBackground = new SageBackgroundService();
