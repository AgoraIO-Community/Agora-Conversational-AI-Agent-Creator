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

    // Create the same payload as the main endpoint
    const payload = {
      name: "test_agent_curl",
      properties: {
        channel: "test_channel_curl",
        token: "test_token_curl",
        agent_rtc_uid: "123",
        remote_rtc_uids: ["456"],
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

    const authHeader = `Basic ${Buffer.from(
      `${customerId}:${customerSecret}`
    ).toString("base64")}`;
    const url = `https://api.agora.io/api/conversational-ai-agent/v1/projects/${appId}/join`;

    // Generate the exact curl command with proper escaping
    const curlCommand = `curl -X POST "${url}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: ${authHeader}" \\
  -d "${JSON.stringify(payload, null, 2).replace(/"/g, '\\"')}"`;

    console.log("Generated curl command:");
    console.log(curlCommand);

    // Make the actual request
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log("Response status:", response.status);
    console.log("Response text:", responseText);

    return NextResponse.json({
      curlCommand,
      status: response.status,
      statusText: response.statusText,
      response: responseText,
      authHeader: authHeader.substring(0, 20) + "...", // Don't log full auth header
      url,
    });
  } catch (error) {
    console.error("Test error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
