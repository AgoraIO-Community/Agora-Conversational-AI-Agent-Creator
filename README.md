# Agora Conversational AI App

A mobile-friendly conversational AI application built with Next.js 14, featuring virtual avatars and voice interactions powered by Agora's Conversational AI platform.

## Features

- **Dark Theme UI**: Beautiful dark interface with Agora brand colors (cyan blue gradients)
- **AI Personalities**: Choose from Santa, Lawyer, or AI Assistant with unique system messages
- **Dual Modes**: Virtual Avatar (video + audio) or Voice Only (audio-only) conversations
- **Mobile Optimized**: Responsive design optimized for iPhone screens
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
cd agora-conversational-ai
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

1. **Select AI Personality**: Choose from Santa, Lawyer, or AI Assistant
2. **Choose Mode**: Toggle between Virtual Avatar (video + audio) or Voice Only
3. **Join Conversation**: Click the "Join Conversation" button to start
4. **Interact**: The AI will respond based on the selected personality

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── join-conversation/
│   │       └── route.ts          # API endpoint for joining conversations
│   ├── globals.css               # Global styles with dark theme
│   ├── layout.tsx                # Root layout with dark theme
│   └── page.tsx                  # Main application interface
├── components/
│   └── ui/                       # shadcn/ui components
└── lib/
    └── utils.ts                  # Utility functions
```

## API Endpoints

### POST /api/join-conversation

Joins an Agora Conversational AI session.

**Request Body:**

```json
{
  "personality": "santa|lawyer|assistant",
  "isAvatarMode": true|false
}
```

**Response:**

```json
{
  "success": true,
  "channelName": "conversation_1234567890_abc123",
  "uid": "123456",
  "token": "agora_token_here",
  "agoraData": {
    /* Agora API response */
  },
  "personality": {
    /* Selected personality data */
  },
  "isAvatarMode": true
}
```

## Customization

### Adding New Personalities

1. Update the `personalities` array in `src/app/page.tsx`
2. Add corresponding system messages in `src/app/api/join-conversation/route.ts`
3. Add appropriate icons from Lucide React

### Modifying TTS/Avatar Settings

Update the payload in the API route to use different:

- ElevenLabs voice IDs
- HeyGen avatar IDs
- OpenAI models

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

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

### Debug Mode

Enable debug logging by adding `console.log` statements in the API route or checking browser developer tools.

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
