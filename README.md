# AI Interview Assistant

A real-time AI-powered interview assistant that provides intelligent response suggestions during English interviews using speech recognition and LLM APIs.

## Features

- 🎤 **Real-time Speech Recognition** - Automatically transcribes interviewer questions using Web Speech API
- 🔊 **System Audio Capture** - Captures interviewer's voice from meeting software (DingTalk, Tencent Meeting, Zoom, etc.)
- 🤖 **AI-Powered Suggestions** - Get instant, intelligent answer suggestions from LLM (OpenAI, DeepSeek, etc.)
- 🎯 **Multi-language Support** - Support for English, Chinese, Japanese, and Korean interviews
- � **Meeting Software Compatible** - Works seamlessly with popular video conferencing platforms
- 📝 **Conversation Transcript** - Complete record of questions and AI suggestions
- 💡 **STAR Framework** - AI provides structured answers using proven interview frameworks
- 🎨 **Modern UI** - Clean, professional interface built with React and TailwindCSS

## Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **Speech Recognition**: Web Speech API (Chrome/Edge)
- **LLM Integration**: OpenAI API / DeepSeek API (configurable)

## Prerequisites

- Node.js 16+ and npm
- Modern browser with Web Speech API support (Chrome or Edge recommended)
- LLM API key (OpenAI, DeepSeek, or compatible service)

## Installation

1. Clone or download this project

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Configure your LLM API in `.env`:
```env
# For OpenAI
VITE_LLM_API_URL=https://api.openai.com/v1/chat/completions
VITE_LLM_API_KEY=sk-your-openai-api-key
VITE_LLM_MODEL=gpt-3.5-turbo

# OR for DeepSeek
VITE_LLM_API_URL=https://api.deepseek.com/v1/chat/completions
VITE_LLM_API_KEY=your-deepseek-api-key
VITE_LLM_MODEL=deepseek-chat
```

5. Start the development server:
```bash
npm run dev
```

6. Open your browser and navigate to `http://localhost:3000`

## Usage

### Setup Phase

1. **Select Interview Language**: Choose the language for speech recognition (English, Chinese, Japanese, Korean)

2. **Configure Audio Devices**:
   - Select microphone for interviewer's audio
   - Select microphone for your audio
   - Click "Test" buttons to verify audio input

3. **Choose Interview Mode**:
   - **Formal Interview**: Full AI assistance with real-time suggestions
   - **Test Mode**: Practice mode for testing the system

4. Click **"Start Interview"** to begin

### Interview Phase

1. **Start Recording**: Click the "Start" button to begin speech recognition

2. **Ask Questions**: The system will automatically detect and transcribe questions

3. **Get Suggestions**: AI will provide instant answer suggestions for each question

4. **View Transcript**: All questions and suggestions are logged in the conversation panel

5. **End Interview**: Click the back arrow to return to setup

## Browser Compatibility

- ✅ **Chrome** (Recommended)
- ✅ **Edge** (Recommended)
- ⚠️ **Firefox** (Limited Web Speech API support)
- ⚠️ **Safari** (Limited Web Speech API support)

## API Configuration

### OpenAI API
- Sign up at https://platform.openai.com
- Create an API key
- Recommended model: `gpt-3.5-turbo` or `gpt-4`

### DeepSeek API
- Sign up at https://platform.deepseek.com
- Create an API key
- Model: `deepseek-chat`

### Custom API
Any OpenAI-compatible API endpoint can be used by configuring the URL and key in `.env`

## Project Structure

```
interview-assistant/
├── src/
│   ├── components/
│   │   ├── InterviewSetup.jsx    # Setup and configuration screen
│   │   └── InterviewSession.jsx  # Active interview screen
│   ├── services/
│   │   └── llmService.js         # LLM API integration
│   ├── App.jsx                   # Main application component
│   ├── main.jsx                  # Application entry point
│   └── index.css                 # Global styles
├── public/
├── .env.example                  # Environment variables template
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## Features in Detail

### Speech Recognition
- Uses browser's native Web Speech API
- Continuous listening mode
- Real-time transcription
- Multi-language support

### AI Suggestions
- Context-aware responses based on conversation history
- STAR framework for behavioral questions
- Concise, actionable advice
- Professional tone and structure

### Audio Management
- Multiple microphone support
- Device testing functionality
- Separate channels for interviewer and candidate

## Troubleshooting

### Microphone Access Denied
- Check browser permissions for microphone access
- Ensure you're using HTTPS or localhost

### Speech Recognition Not Working
- Use Chrome or Edge browser
- Check microphone is properly connected
- Verify correct audio device is selected

### API Errors
- Verify API key is correct in `.env`
- Check API endpoint URL
- Ensure you have sufficient API credits
- Check network connectivity

### No Suggestions Generated
- Verify `.env` file is properly configured
- Check browser console for error messages
- Ensure API key has proper permissions

## Security Notes

- Never commit `.env` file to version control
- Keep your API keys secure
- Use environment variables for sensitive data
- Consider rate limiting for production use

## Future Enhancements

- [ ] Resume/CV upload for personalized suggestions
- [ ] Interview recording and playback
- [ ] Performance analytics and feedback
- [ ] Multiple LLM provider support
- [ ] Offline mode with local models
- [ ] Mobile app version
- [ ] Interview preparation materials

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Support

For issues or questions, please open an issue on the project repository.
