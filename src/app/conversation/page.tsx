"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Phone, PhoneOff, Mic, MicOff } from "lucide-react";
import Image from "next/image";
import { useAgoraCall } from "@/hooks/useAgoraCall";

interface ConversationData {
  channelName: string;
  uid: number;
  token: string;
  agentId?: string; // Agent ID from the join response
  personality: {
    id: string;
    name: string;
    description: string;
  };
  isAvatarMode: boolean;
}

function ConversationPageContent() {
  const searchParams = useSearchParams();
  const [conversationData, setConversationData] =
    useState<ConversationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isAgentJoining, setIsAgentJoining] = useState(false);
  const [isAgentReady, setIsAgentReady] = useState(false);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const hasAttemptedJoin = useRef(false);
  const hasTriggeredAgentJoin = useRef(false);

  const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || "";

  // Agora call hook - only initialize when we have all required conversation data
  const agoraCallResult = useAgoraCall({
    appId: conversationData && appId ? appId : "",
    channelName: conversationData?.channelName || "",
    uid: conversationData?.uid || 0,
    token: conversationData?.token || "",
    isAvatarMode: conversationData?.isAvatarMode || false,
  });

  const {
    isConnected,
    isMuted,
    isVideoEnabled,
    remoteUsers,
    localAudioTrack,
    joinChannel,
    leaveChannel,
    toggleMute,
    toggleVideo,
    error: agoraError,
    isJoining,
    isClientInitialized,
  } = agoraCallResult;

  useEffect(() => {
    const channelName = searchParams.get("channel");
    const uid = searchParams.get("uid");
    const token = searchParams.get("token");
    const personality = searchParams.get("personality");
    const isAvatarMode = searchParams.get("avatarMode") === "true";

    if (!channelName || !uid || !token || !personality) {
      setError("Missing conversation parameters");
      setIsLoading(false);
      return;
    }

    // Parse personality data
    let personalityData = {
      id: personality,
      name: "AI Assistant",
      description: "Helpful and knowledgeable AI companion",
    };

    // Handle custom personalities
    if (personality.startsWith("custom_")) {
      try {
        const customPersonalities = JSON.parse(
          sessionStorage.getItem("custom_personalities") || "[]"
        );
        const customPersonality = customPersonalities.find(
          (p: any) => p.id === personality
        );
        if (customPersonality) {
          personalityData = {
            id: personality,
            name: customPersonality.name,
            description: customPersonality.description,
          };
        }
      } catch (error) {
        console.error("Error getting custom personality data:", error);
      }
    } else {
      // Handle built-in personalities
      personalityData = {
        id: personality,
        name:
          personality === "santa"
            ? "Santa"
            : personality === "lawyer"
            ? "Lawyer"
            : personality === "doctor"
            ? "Dr. Judy"
            : personality === "quizmaster"
            ? "Quizmaster"
            : personality === "wellnessCoach"
            ? "Wellness Coach"
            : "AI Assistant",
        description:
          personality === "santa"
            ? "Jolly and festive holiday companion"
            : personality === "lawyer"
            ? "Professional legal advisor and consultant"
            : personality === "doctor"
            ? "Caring medical professional and health advisor"
            : personality === "quizmaster"
            ? "Lively quizmaster hosting a 20-question general knowledge quiz"
            : personality === "wellnessCoach"
            ? "Positive and encouraging wellness coach"
            : "Helpful and knowledgeable AI companion",
      };
    }

    setConversationData({
      channelName,
      uid: parseInt(uid, 10), // Convert to integer
      token,
      personality: personalityData,
      isAvatarMode,
    });
  }, [searchParams]);

  // Create a stable joinCall function
  const joinCall = useCallback(async () => {
    try {
      // Prevent multiple join attempts
      if (hasAttemptedJoin.current || isJoining || isConnected) {
        console.log("Already attempted to join or already connected, skipping");
        setIsLoading(false);
        return;
      }

      // Only proceed if we have all required data and client is initialized
      if (
        !conversationData ||
        !appId ||
        !conversationData.channelName ||
        !conversationData.uid ||
        !conversationData.token ||
        !isClientInitialized
      ) {
        console.log("Waiting for all required data:", {
          hasConversationData: !!conversationData,
          appId: !!appId,
          channelName: !!conversationData?.channelName,
          uid: !!conversationData?.uid,
          token: !!conversationData?.token,
          isClientInitialized,
        });
        setIsLoading(false);
        return;
      }

      // Add a small delay to ensure client is fully ready
      await new Promise((resolve) => setTimeout(resolve, 100));

      hasAttemptedJoin.current = true;
      await joinChannel();

      setIsLoading(false);
    } catch (err) {
      console.error("Error joining call:", err);
      setError("Failed to join call");
      setIsLoading(false);
    }
  }, [
    conversationData,
    appId,
    joinChannel,
    isJoining,
    isConnected,
    isClientInitialized,
  ]);

  // Effect to trigger join call when data is ready
  useEffect(() => {
    if (conversationData && !hasAttemptedJoin.current) {
      joinCall();
    }
  }, [conversationData, isClientInitialized]);

  // Separate effect to trigger agent join after user successfully joins
  useEffect(() => {
    if (isConnected && conversationData && !hasTriggeredAgentJoin.current) {
      const triggerAgentJoin = async () => {
        try {
          // Add a delay to ensure user's audio track is fully published and ready
          console.log("User connected, waiting for audio track to be ready...");
          setIsAgentJoining(true);
          await new Promise((resolve) => setTimeout(resolve, 2000)); // 2 second delay
          
          // Additional check to ensure we have a local audio track
          if (!localAudioTrack) {
            console.log("No local audio track available, waiting...");
            await new Promise((resolve) => setTimeout(resolve, 1000)); // Additional 1 second
          }
          
          hasTriggeredAgentJoin.current = true;
          console.log("Triggering conversational AI agent join...");
          
          // Get custom personality data if it's a custom personality
          let customPersonalityData = null;
          if (conversationData.personality.id.startsWith("custom_")) {
            try {
              const customPersonalities = JSON.parse(
                sessionStorage.getItem("custom_personalities") || "[]"
              );
              customPersonalityData = customPersonalities.find(
                (p: any) => p.id === conversationData.personality.id
              );
            } catch (error) {
              console.error("Error getting custom personality data:", error);
            }
          }

          const agentResponse = await fetch("/api/join-conversation", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              personality: conversationData.personality.id,
              isAvatarMode: conversationData.isAvatarMode,
              existingChannel: conversationData.channelName,
              existingUid: conversationData.uid,
              existingUserToken: conversationData.token,
              existingAgentToken: JSON.parse(
                sessionStorage.getItem("conversation_tokens") || "{}"
              ).agentToken,
              existingAvatarToken: JSON.parse(
                sessionStorage.getItem("conversation_tokens") || "{}"
              ).avatarToken,
              customPersonalityData,
            }),
          });

          if (agentResponse.ok) {
            const agentData = await agentResponse.json();
            console.log("Conversational AI agent join response:", agentData);

            // Store the agent ID for later use when leaving
            if (agentData.agoraData?.agent_id) {
              setConversationData((prev) =>
                prev
                  ? {
                      ...prev,
                      agentId: agentData.agoraData.agent_id,
                    }
                  : null
              );
            }
            
            // Mark agent as ready
            setIsAgentReady(true);
            console.log("AI agent is ready and listening!");
          } else {
            console.error(
              "Failed to trigger AI agent join:",
              await agentResponse.text()
            );
          }
        } catch (agentError) {
          console.error("Error triggering AI agent join:", agentError);
        } finally {
          setIsAgentJoining(false);
        }
      };

      triggerAgentJoin();
    }
  }, [isConnected, conversationData, localAudioTrack]);

  // Handle remote video display
  useEffect(() => {
    if (remoteUsers.length > 0 && remoteVideoRef.current) {
      const remoteUser = remoteUsers[0];
      if (remoteUser.videoTrack) {
        remoteUser.videoTrack.play(remoteVideoRef.current);
      }
    }
  }, [remoteUsers]);

  // Voice activity detection
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    let audioContext: AudioContext | null = null;
    let stream: MediaStream | null = null;

    if (!isMuted && isConnected) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((mediaStream) => {
          stream = mediaStream;
          audioContext = new AudioContext();
          const source = audioContext.createMediaStreamSource(stream);
          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);

          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);

          const checkAudioLevel = () => {
            analyser.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((a, b) => a + b) / bufferLength;
            const normalizedLevel = Math.min((average / 128) * 100, 100);
            setAudioLevel(normalizedLevel);
          };

          interval = setInterval(checkAudioLevel, 100); // Reduced frequency
        })
        .catch((err) => {
          console.log("Voice activity detection not available:", err);
        });
    } else {
      setAudioLevel(0);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (audioContext) audioContext.close();
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, [isMuted, isConnected]);

  const handleLeaveCall = async () => {
    setIsLeaving(true);
    try {
      // Leave the Agora channel
      await leaveChannel();

      // Stop the conversational AI agent if we have an agent ID
      if (conversationData?.agentId) {
        console.log(
          "Stopping conversational AI agent:",
          conversationData.agentId
        );
        const leaveResponse = await fetch("/api/leave-agent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            agentId: conversationData.agentId,
          }),
        });

        if (leaveResponse.ok) {
          console.log("Agent stopped successfully");
        } else {
          console.error("Failed to stop agent:", await leaveResponse.text());
        }
      }

      window.location.href = "/";
    } catch (error) {
      console.error("Error leaving call:", error);
      window.location.href = "/";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400 mx-auto" />
          <h2 className="text-xl font-semibold text-white">
            Joining conversation...
          </h2>
          <p className="text-gray-400">
            Connecting to {conversationData?.personality.name}
          </p>
        </div>
      </div>
    );
  }

  if (isLeaving) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400 mx-auto" />
          <h2 className="text-xl font-semibold text-white">
            Leaving conversation...
          </h2>
          <p className="text-gray-400">
            Disconnecting from {conversationData?.personality.name}
          </p>
        </div>
      </div>
    );
  }

  if (error || agoraError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-4">
        <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm max-w-md">
          <CardContent className="p-6 text-center space-y-4">
            <h2 className="text-xl font-semibold text-white">Error</h2>
            <p className="text-gray-400">{error || agoraError}</p>
            <Button
              onClick={() => (window.location.href = "/")}
              className="w-full"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <Image
            src="https://cdn.prod.website-files.com/660affa848e8af81bdd03909/66ab7f671fb90c022fb7f1dc_Agora%20Logo%20Crisp-p-500.png"
            alt="Agora Logo"
            width={80}
            height={30}
            className="h-6 w-auto"
          />
          <div className="text-white">
            <div className="font-medium">
              {conversationData?.personality.name}
            </div>
            <div className="text-sm text-gray-400">
              {isConnected 
                ? isAgentJoining 
                  ? "AI Agent joining..." 
                  : isAgentReady 
                    ? "AI Agent ready" 
                    : "Connected, waiting for AI..."
                : "Connecting..."}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Voice Activity Indicator */}
          {!isMuted && isConnected && (
            <div className="flex items-center gap-2">
              <div className="flex items-end gap-0.5 h-4">
                <div
                  className="w-1 rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(audioLevel * 0.3, 2)}px`,
                    backgroundColor:
                      audioLevel > 0
                        ? `hsl(${Math.max(
                            180 - audioLevel * 1.8,
                            0
                          )}, 70%, 60%)`
                        : "rgb(34 211 238)", // cyan-400
                  }}
                />
                <div
                  className="w-1 rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(audioLevel * 0.4, 2)}px`,
                    backgroundColor:
                      audioLevel > 0
                        ? `hsl(${Math.max(
                            180 - audioLevel * 1.8,
                            0
                          )}, 70%, 60%)`
                        : "rgb(34 211 238)", // cyan-400
                  }}
                />
                <div
                  className="w-1 rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(audioLevel * 0.5, 2)}px`,
                    backgroundColor:
                      audioLevel > 0
                        ? `hsl(${Math.max(
                            180 - audioLevel * 1.8,
                            0
                          )}, 70%, 60%)`
                        : "rgb(34 211 238)", // cyan-400
                  }}
                />
                <div
                  className="w-1 rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(audioLevel * 0.4, 2)}px`,
                    backgroundColor:
                      audioLevel > 0
                        ? `hsl(${Math.max(
                            180 - audioLevel * 1.8,
                            0
                          )}, 70%, 60%)`
                        : "rgb(34 211 238)", // cyan-400
                  }}
                />
                <div
                  className="w-1 rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(audioLevel * 0.3, 2)}px`,
                    backgroundColor:
                      audioLevel > 0
                        ? `hsl(${Math.max(
                            180 - audioLevel * 1.8,
                            0
                          )}, 70%, 60%)`
                        : "rgb(34 211 238)", // cyan-400
                  }}
                />
              </div>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={toggleMute}
            className={`${
              isMuted
                ? "bg-red-500/20 border-red-500 text-red-400"
                : "bg-gray-700/50 border-gray-600"
            }`}
          >
            {isMuted ? (
              <MicOff className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLeaveCall}
            className="bg-red-500/20 border-red-500 text-red-400 hover:bg-red-500/30"
          >
            <PhoneOff className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {conversationData?.isAvatarMode ? (
          // Avatar Mode - Video Interface
          <div className="text-center space-y-6">
            {remoteUsers.length > 0 ? (
              // Show remote video if available
              <div className="w-80 h-80 bg-gray-800/50 rounded-lg border-2 border-cyan-400/30 overflow-hidden">
                <div ref={remoteVideoRef} className="w-full h-full" />
              </div>
            ) : (
              // Show placeholder
              <div className="w-64 h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-white">
                      {conversationData.personality.name.charAt(0)}
                    </span>
                  </div>
                  <div className="text-white font-medium">
                    {conversationData.personality.name}
                  </div>
                  <div className="text-sm text-gray-400">
                    {conversationData.personality.description}
                  </div>
                </div>
              </div>
            )}
            <div className="text-gray-400">
              {isConnected
                ? isAgentJoining
                  ? (
                    <div className="flex items-center gap-2 justify-center">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      AI Agent joining...
                    </div>
                  )
                  : isAgentReady
                    ? "AI Agent ready and listening"
                    : remoteUsers.length > 0
                    ? "Connected to AI Avatar"
                    : "Waiting for AI Avatar to join..."
                : "Connecting..."}
            </div>
          </div>
        ) : (
          // Voice Only Mode
          <div className="text-center space-y-6">
            <div className="w-32 h-32 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full flex items-center justify-center mx-auto">
              <Phone className="w-12 h-12 text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">
                Voice Conversation
              </h2>
              <p className="text-gray-400">
                Speak with {conversationData?.personality.name}
              </p>
            </div>
            <div className="text-gray-400">
              {isConnected
                ? isAgentJoining
                  ? (
                    <div className="flex items-center gap-2 justify-center">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      AI Agent joining...
                    </div>
                  )
                  : isAgentReady
                    ? "AI Agent ready and listening"
                    : "Connected, waiting for AI..."
                : "Connecting..."}
            </div>
            {/* Debug info for audio track */}
            {isConnected && !conversationData?.isAvatarMode && (
              <div className="text-xs text-gray-500 mt-2">
                Audio Track:{" "}
                {localAudioTrack ? "✅ Active" : "❌ Not Available"}
                {localAudioTrack && (
                  <span className="ml-2">
                    | Muted: {isMuted ? "Yes" : "No"}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 text-center text-gray-500 text-sm">
        Powered by Agora Real-Time Communication
      </div>
    </div>
  );
}

export default function ConversationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-4">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-400 mx-auto" />
            <h2 className="text-xl font-semibold text-white">
              Loading conversation...
            </h2>
          </div>
        </div>
      }
    >
      <ConversationPageContent />
    </Suspense>
  );
}

// Force dynamic rendering to prevent static generation issues
export const dynamic = "force-dynamic";
