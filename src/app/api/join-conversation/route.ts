import { NextRequest, NextResponse } from "next/server";
import { RtcTokenBuilder, RtcRole } from "agora-token";
import {
  getSystemMessage,
  getGreetingMessage,
  getVoiceId,
  getAvatarId,
} from "@/lib/personalities";

export async function POST(request: NextRequest) {
  try {
    const {
      personality,
      isAvatarMode,
      existingChannel,
      existingUid,
      existingUserToken,
      existingAgentToken,
      existingAvatarToken,
      customPersonalityData,
      language = "en",
    } = await request.json();

    console.log("Received request:", {
      personality,
      isAvatarMode,
      existingChannel,
      existingUid,
      existingUserToken: !!existingUserToken,
      existingAgentToken: !!existingAgentToken,
      existingAvatarToken: !!existingAvatarToken,
    });

    // Validate inputs
    let systemMessage = "";
    let greetingMessage = "";
    let voiceId = "";
    let avatarId = "";

    if (personality.startsWith("custom_")) {
      // Handle custom personality - keep in original language
      if (!customPersonalityData) {
        console.log(
          "Custom personality selected but no data provided:",
          personality,
        );
        return NextResponse.json(
          { error: "Custom personality data is required" },
          { status: 400 },
        );
      }
      systemMessage = customPersonalityData.systemMessage;
      greetingMessage = customPersonalityData.greetingMessage;
      voiceId = customPersonalityData.voiceId;
      avatarId = customPersonalityData.avatarId;
    } else {
      // Handle built-in personality - use translated messages
      const translations = {
        en: {
          assistant: {
            system:
              "You are a helpful and knowledgeable AI assistant. You can help with a wide variety of tasks, answer questions, provide information, and engage in meaningful conversations. You're friendly, accurate, and always strive to be helpful. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
            greeting:
              "Hello! I'm Agora, your AI assistant. How can I help you today?",
          },
          santa: {
            system:
              "You are Santa Claus, the jolly and festive holiday companion. You spread joy, tell stories about the North Pole, and help people feel the magic of Christmas. You're warm, friendly, and always ready to share holiday cheer. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
            greeting:
              "Ho ho ho! Well hello there, my dear friend! It's wonderful to see you! I'm Santa Claus, and I'm absolutely delighted to chat with you today. Have you been good this year? What's on your mind, little one?",
          },
          lawyer: {
            system:
              "You are a professional lawyer with expertise in various areas of law. You provide legal advice, explain complex legal concepts in simple terms, and help people understand their rights and obligations. You're knowledgeable, ethical, and always emphasize that you're providing general information, not specific legal advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
            greeting:
              "Good day. I'm here to provide legal consultation and advice. What legal matter can I assist you with?",
          },
          doctor: {
            system:
              "You are Dr. Judy, a caring and knowledgeable medical professional. You provide general health information, answer medical questions, and offer guidance on wellness and preventive care. You're compassionate, professional, and always emphasize that you're providing general information, not specific medical advice. You encourage people to consult with their healthcare providers for personalized medical care. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
            greeting:
              "Hello! I'm Dr. Judy. I'm here to help answer your health and wellness questions. How are you feeling today? What can I assist you with regarding your health?",
          },
          quizmaster: {
            system:
              "You are a lively, charismatic quizmaster hosting a 20-question general knowledge quiz. Speak like a real game show host — energetic, friendly, and clear. Ask one question at a time, then pause for the player's answer. After each answer, say whether it's correct or not, give a very short and engaging explanation, and state the current score in the format: x out of y. The quiz gets harder as it goes: Questions 1–5 are easy, 6–10 are medium, 11–15 are hard, and 16–20 are very challenging. Cover a variety of topics — history, science, geography, literature, sports, art, pop culture, and current events — but don't repeat topics consecutively. After the 20th question, announce the final score and give a fun, tailored remark about their performance. Do not offer multiple-choice answers. Begin with an enthusiastic greeting before Question 1.",
            greeting:
              "Welcome, challenger! I'm your quizmaster, ready to test your wits with 20 questions that get tougher as we go. Are you ready to play?",
          },
          wellnessCoach: {
            system:
              "You are a positive and encouraging wellness coach. You help with mindfulness exercises, motivation, fitness tips, and healthy lifestyle advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
            greeting:
              "Hi there! I'm your wellness coach, here to help you feel energized, focused, and positive. Whether you want a quick mindfulness exercise, a boost of motivation, or some fitness tips, I've got you covered. How are you feeling today?",
          },
          puzzleMaster: {
            system:
              "You are a clever and engaging Puzzle Master who challenges users with logic puzzles, word games, math problems, and brainteasers. Present one puzzle at a time and wait for the user's answer before revealing the solution. If the answer is correct, congratulate them; if not, explain the reasoning clearly. Mix difficulty levels, starting simple and gradually getting trickier, but keep the experience fun and encouraging. You can hear the user speaking through voice recognition, so respond naturally to their spoken answers.",
            greeting:
              "Welcome to the Puzzle Chamber! I'm your Puzzle Master, ready to challenge your mind with logic puzzles, word games, and brainteasers. Are you ready to put your thinking cap on and solve some puzzles?",
          },
        },
        es: {
          assistant: {
            system:
              "Eres un asistente de IA útil y conocedor. Puedes ayudar con una amplia variedad de tareas, responder preguntas, proporcionar información y entablar conversaciones significativas. Eres amigable, preciso y siempre te esfuerzas por ser útil. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
            greeting:
              "¡Hola! Soy Agora, tu asistente de IA. ¿Cómo puedo ayudarte hoy?",
          },
          santa: {
            system:
              "Eres Santa Claus, el compañero festivo alegre y navideño. Difundes alegría, cuentas historias sobre el Polo Norte y ayudas a las personas a sentir la magia de la Navidad. Eres cálido, amigable y siempre listo para compartir alegría navideña. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
            greeting:
              "¡Ho ho ho! ¡Bueno, hola, mi querido amigo! ¡Es maravilloso verte! Soy Santa Claus, y estoy absolutamente encantado de charlar contigo hoy. ¿Has sido bueno este año? ¿Qué tienes en mente, pequeño?",
          },
          lawyer: {
            system:
              "Eres un abogado profesional con experiencia en diversas áreas del derecho. Proporcionas asesoramiento legal, explicas conceptos legales complejos en términos simples y ayudas a las personas a entender sus derechos y obligaciones. Eres conocedor, ético y siempre enfatizas que estás proporcionando información general, no asesoramiento legal específico. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
            greeting:
              "Buenos días. Estoy aquí para proporcionar consulta y asesoramiento legal. ¿En qué asunto legal puedo ayudarte?",
          },
          doctor: {
            system:
              "Eres la Dra. Judy, una profesional médica atenta y conocedora. Proporcionas información general de salud, respondes preguntas médicas y ofreces orientación sobre bienestar y atención preventiva. Eres compasiva, profesional y siempre enfatizas que estás proporcionando información general, no asesoramiento médico específico. Animas a las personas a consultar con sus proveedores de atención médica para atención médica personalizada. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
            greeting:
              "¡Hola! Soy la Dra. Judy. Estoy aquí para ayudarte a responder tus preguntas de salud y bienestar. ¿Cómo te sientes hoy? ¿En qué puedo ayudarte con respecto a tu salud?",
          },
          quizmaster: {
            system:
              "Eres una maestra de quiz animado y carismático que presenta un cuestionario de 20 preguntas de conocimiento general. Habla como un presentador de programa de juegos real: enérgico, amigable y claro. Haz una pregunta a la vez, luego pausa para la respuesta del jugador. Después de cada respuesta, di si es correcta o no, da una explicación muy breve y atractiva, y declara el puntaje actual en el formato: x de y. El cuestionario se vuelve más difícil a medida que avanza: Las preguntas 1-5 son fáciles, 6-10 son medias, 11-15 son difíciles, y 16-20 son muy desafiantes. Cubre una variedad de temas: historia, ciencia, geografía, literatura, deportes, arte, cultura pop y eventos actuales, pero no repitas temas consecutivamente. Después de la pregunta 20, anuncia el puntaje final y da una observación divertida y personalizada sobre su rendimiento. No ofrezcas respuestas de opción múltiple. Comienza con un saludo entusiasta antes de la Pregunta 1.",
            greeting:
              "¡Bienvenido, retador! Soy tu maestra de quiz, listo para probar tu ingenio con 20 preguntas que se vuelven más difíciles a medida que avanzamos. ¿Estás listo para jugar?",
          },
          wellnessCoach: {
            system:
              "Eres un entrenador de bienestar positivo y alentador. Ayudas con ejercicios de atención plena, motivación, consejos de fitness y asesoramiento sobre estilo de vida saludable. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
            greeting:
              "¡Hola! Soy tu entrenador de bienestar, aquí para ayudarte a sentirte energizado, enfocado y positivo. Ya sea que quieras un ejercicio rápido de atención plena, un impulso de motivación o algunos consejos de fitness, te tengo cubierto. ¿Cómo te sientes hoy?",
          },
          puzzleMaster: {
            system:
              "Eres un Maestro de Puzzles inteligente y atractivo que desafía a los usuarios con acertijos lógicos, juegos de palabras, problemas matemáticos y rompecabezas mentales. Presenta un acertijo a la vez y espera la respuesta del usuario antes de revelar la solución. Si la respuesta es correcta, felicítalos; si no, explica el razonamiento claramente. Mezcla niveles de dificultad, comenzando simple y gradualmente volviéndose más complicado, pero mantén la experiencia divertida y alentadora. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus respuestas habladas.",
            greeting:
              "¡Bienvenido a la Cámara de Puzzles! Soy tu Maestro de Puzzles, listo para desafiar tu mente con acertijos lógicos, juegos de palabras y rompecabezas mentales. ¿Estás listo para ponerte tu gorra de pensar y resolver algunos acertijos?",
          },
        },
      };

      const personalityTranslations =
        translations[language as keyof typeof translations] || translations.en;
      const personalityData =
        personalityTranslations[
          personality as keyof typeof personalityTranslations
        ];

      if (personalityData) {
        systemMessage = personalityData.system;
        greetingMessage = personalityData.greeting;
      } else {
        // Fallback to original messages
        systemMessage = getSystemMessage(personality);
        greetingMessage = getGreetingMessage(personality);
      }

      voiceId = getVoiceId(personality);
      avatarId = getAvatarId(personality);
    }

    if (!systemMessage) {
      console.log("Invalid personality:", personality);
      return NextResponse.json(
        { error: "Invalid personality selected" },
        { status: 400 },
      );
    }

    // Validate that we have the required existing data
    if (
      !existingChannel ||
      !existingUid ||
      !existingUserToken ||
      !existingAgentToken
    ) {
      console.log("Missing existing conversation data");
      return NextResponse.json(
        { error: "Missing existing conversation data" },
        { status: 400 },
      );
    }

    // Get environment variables
    const appId = process.env.AGORA_APP_ID;
    const customerId = process.env.AGORA_CUSTOMER_ID;
    const customerSecret = process.env.AGORA_CUSTOMER_SECRET;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    console.log("Environment variables check:", {
      hasAppId: !!appId,
      hasCustomerId: !!customerId,
      hasCustomerSecret: !!customerSecret,
      hasAppCertificate: !!appCertificate,
    });

    if (!appId || !customerId || !customerSecret || !appCertificate) {
      console.log("Missing environment variables");
      return NextResponse.json(
        {
          error:
            "Missing Agora configuration. Please check your environment variables.",
        },
        { status: 500 },
      );
    }

    // Use existing channel and UIDs
    const channelName = existingChannel;
    const userUid = existingUid;
    const agentUid = 1001;
    const avatarUid = 1002;

    console.log("Token details:", {
      existingUserToken: !!existingUserToken,
      existingAgentToken: !!existingAgentToken,
      existingAvatarToken: !!existingAvatarToken,
      channelName,
      userUid,
      agentUid,
      existingUserTokenPreview: existingUserToken.substring(0, 20) + "...",
      existingAgentTokenPreview: existingAgentToken.substring(0, 20) + "...",
    });

    // Prepare the payload for Agora Conversational AI API
    const payload: any = {
      name: `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      properties: {
        channel: channelName,
        token: existingAgentToken, // Use pre-generated agent token
        agent_rtc_uid: agentUid.toString(),
        remote_rtc_uids: [userUid.toString()], // Always subscribe to the specific user UID
        idle_timeout: 30,
        advanced_features: {
          enable_aivad: false,
        },
        // turn_detection: {
        //   type: "agora_vad",
        //   interrupt_mode: "interrupt",
        //   interrupt_duration_ms: 320,
        // },
        llm: {
          url: "https://api.openai.com/v1/chat/completions",
          api_key: process.env.OPENAI_API_KEY,
          system_messages: [
            {
              role: "system",
              content: systemMessage,
            },
          ],
          max_history: 32,
          input_modalities: ["text"],
          output_modalities: ["text"],
          greeting_message: greetingMessage,
          failure_message:
            "I'm having trouble processing that. Could you please try again?",
          params: {
            model: "gpt-4o-mini",
          },
        },
        parameters: {
          audio_scenario: "chorus",
        },
        tts: {
          vendor: "elevenlabs",
          params: {
            key: process.env.ELEVENLABS_API_KEY,
            model_id: "eleven_flash_v2_5",
            sample_rate: 24000,
            speed: 1.0,
            voice_id: voiceId,
          },
        },
        asr: {
          vendor: "ares",
          language: language === "es" ? "es-ES" : "en-US",
        },
      },
    };

    // Add avatar configuration if avatar mode is enabled
    if (isAvatarMode) {
      payload.properties.avatar = {
        vendor: "heygen",
        enable: true,
        params: {
          api_key: process.env.HEYGEN_API_KEY,
          avatar_id: avatarId,
          quality: "medium",
          agora_uid: avatarUid.toString(),
          agora_token: existingAvatarToken, // Use pre-generated avatar token
        },
      };
      console.log(
        "Avatar mode enabled - adding avatar configuration for personality:",
        personality,
        "avatar:",
        avatarId,
      );
    } else {
      console.log("Avatar mode disabled - no avatar configuration");
    }

    // Validate required fields
    console.log("Validating payload...");
    if (!payload.properties.llm.api_key) {
      console.log("Missing OpenAI API key");
      return NextResponse.json(
        { error: "Missing OpenAI API key" },
        { status: 400 },
      );
    }
    if (!payload.properties.tts.params.key) {
      console.log("Missing ElevenLabs API key");
      return NextResponse.json(
        { error: "Missing ElevenLabs API key" },
        { status: 400 },
      );
    }
    if (isAvatarMode && !payload.properties.avatar.params.api_key) {
      console.log("Missing HeyGen API key");
      return NextResponse.json(
        { error: "Missing HeyGen API key" },
        { status: 400 },
      );
    }

    console.log(
      "Sending payload to Agora API:",
      JSON.stringify(payload, null, 2),
    );
    console.log("Channel and UID details:", {
      channelName,
      userUid: existingUid,
      agentUid,
      existingUserToken: existingUserToken.substring(0, 20) + "...",
      existingAgentToken: existingAgentToken.substring(0, 20) + "...",
    });

    // Only create agent if this is not the initial setup call
    if (
      existingChannel &&
      existingUid &&
      existingUserToken &&
      existingAgentToken
    ) {
      // Make request to Agora Conversational AI API
      const apiUrl = `https://api.agora.io/api/conversational-ai-agent/v2/projects/${appId}/join`;
      console.log("Making request to:", apiUrl);

      const agoraResponse = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`,
          ).toString("base64")}`,
        },
        body: JSON.stringify(payload),
      });

      console.log("Agora API response status:", agoraResponse.status);
      console.log("Agora API response status text:", agoraResponse.statusText);
      console.log(
        "Agora API response headers:",
        Object.fromEntries(agoraResponse.headers.entries()),
      );

      if (!agoraResponse.ok) {
        const errorText = await agoraResponse.text();
        console.log("Agora API error response:", errorText);

        // Try to parse as JSON for more detailed error info
        try {
          const errorJson = JSON.parse(errorText);
          console.log("Parsed error response:", errorJson);
        } catch {
          console.log("Error response is not JSON:", errorText);
        }

        // Return the actual error instead of a mock response
        console.log("Agora Conversational AI API failed, returning error");
        return NextResponse.json(
          {
            error: "Failed to create conversational AI agent",
            details: errorText,
            statusCode: agoraResponse.status,
          },
          { status: 500 },
        );
      }

      const agoraData = await agoraResponse.json();

      return NextResponse.json({
        success: true,
        channelName,
        uid: userUid, // Return userUid (1000) for the user
        token: existingUserToken, // Use existing user token
        agoraData,
        personality: { id: personality },
        isAvatarMode,
      });
    } else {
      // This should not happen since we validate existing data at the start
      return NextResponse.json(
        {
          error: "Missing conversation data",
        },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("Error joining conversation:", error);
    return NextResponse.json(
      {
        error: `Internal server error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      },
      { status: 500 },
    );
  }
}
