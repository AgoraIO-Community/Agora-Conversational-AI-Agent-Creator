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
    if (!personality || !getSystemMessage(personality)) {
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
              content: getSystemMessage(personality),
            },
          ],
          max_history: 32,
          input_modalities: ["text"],
          output_modalities: ["text"],
          greeting_message: getGreetingMessage(personality),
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
            voice_id: getVoiceId(personality),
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
      const avatarId = getAvatarId(personality);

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
        personality: { id: personality },
        isAvatarMode,
      });
    } else {
      // Initial setup call - just return channel and token info
      return NextResponse.json({
        success: true,
        channelName,
        uid: userUid, // Return userUid (1000) for the user
        token: userToken, // Use generated user token
        personality: { id: personality },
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
