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

    // Test with minimal payload
    const minimalPayload = {
      name: "test_agent_minimal",
      properties: {
        channel: "test_channel_minimal",
        token: "test_token",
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
          greeting_message: "Hello!",
          failure_message: "Sorry, I can't help with that.",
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

    console.log(
      "Testing minimal payload:",
      JSON.stringify(minimalPayload, null, 2)
    );

    // Try different endpoints and authentication methods
    const tests = [
      {
        name: "v1 endpoint with Basic auth",
        url: `https://api.agora.io/api/conversational-ai-agent/v1/projects/${appId}/join`,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
      },
      {
        name: "v1 endpoint with Bearer auth",
        url: `https://api.agora.io/api/conversational-ai-agent/v1/projects/${appId}/join`,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
      },
      {
        name: "v2 endpoint with Basic auth",
        url: `https://api.agora.io/api/conversational-ai-agent/v2/projects/${appId}/join`,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
      },
    ];

    const results = [];

    for (const test of tests) {
      try {
        console.log(`Testing: ${test.name}`);
        const response = await fetch(test.url, {
          method: "POST",
          headers: test.headers,
          body: JSON.stringify(minimalPayload),
        });

        const responseText = await response.text();
        console.log(
          `${test.name} - Status: ${response.status}, Response: ${responseText}`
        );

        results.push({
          test: test.name,
          status: response.status,
          statusText: response.statusText,
          response: responseText,
        });
      } catch (error) {
        console.error(`${test.name} - Error:`, error);
        results.push({
          test: test.name,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return NextResponse.json({
      results,
      payload: minimalPayload,
    });
  } catch (error) {
    console.error("Test error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
