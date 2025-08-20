"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Settings,
  User,
  Mic,
  MessageSquare,
  Sparkles,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import { VoiceSelector } from "./VoiceSelector";

// Available voices from existing personalities (keeping for backward compatibility)
const availableVoices = [
  { id: "VR6AewLTigWG4xSOukaG", name: "Santa Voice" },
  { id: "ErXwobaYiN019PkySvjV", name: "Lawyer Voice" },
  { id: "21m00Tcm4TlvDq8ikWAM", name: "AI Assistant Voice" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Quiz Master Voice" },
  { id: "TX3LPaxmHKxFdv7VOQHJ", name: "Wellness Coach Voice" },
];

// Available avatars (extracted from the avatars directory)
const availableAvatars = [
  "Wayne_20240711",
  "Thaddeus_Chair_Sitting_public",
  "SilasHR_public",
  "Silas_CustomerSupport_public",
  "Shawn_Therapist_public",
  "Rika_Chair_Sitting_public",
  "Pedro_Chair_Sitting_public",
  "Katya_Chair_Sitting_public",
  "June_HR_public",
  "Judy_Teacher_Standing_public",
  "Judy_Teacher_Sitting2_public",
  "Judy_Teacher_Sitting_public",
  "Judy_Lawyer_Sitting2_public",
  "Judy_Doctor_Standing2_public",
  "Judy_Doctor_Sitting2_public",
  "Graham_Chair_Sitting_public",
  "Elenora_IT_Sitting_public",
  "Elenora_FitnessCoach2_public",
  "Elenora_FitnessCoach_public",
  "Dexter_Lawyer_Sitting_public",
  "Dexter_Doctor_Standing2_public",
  "Dexter_Doctor_Sitting2_public",
  "Bryan_IT_Sitting_public",
  "Bryan_FitnessCoach_public",
  "Anthony_Chair_Sitting_public",
  "Ann_Therapist_public",
  "Ann_Doctor_Standing2_public",
  "Ann_Doctor_Sitting_public",
  "Anastasia_Chair_Sitting_public",
  "Amina_Chair_Sitting_public",
  "Alessandra_Chair_Sitting_public",
];

interface CustomPersonalityModalProps {
  onPersonalityCreated: (personality: any) => void;
}

export function CustomPersonalityModal({
  onPersonalityCreated,
}: CustomPersonalityModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [personalityName, setPersonalityName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [selectedVoice, setSelectedVoice] = useState("");
  const [systemMessage, setSystemMessage] = useState("");
  const [greetingMessage, setGreetingMessage] = useState("");
  const [description, setDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleCreate = () => {
    if (
      !personalityName ||
      !selectedAvatar ||
      !selectedVoice ||
      !systemMessage ||
      !greetingMessage ||
      !description
    ) {
      alert("Please fill in all fields");
      return;
    }

    const customPersonality = {
      id: `custom_${Date.now()}`,
      name: personalityName,
      description: description,
      systemMessage:
        systemMessage +
        " You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
      greetingMessage,
      voiceId: selectedVoice,
      avatarId: selectedAvatar,
      isCustom: true,
    };

    onPersonalityCreated(customPersonality);
    setIsOpen(false);

    // Reset form
    setPersonalityName("");
    setSelectedAvatar("");
    setSelectedVoice("");
    setSystemMessage("");
    setGreetingMessage("");
    setDescription("");
  };

  const handleGeneratePersonality = async () => {
    console.log("🚀 Generate personality clicked!");
    console.log("Selected avatar:", selectedAvatar);
    console.log("Selected voice:", selectedVoice);

    setIsGenerating(true);
    try {
      console.log("Making API call to generate personality...");
      const response = await fetch("/api/generate-personality", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalityType: "creative and engaging",
        }),
      });

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error:", errorText);
        throw new Error(`Failed to generate personality: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Response:", data);

      if (data.success && data.personality) {
        setPersonalityName(data.personality.name);
        setSystemMessage(data.personality.systemMessage);
        setGreetingMessage(data.personality.greetingMessage);
        setDescription(data.personality.description);
        console.log("Personality generated successfully");
      } else {
        console.error("Invalid response structure:", data);
        throw new Error("Invalid response from AI");
      }
    } catch (error) {
      console.error("Error generating personality:", error);
      alert(
        `Failed to generate personality: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full h-14 bg-gray-700/50 border-gray-600 text-white hover:bg-gray-700/70 focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 transition-all duration-200 px-4 py-3"
        >
          <div className="flex items-center gap-3 w-full">
            <div className="text-cyan-400 flex-shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-white">
                Create Custom Character
              </div>
              <div className="text-sm text-gray-400">
                Choose your own avatar, voice, and character
              </div>
            </div>
          </div>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-800 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white">
            Create Custom Character
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Character Name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="personality-name" className="text-white">
                Character Name
              </Label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log("Button onClick triggered");
                  handleGeneratePersonality();
                }}
                className="px-3 py-2 h-8 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10 flex items-center gap-2"
                title="Generate random professional character with AI"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span className="text-xs font-medium">AI Generate</span>
              </Button>
            </div>
            <Input
              id="personality-name"
              value={personalityName}
              onChange={(e) => setPersonalityName(e.target.value)}
              placeholder="Enter a name for your character"
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            />
          </div>

          {/* Avatar Selection */}
          <div className="space-y-2">
            <Label className="text-white">Choose Avatar</Label>
            <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
              {availableAvatars.map((avatar) => (
                <div
                  key={avatar}
                  className={`cursor-pointer rounded-lg border-2 p-1 transition-all ${
                    selectedAvatar === avatar
                      ? "border-cyan-400 bg-cyan-400/20"
                      : "border-gray-600 hover:border-gray-500"
                  }`}
                  onClick={() => setSelectedAvatar(avatar)}
                >
                  <Image
                    src={`/avatars/${avatar}.webp`}
                    alt={avatar}
                    width={160}
                    height={160}
                    className="w-full h-auto rounded"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Voice Selection */}
          <VoiceSelector
            selectedVoice={selectedVoice}
            onVoiceSelect={setSelectedVoice}
          />

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-white">
              Description
            </Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of what this character does..."
              maxLength={80}
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
            />
            <div className="text-xs text-gray-400 text-right">
              {description.length}/80 characters
            </div>
          </div>

          {/* System Message */}
          <div className="space-y-2">
            <Label htmlFor="system-message" className="text-white">
              System Message (Character/Behavior)
            </Label>
            <Textarea
              id="system-message"
              value={systemMessage}
              onChange={(e) => setSystemMessage(e.target.value)}
              placeholder="Describe the character, behavior, and role of your AI character..."
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[100px]"
            />
          </div>

          {/* Greeting Message */}
          <div className="space-y-2">
            <Label htmlFor="greeting-message" className="text-white">
              Greeting Message
            </Label>
            <Textarea
              id="greeting-message"
              value={greetingMessage}
              onChange={(e) => setGreetingMessage(e.target.value)}
              placeholder="What should your AI say when the conversation starts?"
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 min-h-[80px]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleCreate}
              className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white"
            >
              Create Character
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1 border-gray-600 text-white hover:bg-gray-700"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
