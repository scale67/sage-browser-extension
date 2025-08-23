# Sage AI Chat - Chrome Extension

A Chrome extension that adds a floating chat icon to Sage websites, allowing users to have AI-powered conversations about Sage platform content and features.

## Features

- 🎯 **Floating Chat Icon**: Unobtrusive floating icon that appears on Sage websites
- 💬 **AI-Powered Chat**: Chat with AI about Sage platform content using natural language  
- 🔍 **Sage Content Analysis**: Automatically extracts and analyzes Sage platform content
- 🎨 **Modern UI**: Beautiful, responsive interface with dark mode support
- 📱 **Mobile Friendly**: Works on all screen sizes
- 🔧 **Configurable**: Optional API key integration for enhanced features

## Installation

### Option 1: Load as Unpacked Extension (Development)

1. Clone or download this repository
2. **IMPORTANT**: Generate proper icon files first (see Icon Generation section)
3. Open Chrome and navigate to `chrome://extensions/`
4. Enable "Developer mode" (toggle in top-right corner)
5. Click "Load unpacked" button
6. Select the `sage` folder containing the extension files
7. The extension should now appear in your extensions list

### Icon Generation (Required)

The extension needs proper PNG icon files. You have two options:

**Option A: Use the included generator**
1. Open `create-icons.html` in your browser
2. Click "Generate Icons" then "Download All Icons"
3. Replace the placeholder files in the `icons/` folder with the downloaded PNG files

**Option B: Create your own icons**
Create PNG icons in the `icons/` folder with these exact names and sizes:
- `icon16.png` (16x16 pixels)
- `icon32.png` (32x32 pixels) 
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

## Usage

1. **Visit a Sage website** - Navigate to any Sage domain (*.sage.com, *.sageintacct.com, etc.)
2. **Look for the floating icon** - A purple chat bubble appears in the bottom-right corner
3. **Click to chat** - Click the icon to open the chat interface
4. **Ask questions** - Type questions about Sage features and get AI responses
5. **Drag to reposition** - The floating icon can be dragged to any position

### Supported Sage Domains

- sage.com and all subdomains (*.sage.com)
- sageintacct.com and subdomains (*.sageintacct.com)
- sage.co.uk and subdomains (*.sage.co.uk)
- sage.ca and subdomains (*.sage.ca)
- sage.com.au and subdomains (*.sage.com.au)

### Example Conversations

- "What Sage products are mentioned on this page?"
- "How does this Sage feature help with accounting?"
- "Explain Sage's reporting capabilities"
- "What are the benefits of this Sage solution?"
- "How does this integrate with other Sage products?"

## Configuration

### API Key (Optional)

For enhanced AI features, you can configure an API key:

1. Click the extension icon in Chrome's toolbar
2. Enter your API key in the settings section
3. Click "Save"

**Note**: The extension works without an API key using demo responses.

## Technical Details

### Architecture

- **Manifest V3**: Uses the latest Chrome extension manifest format
- **Content Scripts**: Injects the floating chat interface into webpages
- **Background Service Worker**: Handles message routing and AI processing
- **Popup Interface**: Extension settings and information panel

### Files Structure

```
sage/
├── manifest.json          # Extension configuration
├── content.js            # Main content script
├── content.css           # Floating chat styles
├── background.js         # Background service worker
├── popup.html           # Extension popup interface
├── popup.css            # Popup styles
├── popup.js             # Popup functionality
├── icons/               # Extension icons (PNG files required)
├── create-icons.html    # Icon generator utility
└── README.md           # This file
```

### Permissions

The extension requires these permissions:
- `activeTab`: Access to current webpage content
- `storage`: Save user preferences and API keys
- `scripting`: Inject content scripts into webpages

## Development

### Customizing AI Responses

The current implementation uses mock AI responses in `background.js`. To integrate with a real AI service:

1. Uncomment and modify the `callAIAPI` method in `background.js`
2. Add your preferred AI service integration (OpenAI, Anthropic, etc.)
3. Update the API key handling in the popup interface

### Styling

- Modify `content.css` for floating chat appearance
- Update `popup.css` for extension popup styling
- Both files include dark mode support

### Content Extraction

The extension automatically extracts page content using:
- Page title and meta description
- Main content areas (article, main, etc.)
- Text content while excluding navigation and ads

## Browser Compatibility

- ✅ Chrome (Manifest V3)
- ✅ Edge (Chromium-based)
- ⚠️ Firefox (requires Manifest V2 adaptation)
- ⚠️ Safari (requires significant modifications)

## Privacy & Security

- Content is processed locally when possible
- API keys are stored securely in Chrome's sync storage
- No data is transmitted without user interaction
- Works on HTTPS and HTTP pages

## Troubleshooting

### Extension Not Loading
- **Check icon files**: Ensure PNG files exist in `icons/` folder
- Ensure all files are in the correct directory
- Check that manifest.json is valid JSON
- Verify Chrome Developer Mode is enabled

### Chat Not Appearing
- Refresh the webpage after installing
- Check if the page URL is supported (not chrome:// pages)
- Look for JavaScript errors in Chrome DevTools

### API Key Issues
- Verify the API key format is correct
- Check API service documentation for requirements
- Ensure sufficient API credits/quota

## Known Issues

- Icon files need to be generated before installation
- Extension doesn't work on Chrome internal pages (chrome://, chrome-extension://)
- Some websites with strict CSP may block the floating icon

## License

MIT License - feel free to modify and distribute.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues, questions, or feature requests, please create an issue in the repository or contact the development team.

---

**Sage AI Chat** - Making web content more accessible through AI-powered conversations.
