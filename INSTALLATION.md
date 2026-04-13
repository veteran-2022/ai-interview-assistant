# Installation Guide

## Prerequisites

This project requires Node.js to be installed on your system.

### Step 1: Install Node.js

1. Download Node.js from the official website:
   - Visit: https://nodejs.org/
   - Download the **LTS (Long Term Support)** version for Windows
   - Recommended version: Node.js 18.x or higher

2. Run the installer:
   - Double-click the downloaded `.msi` file
   - Follow the installation wizard
   - Make sure to check "Add to PATH" option
   - Complete the installation

3. Verify installation:
   - Open a new PowerShell or Command Prompt window
   - Run: `node --version`
   - Run: `npm --version`
   - Both commands should display version numbers

### Step 2: Install Project Dependencies

After Node.js is installed:

```bash
# Navigate to the project directory
cd d:\projects\ai_course\ai_test

# Install dependencies
npm install
```

### Step 3: Configure API Keys

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` file and add your LLM API credentials:

**For OpenAI:**
```env
VITE_LLM_API_URL=https://api.openai.com/v1/chat/completions
VITE_LLM_API_KEY=sk-your-actual-api-key-here
VITE_LLM_MODEL=gpt-3.5-turbo
```

**For DeepSeek (More affordable):**
```env
VITE_LLM_API_URL=https://api.deepseek.com/v1/chat/completions
VITE_LLM_API_KEY=your-deepseek-api-key-here
VITE_LLM_MODEL=deepseek-chat
```

### Step 4: Run the Application

```bash
# Start the development server
npm run dev
```

The application will open automatically in your default browser at `http://localhost:3000`

## Getting API Keys

### OpenAI API Key
1. Go to https://platform.openai.com/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste into `.env` file

### DeepSeek API Key (Recommended for cost)
1. Go to https://platform.deepseek.com/
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste into `.env` file

**Note:** DeepSeek is generally more affordable than OpenAI while providing good quality responses.

## Troubleshooting

### "npm is not recognized"
- Node.js is not installed or not in PATH
- Restart your terminal after installing Node.js
- Reinstall Node.js and ensure "Add to PATH" is checked

### Port 3000 already in use
- Change the port in `vite.config.js`:
```javascript
server: {
  port: 3001, // Change to any available port
  open: true
}
```

### Microphone not working
- Use Chrome or Edge browser (recommended)
- Allow microphone permissions when prompted
- Check Windows microphone privacy settings

### API errors
- Verify your API key is correct
- Check you have API credits/quota
- Ensure `.env` file is in the root directory
- Restart the dev server after changing `.env`

## Quick Start Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## System Requirements

- **OS**: Windows 10/11, macOS, or Linux
- **Browser**: Chrome or Edge (for Web Speech API support)
- **Node.js**: 16.x or higher
- **RAM**: 4GB minimum
- **Internet**: Required for LLM API calls
