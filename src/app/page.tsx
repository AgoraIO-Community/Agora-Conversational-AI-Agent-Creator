"use client";

import { useState, useEffect, useRef } from "react";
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
  Download,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { getPersonalitiesArray } from "@/lib/personalities";
import { CustomPersonalityModal } from "@/components/CustomPersonalityModal";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";

const basePersonalities = getPersonalitiesArray();

export default function Home() {
  const { t, language } = useLanguage();
  const [selectedPersonality, setSelectedPersonality] =
    useState<string>("assistant");
  const [isAvatarMode, setIsAvatarMode] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [customPersonalities, setCustomPersonalities] = useState<any[]>([]);
  const [allPersonalities, setAllPersonalities] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load custom personalities from localStorage on component mount
  useEffect(() => {
    try {
      const storedCustomPersonalities = JSON.parse(
        localStorage.getItem("custom_personalities") || "[]"
      );
      setCustomPersonalities(storedCustomPersonalities);

      // Create translated personalities
      const translatedPersonalities = basePersonalities.map((personality) => ({
        ...personality,
        name: t(personality.id) || personality.name,
        description:
          t(`${personality.id}.description`) || personality.description,
      }));

      setAllPersonalities([
        ...translatedPersonalities,
        ...storedCustomPersonalities,
      ]);
    } catch (error) {
      console.error("Error loading custom personalities:", error);
    }
  }, [t]);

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
          language: language,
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
        language: language,
      });

      window.location.href = `/conversation?${params.toString()}`;
    } catch (error) {
      console.error("Error joining conversation:", error);
      alert(t("failed.join.conversation"));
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

    // Store custom personality in localStorage
    try {
      const existingCustomPersonalities = JSON.parse(
        localStorage.getItem("custom_personalities") || "[]"
      );
      const updatedCustomPersonalities = [
        ...existingCustomPersonalities,
        customPersonality,
      ];
      localStorage.setItem(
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

    // Update localStorage
    try {
      const existingCustomPersonalities = JSON.parse(
        localStorage.getItem("custom_personalities") || "[]"
      );
      const updatedCustomPersonalities = existingCustomPersonalities.filter(
        (p: any) => p.id !== personalityId
      );
      localStorage.setItem(
        "custom_personalities",
        JSON.stringify(updatedCustomPersonalities)
      );
    } catch (error) {
      console.error("Error removing custom personality:", error);
    }
  };

  const handleExportCustomPersonality = (personality: any) => {
    try {
      // Create a clean export object without internal properties
      const exportData = {
        name: personality.name,
        description: personality.description,
        systemMessage: personality.systemMessage,
        greetingMessage: personality.greetingMessage,
        voiceId: personality.voiceId,
        avatarId: personality.avatarId,
        exportedAt: new Date().toISOString(),
        version: "1.0",
      };

      // Create and download the file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${personality.name
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase()}_character.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Show success message
      console.log(`Character "${personality.name}" exported successfully!`);
    } catch (error) {
      console.error("Error exporting character:", error);
      alert("Failed to export character. Please try again.");
    }
  };

  const handleImportCustomPersonality = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log("No file selected");
      return;
    }

    console.log("Importing file:", file.name);
    console.log("File size:", file.size);
    console.log("File type:", file.type);

    const reader = new FileReader();
    reader.onload = (e) => {
      console.log("FileReader onload triggered");
      try {
        const fileContent = e.target?.result as string;
        console.log("File content length:", fileContent.length);
        console.log("File content preview:", fileContent.substring(0, 200));

        const importData = JSON.parse(fileContent);
        console.log("Parsed import data:", importData);

        // Validate the imported data
        if (
          !importData.name ||
          !importData.systemMessage ||
          !importData.greetingMessage ||
          !importData.voiceId ||
          !importData.avatarId
        ) {
          console.log("Validation failed - missing fields:", {
            hasName: !!importData.name,
            hasSystemMessage: !!importData.systemMessage,
            hasGreetingMessage: !!importData.greetingMessage,
            hasVoiceId: !!importData.voiceId,
            hasAvatarId: !!importData.avatarId,
          });
          alert("Invalid character file. Missing required fields.");
          return;
        }

        // Create new character with unique ID
        const newCharacter = {
          id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: importData.name,
          description: importData.description || "Imported character",
          systemMessage: importData.systemMessage,
          greetingMessage: importData.greetingMessage,
          voiceId: importData.voiceId,
          avatarId: importData.avatarId,
          isCustom: true,
        };

        console.log("Created new character:", newCharacter);

        // Add to state and localStorage
        handleCustomPersonalityCreated(newCharacter);

        // Clear the file input
        event.target.value = "";

        // Character imported successfully - no alert needed
      } catch (error) {
        console.error("Error importing character:", error);
        alert("Failed to import character. Please check the file format.");
      }
    };

    reader.onerror = () => {
      console.error("Error reading file");
      alert("Failed to read the file. Please try again.");
    };

    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-4 relative">
      {/* Language Selector in top right */}
      <div className="absolute top-4 right-4">
        <LanguageSelector />
      </div>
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
                  {t("conversational.ai")}
                </h2>
              </div>
              <p className="text-gray-300 text-sm">
                {t("voice.first.description")}
              </p>
            </div>

            {/* Character Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">
                {t("choose.ai.character")}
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
                  {allPersonalities
                    .filter((p) => !p.isCustom)
                    .map((personality) => (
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
                        {t("custom.characters")}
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
                        <div className="flex items-center gap-3 !py-3 !px-3 w-full pr-24">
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
                      <div className="absolute right-10 top-1/3 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 text-blue-400 hover:text-blue-300 hover:bg-blue-400/10"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleExportCustomPersonality(personality);
                          }}
                          title={t("export.character")}
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-400/10"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDeleteCustomPersonality(personality.id);
                          }}
                          title={t("delete.character")}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}

                  {/* Separator before import option */}
                  <div className="px-3 py-2">
                    <div className="border-t border-gray-600 my-2"></div>
                  </div>

                  {/* Import Character Option */}
                  <div className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-gray-400 hover:text-gray-300 hover:bg-gray-700/50"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        // Close the select dropdown first
                        const selectTrigger = document.querySelector(
                          "[data-radix-select-trigger]"
                        ) as HTMLElement;
                        if (selectTrigger) {
                          selectTrigger.click();
                        }
                        // Then trigger file input after a small delay
                        setTimeout(() => {
                          fileInputRef.current?.click();
                        }, 100);
                      }}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {t("import.character")}
                    </Button>
                  </div>
                </SelectContent>
              </Select>

              {/* Hidden file input outside the Select component */}
              <input
                type="file"
                accept=".json"
                onChange={handleImportCustomPersonality}
                className="hidden"
                id="import-character-input"
                ref={fileInputRef}
              />

              {/* Custom Personality Modal */}
              <CustomPersonalityModal
                onPersonalityCreated={handleCustomPersonalityCreated}
              />
            </div>

            {/* Conversation Mode Toggle */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">
                {isAvatarMode ? t("virtual.avatar") : t("voice.only")}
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
                        ? t("see.interact.avatar")
                        : t("audio.conversation.only")}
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
                  {t("joining")}
                </>
              ) : (
                <>
                  <Phone className="w-5 h-5 mr-2" />
                  {t("join.conversation")}
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm">
          {t("powered.by")}
        </div>
      </div>
    </div>
  );
}
