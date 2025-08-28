import { NextRequest, NextResponse } from "next/server";
import { RtcTokenBuilder, RtcRole } from "agora-token";

export async function POST(request: NextRequest) {
  try {
    const { personality, isAvatarMode, language = "en" } = await request.json();

    if (!personality) {
      return NextResponse.json(
        { error: "Personality is required" },
        { status: 400 }
      );
    }

    // Get environment variables
    const appId = process.env.AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    if (!appId || !appCertificate) {
      return NextResponse.json(
        { error: "Agora configuration missing" },
        { status: 500 }
      );
    }

    // Generate unique channel name
    const channelName = `conversation_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Hardcoded UIDs for consistency
    const userUid = 1000;
    const agentUid = 1001;
    const avatarUid = 1002;

    // Generate tokens for each UID
    const userToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      userUid,
      RtcRole.PUBLISHER,
      7200,
      7200
    );

    const agentToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      agentUid,
      RtcRole.PUBLISHER,
      7200,
      7200
    );

    const avatarToken = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      avatarUid,
      RtcRole.PUBLISHER,
      7200,
      7200
    );

    return NextResponse.json({
      success: true,
      channelName,
      uid: userUid,
      userToken,
      agentToken,
      avatarToken,
      personality: { id: personality },
      isAvatarMode,
      language,
    });
  } catch (error) {
    console.error("Error setting up conversation:", error);
    return NextResponse.json(
      { error: "Failed to setup conversation" },
      { status: 500 }
    );
  }
}
