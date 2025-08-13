import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { agentId } = await request.json();

    if (!agentId) {
      return NextResponse.json(
        { error: "Agent ID is required" },
        { status: 400 }
      );
    }

    const appId = process.env.AGORA_APP_ID;
    const customerId = process.env.AGORA_CUSTOMER_ID;
    const customerSecret = process.env.AGORA_CUSTOMER_SECRET;

    if (!appId || !customerId || !customerSecret) {
      return NextResponse.json(
        { error: "Missing Agora credentials" },
        { status: 500 }
      );
    }

    console.log(`Stopping agent ${agentId} for project ${appId}`);

    const response = await fetch(
      `https://api.agora.io/api/conversational-ai-agent/v2/projects/${appId}/agents/${agentId}/leave`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(
            `${customerId}:${customerSecret}`
          ).toString("base64")}`,
        },
      }
    );

    console.log("Leave agent response status:", response.status);

    if (response.ok) {
      console.log(`Agent ${agentId} stopped successfully`);
      return NextResponse.json({ success: true });
    } else {
      const errorText = await response.text();
      console.error("Failed to stop agent:", errorText);
      return NextResponse.json(
        { error: "Failed to stop agent", details: errorText },
        { status: response.status }
      );
    }
  } catch (error) {
    console.error("Error stopping agent:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
