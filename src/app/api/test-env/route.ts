import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({
    AGORA_APP_ID: process.env.AGORA_APP_ID ? "SET" : "NOT SET",
    NEXT_PUBLIC_AGORA_APP_ID: process.env.NEXT_PUBLIC_AGORA_APP_ID
      ? "SET"
      : "NOT SET",
    AGORA_APP_ID_LENGTH: process.env.AGORA_APP_ID?.length || 0,
    NEXT_PUBLIC_AGORA_APP_ID_LENGTH:
      process.env.NEXT_PUBLIC_AGORA_APP_ID?.length || 0,
    AGORA_APP_ID_VALUE: process.env.AGORA_APP_ID || "EMPTY",
    NEXT_PUBLIC_AGORA_APP_ID_VALUE:
      process.env.NEXT_PUBLIC_AGORA_APP_ID || "EMPTY",
  });
}
