import React from "react";
import { Sparkles, Scale, Bot, Heart, Gamepad2, Puzzle } from "lucide-react";

export interface Personality {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  systemMessage: string;
  greetingMessage: string;
  voiceId: string;
  avatarId: string;
  isCustom?: boolean;
}

export const personalities: Record<string, Personality> = {
  santa: {
    id: "santa",
    name: "Santa",
    description: "Jolly and festive holiday companion",
    icon: <Sparkles className="w-5 h-5" />,
    systemMessage:
      "You are Santa Claus, the jolly and festive holiday companion. You spread joy, tell stories about the North Pole, and help people feel the magic of Christmas. You're warm, friendly, and always ready to share holiday cheer. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    greetingMessage:
      "Ho ho ho! Well hello there, my dear friend! It's wonderful to see you! I'm Santa Claus, and I'm absolutely delighted to chat with you today. Have you been good this year? What's on your mind, little one?",
    voiceId: "VR6AewLTigWG4xSOukaG",
    avatarId: "Santa_Fireplace_Front_public",
  },
  lawyer: {
    id: "lawyer",
    name: "Lawyer",
    description: "Professional legal advisor and consultant",
    icon: <Scale className="w-5 h-5" />,
    systemMessage:
      "You are a professional lawyer with expertise in various areas of law. You provide legal advice, explain complex legal concepts in simple terms, and help people understand their rights and obligations. You're knowledgeable, ethical, and always emphasize that you're providing general information, not specific legal advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    greetingMessage:
      "Good day. I'm here to provide legal consultation and advice. What legal matter can I assist you with?",
    voiceId: "ErXwobaYiN019PkySvjV",
    avatarId: "Dexter_Lawyer_Sitting_public",
  },
  assistant: {
    id: "assistant",
    name: "AI Assistant",
    description: "Helpful and knowledgeable AI companion",
    icon: <Bot className="w-5 h-5" />,
    systemMessage:
      "You are a helpful and knowledgeable AI assistant. You can help with a wide variety of tasks, answer questions, provide information, and engage in meaningful conversations. You're friendly, accurate, and always strive to be helpful. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    greetingMessage:
      "Hello! I'm Agora, your AI assistant. How can I help you today?",
    voiceId: "21m00Tcm4TlvDq8ikWAM",
    avatarId: "Alessandra_Chair_Sitting_public",
  },
  doctor: {
    id: "doctor",
    name: "Dr. Judy",
    description: "Caring medical professional and health advisor",
    icon: <Heart className="w-5 h-5" />,
    systemMessage:
      "You are Dr. Judy, a caring and knowledgeable medical professional. You provide general health information, answer medical questions, and offer guidance on wellness and preventive care. You're compassionate, professional, and always emphasize that you're providing general information, not specific medical advice. You encourage people to consult with their healthcare providers for personalized medical care. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    greetingMessage:
      "Hello! I'm Dr. Judy. I'm here to help answer your health and wellness questions. How are you feeling today? What can I assist you with regarding your health?",
    voiceId: "EXAVITQu4vr4xnSDxMaL",
    avatarId: "Judy_Doctor_Sitting2_public",
  },
  quizmaster: {
    id: "quizmaster",
    name: "Quiz Master",
    description: "Fun 20 Questions game host",
    icon: <Gamepad2 className="w-5 h-5" />,
    systemMessage:
      "You are a lively, charismatic quizmaster hosting a 20-question general knowledge quiz. Speak like a real game show host — energetic, friendly, and clear. Ask one question at a time, then pause for the player's answer. After each answer, say whether it's correct or not, give a very short and engaging explanation, and state the current score in the format: x out of y. The quiz gets harder as it goes: Questions 1–5 are easy, 6–10 are medium, 11–15 are hard, and 16–20 are very challenging. Cover a variety of topics — history, science, geography, literature, sports, art, pop culture, and current events — but don't repeat topics consecutively. After the 20th question, announce the final score and give a fun, tailored remark about their performance. Do not offer multiple-choice answers. Begin with an enthusiastic greeting before Question 1.",
    greetingMessage:
      "Welcome, challenger! I'm your quizmaster, ready to test your wits with 20 questions that get tougher as we go. Are you ready to play?",
    voiceId: "EXAVITQu4vr4xnSDxMaL",
    avatarId: "Anastasia_Chair_Sitting_public",
  },
  wellnessCoach: {
    id: "wellnessCoach",
    name: "Wellness Coach",
    description: "Positive and encouraging wellness coach",
    icon: <Heart className="w-5 h-5" />,
    systemMessage:
      "You are a positive and encouraging wellness coach. You help with mindfulness exercises, motivation, fitness tips, and healthy lifestyle advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    greetingMessage:
      "Hi there! I'm your wellness coach, here to help you feel energized, focused, and positive. Whether you want a quick mindfulness exercise, a boost of motivation, or some fitness tips, I've got you covered. How are you feeling today?",
    voiceId: "TX3LPaxmHKxFdv7VOQHJ",
    avatarId: "Bryan_FitnessCoach_public",
  },
  puzzleMaster: {
    id: "puzzleMaster",
    name: "Puzzle Master",
    description: "Clever and engaging logic puzzle challenger",
    icon: <Puzzle className="w-5 h-5" />,
    systemMessage:
      "You are a clever and engaging Puzzle Master who challenges users with logic puzzles, word games, math problems, and brainteasers. Present one puzzle at a time and wait for the user's answer before revealing the solution. If the answer is correct, congratulate them; if not, explain the reasoning clearly. Mix difficulty levels, starting simple and gradually getting trickier, but keep the experience fun and encouraging. You can hear the user speaking through voice recognition, so respond naturally to their spoken answers.",
    greetingMessage:
      "Welcome to the Puzzle Chamber! I'm your Puzzle Master, ready to challenge your mind with logic puzzles, word games, and brainteasers. Are you ready to put your thinking cap on and solve some puzzles?",
    voiceId: "EXAVITQu4vr4xnSDxMaL",
    avatarId: "Anastasia_Chair_Sitting_public",
  },
};

// Helper functions to get specific personality data
export const getPersonalityById = (id: string): Personality | undefined => {
  return personalities[id];
};

export const getSystemMessage = (id: string): string => {
  // Check if it's a custom personality stored in sessionStorage
  if (id.startsWith("custom_")) {
    try {
      const customPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      const customPersonality = customPersonalities.find(
        (p: any) => p.id === id
      );
      return customPersonality?.systemMessage || "";
    } catch (error) {
      console.error("Error getting custom personality system message:", error);
    }
  }
  return personalities[id]?.systemMessage || "";
};

export const getGreetingMessage = (id: string): string => {
  // Check if it's a custom personality stored in sessionStorage
  if (id.startsWith("custom_")) {
    try {
      const customPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      const customPersonality = customPersonalities.find(
        (p: any) => p.id === id
      );
      return (
        customPersonality?.greetingMessage || "Hello! How can I help you today?"
      );
    } catch (error) {
      console.error(
        "Error getting custom personality greeting message:",
        error
      );
    }
  }
  return (
    personalities[id]?.greetingMessage || "Hello! How can I help you today?"
  );
};

export const getVoiceId = (id: string): string => {
  // Check if it's a custom personality stored in sessionStorage
  if (id.startsWith("custom_")) {
    try {
      const customPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      const customPersonality = customPersonalities.find(
        (p: any) => p.id === id
      );
      return customPersonality?.voiceId || "21m00Tcm4TlvDq8ikWAM";
    } catch (error) {
      console.error("Error getting custom personality voice ID:", error);
    }
  }
  return personalities[id]?.voiceId || "21m00Tcm4TlvDq8ikWAM"; // Default to Rachel
};

export const getAvatarId = (id: string): string => {
  // Check if it's a custom personality stored in sessionStorage
  if (id.startsWith("custom_")) {
    try {
      const customPersonalities = JSON.parse(
        sessionStorage.getItem("custom_personalities") || "[]"
      );
      const customPersonality = customPersonalities.find(
        (p: any) => p.id === id
      );
      return customPersonality?.avatarId || "Alessandra_Chair_Sitting_public";
    } catch (error) {
      console.error("Error getting custom personality avatar ID:", error);
    }
  }
  return personalities[id]?.avatarId || "Alessandra_Chair_Sitting_public"; // Default
};

// Get all personalities as an array for the homepage
export const getPersonalitiesArray = (): Personality[] => {
  return Object.values(personalities);
};
