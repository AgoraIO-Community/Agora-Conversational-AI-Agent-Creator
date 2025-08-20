import { useEffect, useState, useRef } from "react";

// Check if we're on the client side
const isClient = typeof window !== "undefined";

// Create a safe dynamic import function
const loadAgoraSDK = async () => {
  if (typeof window === "undefined") {
    throw new Error("Agora SDK can only be loaded on the client side");
  }
  return (await import("agora-rtc-sdk-ng")).default;
};

// Types for Agora (these don't require the actual SDK)
interface IAgoraRTCClient {
  join: (
    appId: string,
    channel: string,
    token: string,
    uid: number
  ) => Promise<string | number>;
  leave: () => Promise<void>;
  publish: (track: any) => Promise<void>;
  unpublish: (track: any) => Promise<void>;
  on: (event: string, callback: Function) => void;
  off: (event: string, callback: Function) => void;
  removeAllListeners: () => void;
  subscribe: (user: any, mediaType: string) => Promise<void>;
}

interface IAgoraRTCRemoteUser {
  uid: number;
  videoTrack?: any;
  audioTrack?: any;
}

interface ILocalVideoTrack {
  play: (element: HTMLElement) => void;
  close: () => void;
  setEnabled: (enabled: boolean) => void;
}

interface ILocalAudioTrack {
  play: (element: HTMLElement) => void;
  close: () => void;
  setEnabled: (enabled: boolean) => void;
  enabled: boolean;
}

interface AgoraRTC {
  createClient: (config: any) => IAgoraRTCClient;
  createMicrophoneAudioTrack: () => Promise<ILocalAudioTrack>;
  createCameraVideoTrack: () => Promise<ILocalVideoTrack>;
}

interface UseAgoraCallProps {
  appId: string;
  channelName: string;
  uid: number;
  token: string;
  isAvatarMode: boolean;
}

interface UseAgoraCallReturn {
  isConnected: boolean;
  isMuted: boolean;
  isVideoEnabled: boolean;
  localAudioTrack: ILocalAudioTrack | null;
  localVideoTrack: ILocalVideoTrack | null;
  remoteUsers: IAgoraRTCRemoteUser[];
  joinChannel: () => Promise<void>;
  leaveChannel: () => Promise<void>;
  toggleMute: () => void;
  toggleVideo: () => void;
  error: string | null;
  isJoining: boolean;
  isClientInitialized: boolean;
}

export function useAgoraCall({
  appId,
  channelName,
  uid,
  token,
  isAvatarMode,
}: UseAgoraCallProps): UseAgoraCallReturn {
  // Return early if not on client side
  if (!isClient) {
    return {
      isConnected: false,
      isMuted: false,
      isVideoEnabled: false,
      localAudioTrack: null,
      localVideoTrack: null,
      remoteUsers: [],
      joinChannel: async () => {},
      leaveChannel: async () => {},
      toggleMute: () => {},
      toggleVideo: () => {},
      error: "Agora SDK not available on server side",
      isJoining: false,
      isClientInitialized: false,
    };
  }

  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(isAvatarMode);
  const [remoteUsers, setRemoteUsers] = useState<IAgoraRTCRemoteUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [isClientInitialized, setIsClientInitialized] = useState(false);

  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localAudioTrackRef = useRef<ILocalAudioTrack | null>(null);
  const localVideoTrackRef = useRef<ILocalVideoTrack | null>(null);

  useEffect(() => {
    // Dynamically import Agora SDK
    const initializeAgora = async () => {
      try {
        const AgoraRTC = await loadAgoraSDK();

        // Initialize Agora client
        clientRef.current = AgoraRTC.createClient({
          mode: "rtc",
          codec: "vp8",
        });

        const client = clientRef.current;

        // Set up event listeners
        client.on(
          "user-published",
          async (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
            console.log(`User ${user.uid} published ${mediaType}`);
            if (client) {
              await client.subscribe(user, mediaType);
            }

            setRemoteUsers((prev) => {
              const existing = prev.find((u) => u.uid === user.uid);
              if (existing) {
                // Update existing user with new tracks
                const updatedUser = { ...existing };
                if (mediaType === "audio")
                  updatedUser.audioTrack = user.audioTrack;
                if (mediaType === "video")
                  updatedUser.videoTrack = user.videoTrack;
                return prev.map((u) => (u.uid === user.uid ? updatedUser : u));
              } else {
                // Add new user
                const newUser = { uid: user.uid };
                if (mediaType === "audio") newUser.audioTrack = user.audioTrack;
                if (mediaType === "video") newUser.videoTrack = user.videoTrack;
                return [...prev, newUser];
              }
            });

            // Play audio track if available
            if (mediaType === "audio" && user.audioTrack) {
              console.log(`Playing audio from user ${user.uid}`);
              user.audioTrack.play();
            }
          }
        );

        client.on(
          "user-unpublished",
          (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
            console.log(`User ${user.uid} unpublished ${mediaType}`);
            setRemoteUsers((prev) => {
              const existing = prev.find((u) => u.uid === user.uid);
              if (existing) {
                const updatedUser = { ...existing };
                if (mediaType === "audio") updatedUser.audioTrack = undefined;
                if (mediaType === "video") updatedUser.videoTrack = undefined;
                return prev.map((u) => (u.uid === user.uid ? updatedUser : u));
              }
              return prev;
            });
          }
        );

        client.on("user-left", (user: IAgoraRTCRemoteUser) => {
          console.log(`User ${user.uid} left the channel`);
          setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
        });

        client.on("user-joined", (user: IAgoraRTCRemoteUser) => {
          console.log(`User ${user.uid} joined the channel`);
        });

        client.on("exception", (event: any) => {
          console.log("Agora client exception:", event);
        });

        client.on("error", (error: any) => {
          console.error("Agora client error:", error);
        });

        client.on("connection-state-change", (curState: string, prevState: string) => {
          console.log(
            `Connection state changed from ${prevState} to ${curState}`
          );

          // Handle connection state changes
          if (curState === "DISCONNECTED" && prevState === "CONNECTED") {
            console.log("Connection lost - this might indicate a reconnection");
          } else if (curState === "CONNECTED" && prevState === "CONNECTING") {
            console.log("Successfully connected to Agora");
          } else if (curState === "RECONNECTING") {
            console.log("Attempting to reconnect to Agora...");
          }
        });

        // Mark client as initialized
        setIsClientInitialized(true);
        console.log("Agora client initialized successfully");
      } catch (error) {
        console.error("Failed to initialize Agora SDK:", error);
        setError("Failed to initialize Agora SDK");
      }
    };

    initializeAgora();

    return () => {
      if (clientRef.current) {
        clientRef.current.removeAllListeners();
      }
    };
  }, []);

  const joinChannel = async () => {
    try {
      // Prevent multiple join attempts
      if (isJoining || isConnected) {
        console.log("Already joining or connected, skipping join attempt");
        return;
      }

      // Wait for client to be initialized
      if (!isClientInitialized) {
        console.log("Client not yet initialized, waiting...");
        return;
      }

      setError(null);
      setIsJoining(true);

      const client = clientRef.current;
      if (!client) throw new Error("Client not initialized");

      // Validate parameters before joining
      if (!appId || appId.trim() === "") {
        throw new Error("Invalid App ID: App ID is required");
      }
      if (!channelName || channelName.trim() === "") {
        throw new Error("Invalid Channel Name: Channel name is required");
      }
      if (!token || token.trim() === "") {
        throw new Error("Invalid Token: Token is required");
      }
      if (!uid || uid === 0) {
        throw new Error("Invalid UID: UID is required");
      }

      console.log("Joining channel with:", { appId, channelName, token, uid });

      // Join the channel - pass uid as number
      await client.join(appId, channelName, token, uid);
      setIsConnected(true);
      setIsJoining(false);

      // Create and publish local tracks
      // For both avatar mode and voice-only mode, we need to publish audio
      // so the AI agent can hear the user's voice
      try {
        console.log("Creating microphone audio track...");
        const AgoraRTC = await loadAgoraSDK();
        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
        console.log("Audio track created, publishing to channel...");
        
        // Ensure audio track is enabled before publishing
        audioTrack.setEnabled(true);
        
        // Publish the audio track
        await client.publish(audioTrack);
        localAudioTrackRef.current = audioTrack;
        console.log("Local audio track published successfully");

        // Add a small delay to ensure the track is fully published
        await new Promise((resolve) => setTimeout(resolve, 500));
        
        // Verify the track is enabled and working
        if (audioTrack.enabled) {
          console.log("Audio track is enabled and ready");
        } else {
          console.warn("Audio track is not enabled, enabling it...");
          audioTrack.setEnabled(true);
        }

        if (isAvatarMode) {
          console.log(
            "Avatar mode - User audio published, AI agent will handle the conversation"
          );
        } else {
          console.log(
            "Voice-only mode - User audio published for conversation"
          );
        }
      } catch (audioError) {
        console.error("Error creating/publishing audio track:", audioError);
        // Don't fail the entire connection if audio fails, but log it
        setError("Warning: Audio track could not be published. The AI may not hear you.");
      }
    } catch (err) {
      console.error("Error joining channel:", err);
      setError(err instanceof Error ? err.message : "Failed to join channel");
      setIsJoining(false);
    }
  };

  const leaveChannel = async () => {
    try {
      const client = clientRef.current;
      if (!client) return;

      // Unpublish local tracks
      if (localAudioTrackRef.current) {
        client.unpublish(localAudioTrackRef.current);
        localAudioTrackRef.current.close();
        localAudioTrackRef.current = null;
      }

      if (localVideoTrackRef.current) {
        client.unpublish(localVideoTrackRef.current);
        localVideoTrackRef.current.close();
        localVideoTrackRef.current = null;
      }

      // Leave the channel
      await client.leave();
      setIsConnected(false);
      setRemoteUsers([]);
    } catch (err) {
      console.error("Error leaving channel:", err);
      setError(err instanceof Error ? err.message : "Failed to leave channel");
    }
  };

  const toggleMute = () => {
    if (localAudioTrackRef.current) {
      if (isMuted) {
        localAudioTrackRef.current.setEnabled(true);
      } else {
        localAudioTrackRef.current.setEnabled(false);
      }
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localVideoTrackRef.current) {
      if (isVideoEnabled) {
        localVideoTrackRef.current.setEnabled(false);
      } else {
        localVideoTrackRef.current.setEnabled(true);
      }
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      leaveChannel();
    };
  }, []);

  return {
    isConnected,
    isMuted,
    isVideoEnabled,
    localAudioTrack: localAudioTrackRef.current,
    localVideoTrack: localVideoTrackRef.current,
    remoteUsers,
    joinChannel,
    leaveChannel,
    toggleMute,
    toggleVideo,
    error,
    isJoining,
    isClientInitialized,
  };
}
