"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  Video,
  Phone,
  Mic,
  Sparkles,
  Settings,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { getPersonalitiesArray } from "@/lib/personalities";
import { CustomPersonalityModal } from "@/components/CustomPersonalityModal";

const personalities = getPersonalitiesArray();

export default function Home() {
  const [selectedPersonality, setSelectedPersonality] =
    useState<string>("assistant");
  const [isAvatarMode, setIsAvatarMode] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [customPersonalities, setCustomPersonalities] = useState<any[]>([]);
  const [allPersonalities, setAllPersonalities] = useState([...personalities]);

  // Load custom personalities from sessionStorage on component mount
  useEffect(() => {
    try {
      const storedCustomPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      setCustomPersonalities(storedCustomPersonalities);
      setAllPersonalities([...personalities, ...storedCustomPersonalities]);
    } catch (error) {
      console.error("Error loading custom personalities:", error);
    }
  }, []);

  const handleJoinConversation = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/setup-conversation", {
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

      // Store all tokens in sessionStorage for the conversation page
      sessionStorage.setItem(
        "conversation_tokens",
        JSON.stringify({
          userToken: data.userToken,
          agentToken: data.agentToken,
          avatarToken: data.avatarToken,
        })
      );

      // Redirect to conversation page with parameters
      const params = new URLSearchParams({
        channel: data.channelName,
        uid: data.uid,
        token: data.userToken,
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

  const selectedPersonalityData = allPersonalities.find(
    (p) => p.id === selectedPersonality
  );

  const handleCustomPersonalityCreated = (customPersonality: any) => {
    setCustomPersonalities((prev) => [...prev, customPersonality]);
    setAllPersonalities((prev) => [...prev, customPersonality]);
    setSelectedPersonality(customPersonality.id);

    // Store custom personality in sessionStorage
    try {
      const existingCustomPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      const updatedCustomPersonalities = [
        ...existingCustomPersonalities,
        customPersonality,
      ];
      sessionStorage.setItem(
        "custom_personalities",
        JSON.stringify(updatedCustomPersonalities)
      );
    } catch (error) {
      console.error("Error storing custom personality:", error);
    }
  };

  const handleDeleteCustomPersonality = (personalityId: string) => {
    // Remove from state
    setCustomPersonalities((prev) =>
      prev.filter((p) => p.id !== personalityId)
    );
    setAllPersonalities((prev) => prev.filter((p) => p.id !== personalityId));

    // If the deleted personality was selected, switch to assistant
    if (selectedPersonality === personalityId) {
      setSelectedPersonality("assistant");
    }

    // Update sessionStorage
    try {
      const existingCustomPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      const updatedCustomPersonalities = existingCustomPersonalities.filter(
        (p: any) => p.id !== personalityId
      );
      sessionStorage.setItem(
        "custom_personalities",
        JSON.stringify(updatedCustomPersonalities)
      );
    } catch (error) {
      console.error("Error removing custom personality:", error);
    }
  };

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
                <h2 className="text-xl font-bold text-white">
                  Conversational AI
                </h2>
              </div>
              <p className="text-gray-300 text-sm">
                Voice-first AI conversations with multiple characters and
                virtual avatars.
              </p>
            </div>

            {/* Character Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">
                Choose AI Character
              </label>
              <Select
                value={selectedPersonality}
                onValueChange={setSelectedPersonality}
              >
                <SelectTrigger className="!w-full !h-14 !bg-gray-700/50 !border-gray-600 text-white hover:!bg-gray-700/70 focus:ring-2 focus:ring-cyan-400/50 focus:!border-cyan-400 transition-all duration-200 !px-4 !py-3 !pr-10">
                  <div className="flex items-center gap-3 w-full">
                    <div className="text-cyan-400 flex-shrink-0">
                      {(() => {
                        const personality = allPersonalities.find(
                          (p) => p.id === selectedPersonality
                        );
                        if (personality?.isCustom) {
                          return <Settings className="w-5 h-5" />;
                        }
                        return personality?.icon;
                      })()}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="font-medium text-white truncate">
                        {
                          allPersonalities.find(
                            (p) => p.id === selectedPersonality
                          )?.name
                        }
                      </div>
                      <div className="text-sm text-gray-400 truncate">
                        {
                          allPersonalities.find(
                            (p) => p.id === selectedPersonality
                          )?.description
                        }
                      </div>
                    </div>
                  </div>
                </SelectTrigger>
                <SelectContent className="w-full min-w-[400px] bg-gray-800 border-gray-600 shadow-xl p-2">
                  {/* Standard Personalities */}
                  {personalities.map((personality) => (
                    <SelectItem
                      key={personality.id}
                      value={personality.id}
                      className="text-white hover:bg-gray-700/50 focus:bg-gray-700/50 cursor-pointer rounded-md"
                    >
                      <div className="flex items-center gap-3 !py-3 !px-3 w-full">
                        <div className="text-cyan-400 flex-shrink-0">
                          {personality.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-white truncate">
                            {personality.name}
                          </div>
                          <div className="text-sm text-gray-400 truncate">
                            {personality.description}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}

                  {/* Separator */}
                  {customPersonalities.length > 0 && (
                    <div className="px-3 py-2">
                      <div className="border-t border-gray-600 my-2"></div>
                      <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                        Custom Characters
                      </div>
                    </div>
                  )}

                  {/* Custom Characters */}
                  {customPersonalities.map((personality) => (
                    <div key={personality.id} className="relative group">
                      <SelectItem
                        value={personality.id}
                        className="text-white hover:bg-gray-700/50 focus:bg-gray-700/50 cursor-pointer rounded-md"
                      >
                        <div className="flex items-center gap-3 !py-3 !px-3 w-full pr-20">
                          <div className="text-cyan-400 flex-shrink-0">
                            <Settings className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-white truncate">
                              {personality.name}
                            </div>
                            <div className="text-sm text-gray-400 truncate">
                              {personality.description}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                      <div className="absolute right-10 top-1/3 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-400/10"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDeleteCustomPersonality(personality.id);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </SelectContent>
              </Select>

              {/* Custom Personality Modal */}
              <CustomPersonalityModal
                onPersonalityCreated={handleCustomPersonalityCreated}
              />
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
