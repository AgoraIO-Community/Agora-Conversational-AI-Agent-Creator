import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const appId = process.env.AGORA_APP_ID;
    const customerId = process.env.AGORA_CUSTOMER_ID;
    const customerSecret = process.env.AGORA_CUSTOMER_SECRET;

    if (!appId || !customerId || !customerSecret) {
      return NextResponse.json(
        { error: "Missing credentials" },
        { status: 500 }
      );
    }

    // Generate a real token for testing
    const { RtcTokenBuilder } = require("agora-token");
    const testToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      process.env.AGORA_APP_CERTIFICATE,
      "test_channel",
      "123",
      1, // Role.PUBLISHER = 1
      3600
    );

    // Test with correct payload structure based on Agora docs
    const testPayload = {
      name: "test_agent_001",
      properties: {
        channel: "test_channel",
        token: testToken,
        agent_rtc_uid: "123",
        remote_rtc_uids: ["*"],
        idle_timeout: 30,
        llm: {
          url: "https://api.openai.com/v1/chat/completions",
          api_key: process.env.OPENAI_API_KEY,
          system_messages: [
            {
              role: "system",
              content: "You are a helpful assistant.",
            },
          ],
          max_history: 32,
          greeting_message: "Hello! How can I help you today?",
          failure_message:
            "I'm having trouble processing that. Could you please try again?",
          params: {
            model: "gpt-3.5-turbo",
          },
        },
        tts: {
          vendor: "elevenlabs",
          params: {
            api_key: process.env.ELEVENLABS_API_KEY,
            voice_id: "21m00Tcm4TlvDq8ikWAM",
          },
        },
        asr: {
          language: "en-US",
        },
      },
    };

    console.log("Test payload:", JSON.stringify(testPayload, null, 2));

    // Try different API endpoints
    const endpoints = [
      `https://api.agora.io/api/conversational-ai-agent/v2/projects/${appId}/join`,
      `https://api.agora.io/api/conversational-ai-agent/v1/projects/${appId}/join`,
      `https://api.agora.io/api/conversational-ai-agent/projects/${appId}/join`,
    ];

    let response;
    let workingEndpoint = null;

    for (const endpoint of endpoints) {
      console.log(`Trying endpoint: ${endpoint}`);

      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
        body: JSON.stringify(testPayload),
      });

      console.log(`Endpoint ${endpoint} returned status: ${response.status}`);

      if (response.status !== 400) {
        workingEndpoint = endpoint;
        break;
      }
    }

    if (!workingEndpoint) {
      console.log(
        "All endpoints returned 400, using the first one for detailed error"
      );
      response = await fetch(endpoints[0], {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
        body: JSON.stringify(testPayload),
      });
    }

    const responseText = await response.text();
    console.log("Response status:", response.status);
    console.log("Response text:", responseText);

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      response: responseText,
      payload: testPayload,
      workingEndpoint,
      triedEndpoints: endpoints,
    });
  } catch (error) {
    console.error("Test error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
