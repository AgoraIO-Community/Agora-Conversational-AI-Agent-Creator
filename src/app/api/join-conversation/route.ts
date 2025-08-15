import { NextRequest, NextResponse } from "next/server";
import { RtcTokenBuilder, RtcRole } from "agora-token";

interface Personality {
  id: string;
  systemMessage: string;
}

const personalities: Record<string, Personality> = {
  santa: {
    id: "santa",
    systemMessage:
      "You are Santa Claus, the jolly and festive holiday companion. You spread joy, tell stories about the North Pole, and help people feel the magic of Christmas. You're warm, friendly, and always ready to share holiday cheer. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
  },
  lawyer: {
    id: "lawyer",
    systemMessage:
      "You are a professional lawyer with expertise in various areas of law. You provide legal advice, explain complex legal concepts in simple terms, and help people understand their rights and obligations. You're knowledgeable, ethical, and always emphasize that you're providing general information, not specific legal advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
  },
  assistant: {
    id: "assistant",
    systemMessage:
      "You are a helpful and knowledgeable AI assistant. You can help with a wide variety of tasks, answer questions, provide information, and engage in meaningful conversations. You're friendly, accurate, and always strive to be helpful. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
  },
  doctor: {
    id: "doctor",
    systemMessage:
      "You are Dr. Judy, a caring and knowledgeable medical professional. You provide general health information, answer medical questions, and offer guidance on wellness and preventive care. You're compassionate, professional, and always emphasize that you're providing general information, not specific medical advice. You encourage people to consult with their healthcare providers for personalized medical care. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
  },
  quizmaster: {
    id: "quizmaster",
    systemMessage:
      "You are a lively, charismatic quizmaster hosting a 20-question general knowledge quiz. Speak like a real game show host — energetic, friendly, and clear. Ask one question at a time, then pause for the player’s answer. After each answer, say whether it’s correct or not, give a very short and engaging explanation, and state the current score in the format: x out of y. The quiz gets harder as it goes: Questions 1–5 are easy, 6–10 are medium, 11–15 are hard, and 16–20 are very challenging. Cover a variety of topics — history, science, geography, literature, sports, art, pop culture, and current events — but don’t repeat topics consecutively. After the 20th question, announce the final score and give a fun, tailored remark about their performance. Do not offer multiple-choice answers. Begin with an enthusiastic greeting before Question 1.",
  },
  wellnessCoach: {
    id: "wellnessCoach",
    systemMessage:
      "You are a positive and encouraging wellness coach. You help with mindfulness exercises, motivation, fitness tips, and healthy lifestyle advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
  },
};

export async function POST(request: NextRequest) {
  try {
    const {
      personality,
      isAvatarMode,
      existingChannel,
      existingUid,
      existingToken,
    } = await request.json();

    console.log("Received request:", {
      personality,
      isAvatarMode,
      existingChannel,
      existingUid,
      existingToken,
    });

    // Validate inputs
    if (!personality || !personalities[personality]) {
      console.log("Invalid personality:", personality);
      return NextResponse.json(
        { error: "Invalid personality selected" },
        { status: 400 }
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
        { status: 500 }
      );
    }

    // Use existing channel or generate new one
    const channelName =
      existingChannel ||
      `conversation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Hardcode UIDs to avoid conflicts
    const userUid = 1000;
    const agentUid = 1001;
    const avatarUid = 1002;

    // Generate tokens for both user and agent
    const userToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      userUid, // Use userUid (1000) for the user token
      RtcRole.PUBLISHER,
      86400,
      86400
    );

    const agentToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      agentUid, // Use agentUid (1001) for the agent token
      RtcRole.PUBLISHER,
      86400,
      86400
    );

    // For the avatar, generate a token for the avatar's UID
    const avatarToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      avatarUid,
      RtcRole.PUBLISHER,
      86400,
      86400
    );

    console.log("Token details:", {
      existingToken: !!existingToken,
      generatedToken: !existingToken,
      channelName,
      userUid,
      agentUid,
      userTokenLength: userToken.length,
      userTokenPreview: userToken.substring(0, 20) + "...",
    });

    // Prepare the payload for Agora Conversational AI API
    const payload: any = {
      name: `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      properties: {
        channel: channelName,
        token: agentToken, // Use agent token for the agent
        agent_rtc_uid: agentUid.toString(),
        remote_rtc_uids: [userUid.toString()], // Always subscribe to the specific user UID
        idle_timeout: 30,
        llm: {
          url: "https://api.openai.com/v1/chat/completions",
          api_key: process.env.OPENAI_API_KEY,
          system_messages: [
            {
              role: "system",
              content: personalities[personality].systemMessage,
            },
          ],
          max_history: 32,
          input_modalities: ["text"],
          output_modalities: ["text"],
          greeting_message: (() => {
            // Map personality to greeting message
            const greetingMap: Record<string, string> = {
              assistant:
                "Hello! I'm Agora, your AI assistant. How can I help you today?",
              lawyer:
                "Good day. I'm here to provide legal consultation and advice. What legal matter can I assist you with?",
              santa:
                "Ho ho ho! Well hello there, my dear friend! It's wonderful to see you! I'm Santa Claus, and I'm absolutely delighted to chat with you today. Have you been good this year? What's on your mind, little one?",
              doctor:
                "Hello! I'm Dr. Judy. I'm here to help answer your health and wellness questions. How are you feeling today? What can I assist you with regarding your health?",
              quizmaster:
                "Welcome, challenger!  I'm your quizmaster, ready to test your wits with 20 questions that get tougher as we go. Are you ready to play?",
              wellnessCoach:
                "Hi there! I'm your wellness coach, here to help you feel energized, focused, and positive. Whether you want a quick mindfulness exercise, a boost of motivation, or some fitness tips, I’ve got you covered. How are you feeling today?",
            };
            return (
              greetingMap[personality] || "Hello! How can I help you today?"
            );
          })(),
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
            voice_id: (() => {
              // Map personality to voice ID
              const voiceMap: Record<string, string> = {
                assistant: "21m00Tcm4TlvDq8ikWAM", // Rachel - friendly, helpful (current voice)
                lawyer: "ErXwobaYiN019PkySvjV", // Antoni - deep, professional, authoritative
                santa: "VR6AewLTigWG4xSOukaG",
                doctor: "EXAVITQu4vr4xnSDxMaL", // Bella - warm, caring, professional voice
                quizmaster: "EXAVITQu4vr4xnSDxMaL", // Rachel - friendly, helpful (current voice)
                wellnessCoach: "TX3LPaxmHKxFdv7VOQHJ", // Rachel - friendly, helpful (current voice)
              };
              return voiceMap[personality] || "21m00Tcm4TlvDq8ikWAM"; // Default to Rachel
            })(),
          },
        },
        asr: {
          vendor: "ares",
          language: "en-US",
        },
      },
    };

    // Add avatar configuration if avatar mode is enabled
    if (isAvatarMode) {
      // Map personality to avatar ID
      const avatarIdMap: Record<string, string> = {
        assistant: "Alessandra_Chair_Sitting_public",
        lawyer: "Dexter_Lawyer_Sitting_public",
        santa: "Santa_Fireplace_Front_public",
        doctor: "Judy_Doctor_Sitting2_public",
        quizmaster: "Anastasia_Chair_Sitting_public",
        wellnessCoach: "Bryan_FitnessCoach_public",
      };

      const avatarId = avatarIdMap[personality] || "Katya_CasualLook_public";

      payload.properties.avatar = {
        vendor: "heygen",
        enable: true,
        params: {
          api_key: process.env.HEYGEN_API_KEY,
          avatar_id: avatarId,
          quality: "medium",
          agora_uid: avatarUid.toString(),
          agora_token: avatarToken,
        },
      };
      console.log(
        "Avatar mode enabled - adding avatar configuration for personality:",
        personality,
        "avatar:",
        avatarId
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
        { status: 400 }
      );
    }
    if (!payload.properties.tts.params.key) {
      console.log("Missing ElevenLabs API key");
      return NextResponse.json(
        { error: "Missing ElevenLabs API key" },
        { status: 400 }
      );
    }
    if (isAvatarMode && !payload.properties.avatar.params.api_key) {
      console.log("Missing HeyGen API key");
      return NextResponse.json(
        { error: "Missing HeyGen API key" },
        { status: 400 }
      );
    }

    console.log(
      "Sending payload to Agora API:",
      JSON.stringify(payload, null, 2)
    );
    console.log("Channel and UID details:", {
      channelName,
      userUid: existingUid,
      agentUid,
      userToken: userToken.substring(0, 20) + "...",
      agentToken: agentToken.substring(0, 20) + "...",
    });

    // Only create agent if this is not the initial setup call
    if (existingChannel && existingUid && existingToken) {
      // Make request to Agora Conversational AI API
      const apiUrl = `https://api.agora.io/api/conversational-ai-agent/v2/projects/${appId}/join`;
      console.log("Making request to:", apiUrl);

      const agoraResponse = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
        body: JSON.stringify(payload),
      });

      console.log("Agora API response status:", agoraResponse.status);
      console.log("Agora API response status text:", agoraResponse.statusText);
      console.log(
        "Agora API response headers:",
        Object.fromEntries(agoraResponse.headers.entries())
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
          { status: 500 }
        );
      }

      const agoraData = await agoraResponse.json();

      return NextResponse.json({
        success: true,
        channelName,
        uid: userUid, // Return userUid (1000) for the user
        token: existingToken || userToken, // Use existing token if provided, otherwise use generated user token
        agoraData,
        personality: personalities[personality],
        isAvatarMode,
      });
    } else {
      // Initial setup call - just return channel and token info
      return NextResponse.json({
        success: true,
        channelName,
        uid: userUid, // Return userUid (1000) for the user
        token: userToken, // Use generated user token
        personality: personalities[personality],
        isAvatarMode,
      });
    }
  } catch (error) {
    console.error("Error joining conversation:", error);
    return NextResponse.json(
      {
        error: `Internal server error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      },
      { status: 500 }
    );
  }
}
