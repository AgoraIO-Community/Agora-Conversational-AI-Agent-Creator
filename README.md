# Conversational AI

Voice-first AI conversations with multiple characters and virtual avatars. Built with Next.js 14 and powered by Agora's Conversational AI platform.

## Features

- **Voice Activity Monitor**: Real-time animated bars showing audio capture with color gradients
- **Multiple AI Characters**: Choose from Santa, Lawyer, Doctor, Quiz Master, Wellness Coach, and AI Assistant
- **Virtual Avatars**: Lifelike HeyGen avatars with synchronized lip movement
- **Dual Modes**: Virtual Avatar (video + audio) or Voice Only (audio-only) conversations
- **Responsive Design**: Optimized for both desktop and mobile devices
- **Real-time AI**: Powered by Agora's Conversational AI with OpenAI GPT-4, ElevenLabs TTS, and HeyGen avatars

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **AI Integration**: Agora Conversational AI API
- **TTS**: ElevenLabs
- **Avatars**: HeyGen
- **LLM**: OpenAI GPT-4

## Prerequisites

Before running this application, you'll need:

1. **Agora Account**: Sign up at [Agora.io](https://agora.io) and create a project
2. **OpenAI API Key**: Get your API key from [OpenAI](https://platform.openai.com)
3. **ElevenLabs API Key**: Sign up at [ElevenLabs](https://elevenlabs.io)
4. **HeyGen API Key**: Sign up at [HeyGen](https://heygen.com)

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Agora Configuration
AGORA_APP_ID=your_agora_app_id
AGORA_CUSTOMER_ID=your_agora_customer_id
AGORA_CUSTOMER_SECRET=your_agora_customer_secret
AGORA_APP_CERTIFICATE=your_agora_app_certificate

# API Keys
OPENAI_API_KEY=your_openai_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
HEYGEN_API_KEY=your_heygen_api_key
```

### Getting Agora Credentials

1. Go to [Agora Console](https://console.agora.io)
2. Create a new project or select an existing one
3. Navigate to "Project Management" → "Project Settings"
4. Copy the App ID, Customer ID, Customer Secret, and App Certificate

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd ai4
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables (see above)

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Select AI Character**: Choose from Santa, Lawyer, Doctor, Quiz Master, Wellness Coach, or AI Assistant
2. **Choose Mode**: Toggle between Virtual Avatar (video + audio) or Voice Only
3. **Join Conversation**: Click the "Join Conversation" button to start
4. **Voice Activity**: Watch the animated bars to see your audio being captured
5. **Interact**: The AI will respond based on the selected character

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── setup-conversation/
│   │   │   └── route.ts          # Token and channel generation
│   │   ├── join-conversation/
│   │   │   └── route.ts          # AI agent creation
│   │   └── leave-agent/
│   │       └── route.ts          # Agent cleanup
│   ├── conversation/
│   │   └── page.tsx              # Active conversation interface
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Character selection interface
├── components/
│   └── ui/                       # shadcn/ui components
├── hooks/
│   └── useAgoraCall.ts           # Agora RTC hook
└── lib/
    ├── personalities.tsx         # Character definitions and helpers
    └── utils.ts                  # Utility functions
```

## API Endpoints

### POST /api/setup-conversation

Generates tokens and channel for initial conversation setup.

**Request Body:**

```json
{
  "personality": "santa|lawyer|doctor|quizmaster|wellnessCoach|assistant",
  "isAvatarMode": true|false
}
```

**Response:**

```json
{
  "success": true,
  "channelName": "conversation_1234567890_abc123",
  "uid": 1000,
  "token": "agora_token_here",
  "personality": {
    "id": "santa"
  },
  "isAvatarMode": true
}
```

### POST /api/join-conversation

Creates the AI agent for an existing conversation.

**Request Body:**

```json
{
  "personality": "santa|lawyer|doctor|quizmaster|wellnessCoach|assistant",
  "isAvatarMode": true|false,
  "existingChannel": "conversation_1234567890_abc123",
  "existingUid": 1000,
  "existingToken": "agora_token_here"
}
```

### POST /api/leave-agent

Stops the AI agent when leaving the conversation.

**Request Body:**

```json
{
  "agentId": "agent_id_from_join_response"
}
```

## Characters

### Available Characters

- **Santa**: Jolly and festive holiday companion
- **Lawyer**: Professional legal advisor and consultant  
- **Doctor**: Caring medical professional and health advisor
- **Quiz Master**: Lively quizmaster hosting a 20-question general knowledge quiz
- **Wellness Coach**: Positive and encouraging wellness coach
- **AI Assistant**: Helpful and knowledgeable AI companion

### Character Configuration

Each character has:
- **System Message**: Defines personality and behavior
- **Greeting Message**: Initial message when joining
- **Voice ID**: ElevenLabs voice for TTS
- **Avatar ID**: HeyGen avatar for video mode
- **Icon**: Lucide React icon for UI

## Customization

### Adding New Characters

1. Update the `personalities` object in `src/lib/personalities.tsx`
2. Add system message, greeting, voice ID, and avatar ID
3. Import and add the character's icon

### Modifying Voice/Avatar Settings

Update the character definitions in `src/lib/personalities.tsx`:

- **Voice IDs**: ElevenLabs voice identifiers
- **Avatar IDs**: HeyGen avatar identifiers  
- **System Messages**: Personality and behavior definitions
- **Greeting Messages**: Initial conversation starters

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

The app is configured with:
- `eslint.ignoreDuringBuilds: true`
- `typescript.ignoreBuildErrors: true` 
- `output: 'standalone'`

### Other Platforms

The app can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Troubleshooting

### Common Issues

1. **"Missing Agora configuration"**: Ensure all environment variables are set
2. **"Failed to join conversation"**: Check your Agora credentials and API keys
3. **Avatar not showing**: Verify your HeyGen API key and avatar ID
4. **No audio**: Check ElevenLabs API key and voice ID
5. **Voice activity bars not moving**: Check microphone permissions

### Debug Mode

Enable debug logging by checking browser developer tools or server logs.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues related to:

- **Agora Services**: Contact [Agora Support](https://agora.io/support)
- **OpenAI**: Check [OpenAI Documentation](https://platform.openai.com/docs)
- **ElevenLabs**: Visit [ElevenLabs Support](https://elevenlabs.io/support)
- **HeyGen**: Contact [HeyGen Support](https://heygen.com/support)
