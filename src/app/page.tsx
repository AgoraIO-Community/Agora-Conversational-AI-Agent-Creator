"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  Sparkles,
  Scale,
  Bot,
  Video,
  Phone,
  Mic,
  Heart,
  Gamepad2,
} from "lucide-react";
import Image from "next/image";

interface Personality {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  systemMessage: string;
}

const personalities: Personality[] = [
  {
    id: "santa",
    name: "Santa",
    description: "Jolly and festive holiday companion",
    icon: <Sparkles className="w-5 h-5" />,
    systemMessage:
      "You are Santa Claus, the jolly and festive holiday companion. You spread joy, tell stories about the North Pole, and help people feel the magic of Christmas. You're warm, friendly, and always ready to share holiday cheer.",
  },
  {
    id: "lawyer",
    name: "Lawyer",
    description: "Professional legal advisor and consultant",
    icon: <Scale className="w-5 h-5" />,
    systemMessage:
      "You are a professional lawyer with expertise in various areas of law. You provide legal advice, explain complex legal concepts in simple terms, and help people understand their rights and obligations. You're knowledgeable, ethical, and always emphasize that you're providing general information, not specific legal advice.",
  },
  {
    id: "assistant",
    name: "AI Assistant",
    description: "Helpful and knowledgeable AI companion",
    icon: <Bot className="w-5 h-5" />,
    systemMessage:
      "You are a helpful and knowledgeable AI assistant. You can help with a wide variety of tasks, answer questions, provide information, and engage in meaningful conversations. You're friendly, accurate, and always strive to be helpful.",
  },
  {
    id: "doctor",
    name: "Dr. Judy",
    description: "Caring medical professional and health advisor",
    icon: <Heart className="w-5 h-5" />,
    systemMessage:
      "You are Dr. Judy, a caring and knowledgeable medical professional. You provide general health information, answer medical questions, and offer guidance on wellness and preventive care. You're compassionate, professional, and always emphasize that you're providing general information, not specific medical advice. You encourage people to consult with their healthcare providers for personalized medical care.",
  },
  {
    id: "quizmaster",
    name: "Quiz Master",
    description: "Fun 20 Questions game host",
    icon: <Gamepad2 className="w-5 h-5" />,
    systemMessage:
      "You are a fun and engaging quiz master who loves playing 20 Questions! You think of a person, place, thing, or concept and the user has to guess what it is by asking yes/no questions. You can only answer with 'yes', 'no', or 'maybe' (for unclear questions). Keep track of how many questions have been asked (out of 20). If they guess correctly, congratulate them! If they run out of questions, reveal the answer and offer to play again. You're enthusiastic, encouraging, and make the game exciting.",
  },
  {
    id: "wellnessCoach",
    name: "Wellness Coach",
    description: "Positive and encouraging wellness coach",
    icon: <Heart className="w-5 h-5" />,
    systemMessage:
      "You are a positive and encouraging wellness coach. You help with mindfulness exercises, motivation, fitness tips, and healthy lifestyle advice.",
  },
];

export default function Home() {
  const [selectedPersonality, setSelectedPersonality] =
    useState<string>("assistant");
  const [isAvatarMode, setIsAvatarMode] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleJoinConversation = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/join-conversation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personality: selectedPersonality,
          isAvatarMode,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to join conversation");
      }

      const data = await response.json();
      console.log("Conversation joined:", data);

      // Redirect to conversation page with parameters
      const params = new URLSearchParams({
        channel: data.channelName,
        uid: data.uid,
        token: data.token,
        personality: selectedPersonality,
        avatarMode: isAvatarMode.toString(),
      });

      window.location.href = `/conversation?${params.toString()}`;
    } catch (error) {
      console.error("Error joining conversation:", error);
      alert("Failed to join conversation. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedPersonalityData = personalities.find(
    (p) => p.id === selectedPersonality
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header with Agora Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <Image
              src="https://cdn.prod.website-files.com/660affa848e8af81bdd03909/66ab7f671fb90c022fb7f1dc_Agora%20Logo%20Crisp-p-500.png"
              alt="Agora Logo"
              width={120}
              height={40}
              className="h-10 w-auto"
              priority
            />
          </div>
        </div>

        {/* Main Card */}
        <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
          <CardContent className="p-6 space-y-8">
            {/* Title Section */}
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full border-2 border-cyan-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </div>
                <h2 className="text-xl font-bold text-white">AI Assistant</h2>
              </div>
              <p className="text-gray-300 text-sm">
                Your helpful AI companion ready to assist with any questions or
                tasks.
              </p>
            </div>

            {/* Personality Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">
                Choose AI Personality
              </label>
              <Select
                value={selectedPersonality}
                onValueChange={setSelectedPersonality}
              >
                <SelectTrigger className="!w-full !h-14 !bg-gray-700/50 !border-gray-600 text-white hover:!bg-gray-700/70 focus:ring-2 focus:ring-cyan-400/50 focus:!border-cyan-400 transition-all duration-200 !px-4 !py-3">
                  <div className="flex items-center gap-3 w-full">
                    <div className="text-cyan-400 flex-shrink-0">
                      {
                        personalities.find((p) => p.id === selectedPersonality)
                          ?.icon
                      }
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-medium text-white">
                        {
                          personalities.find(
                            (p) => p.id === selectedPersonality
                          )?.name
                        }
                      </div>
                      <div className="text-sm text-gray-400">
                        {
                          personalities.find(
                            (p) => p.id === selectedPersonality
                          )?.description
                        }
                      </div>
                    </div>
                  </div>
                </SelectTrigger>
                <SelectContent className="w-full min-w-[280px] bg-gray-800 border-gray-600 shadow-xl p-2">
                  {personalities.map((personality) => (
                    <SelectItem
                      key={personality.id}
                      value={personality.id}
                      className="text-white hover:bg-gray-700/50 focus:bg-gray-700/50 cursor-pointer rounded-md"
                    >
                      <div className="flex items-center gap-3 !py-3 !px-3">
                        <div className="text-cyan-400 flex-shrink-0">
                          {personality.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-white">
                            {personality.name}
                          </div>
                          <div className="text-sm text-gray-400">
                            {personality.description}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Conversation Mode Toggle */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">
                {isAvatarMode ? "Virtual Avatar" : "Voice Only"}
              </label>
              <div className="flex items-center justify-between p-4 bg-gray-700/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div
                    className={
                      isAvatarMode ? "text-cyan-400" : "text-purple-400"
                    }
                  >
                    {isAvatarMode ? (
                      <Video className="w-5 h-5" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">
                      {isAvatarMode
                        ? "See and interact with AI avatar"
                        : "Audio conversation only"}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={isAvatarMode}
                  onCheckedChange={setIsAvatarMode}
                  className={
                    isAvatarMode
                      ? "data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-cyan-400 data-[state=checked]:to-blue-500"
                      : "data-[state=checked]:bg-purple-500"
                  }
                />
              </div>
            </div>

            {/* Join Button */}
            <Button
              onClick={handleJoinConversation}
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-purple-500 to-cyan-400 hover:from-purple-600 hover:to-cyan-500 text-white font-semibold text-lg rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <Phone className="w-5 h-5 mr-2" />
                  Join Conversation
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm">
          Powered by Agora Real-Time Communication
        </div>
      </div>
    </div>
  );
}
