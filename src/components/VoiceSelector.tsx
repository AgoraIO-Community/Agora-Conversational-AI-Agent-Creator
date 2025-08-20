"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Play, Pause, ChevronDown, Volume2 } from "lucide-react";

// ElevenLabs voices data
const elevenLabsVoices = [
  {
    voice_id: "21m00Tcm4TlvDq8ikWAM",
    name: "Rachel",
    labels: {
      accent: "american",
      age: "young",
      gender: "female",
    },
  },
  {
    voice_id: "29vD33N1CtxCmqQRPOHJ",
    name: "Drew",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "2EiwWnXFnvU5JabPnv8n",
    name: "Clyde",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "5Q0t7uMcjvnagumLfvZi",
    name: "Paul",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "9BWtsMINqrJLrRacOk9x",
    name: "Aria",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "female",
    },
  },
  {
    voice_id: "AZnzlk1XvdvUeBnXmlld",
    name: "Domi",
    labels: {
      accent: "american",
      age: "young",
      gender: "female",
    },
  },
  {
    voice_id: "CYw3kZ02Hs0563khs1Fj",
    name: "Dave",
    labels: {
      accent: "british",
      age: "young",
      gender: "male",
    },
  },
  {
    voice_id: "CwhRBWXzGAHq8TQ4Fs17",
    name: "Roger",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "D38z5RcWu1voky8WS1ja",
    name: "Fin",
    labels: {
      accent: "irish",
      age: "old",
      gender: "male",
    },
  },
  {
    voice_id: "EXAVITQu4vr4xnSDxMaL",
    name: "Sarah",
    labels: {
      accent: "american",
      age: "young",
      gender: "female",
    },
  },
  {
    voice_id: "ErXwobaYiN019PkySvjV",
    name: "Antoni",
    labels: {
      accent: "american",
      age: "young",
      gender: "male",
    },
  },
  {
    voice_id: "FGY2WhTYpPnrIDTdsKH5",
    name: "Laura",
    labels: {
      accent: "american",
      age: "young",
      gender: "female",
    },
  },
  {
    voice_id: "GBv7mTt0atIp3Br8iCZE",
    name: "Thomas",
    labels: {
      accent: "american",
      age: "young",
      gender: "male",
    },
  },
  {
    voice_id: "IKne3meq5aSn9XLyUdCD",
    name: "Charlie",
    labels: {
      accent: "australian",
      age: "young",
      gender: "male",
    },
  },
  {
    voice_id: "JBFqnCBsd6RMkjVDRZzb",
    name: "George",
    labels: {
      accent: "british",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "LcfcDJNUP1GQjkzn1xUU",
    name: "Emily",
    labels: {
      accent: "american",
      age: "young",
      gender: "female",
    },
  },
  {
    voice_id: "MF3mGyEYCl7XYWbV9V6O",
    name: "Elli",
    labels: {
      accent: "american",
      age: "young",
      gender: "female",
    },
  },
  {
    voice_id: "N2lVS1w4EtoT3dr4eOWO",
    name: "Callum",
    labels: {
      accent: "",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "ODq5zmih8GrVes37Dizd",
    name: "Patrick",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "male",
    },
  },
  {
    voice_id: "SAz9YHcvj6GT2YYXdXww",
    name: "River",
    labels: {
      accent: "american",
      age: "middle_aged",
      gender: "neutral",
    },
  },
];

// Voice preview URLs
const voicePreviews = {
  "21m00Tcm4TlvDq8ikWAM":
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/21m00Tcm4TlvDq8ikWAM/b4928a68-c03b-411f-8533-3d5c299fd451.mp3",
  "29vD33N1CtxCmqQRPOHJ":
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/29vD33N1CtxCmqQRPOHJ/b99fc51d-12d3-4312-b480-a8a45a7d51ef.mp3",
  "2EiwWnXFnvU5JabPnv8n":
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/2EiwWnXFnvU5JabPnv8n/65d80f52-703f-4cae-a91d-75d4e200ed02.mp3",
  "5Q0t7uMcjvnagumLfvZi":
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/5Q0t7uMcjvnagumLfvZi/a4aaa30e-54c4-44a4-8e46-b9b00505d963.mp3",
  "9BWtsMINqrJLrRacOk9x":
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/9BWtsMINqrJLrRacOk9x/405766b8-1f4e-4d3c-aba1-6f25333823ec.mp3",
  AZnzlk1XvdvUeBnXmlld:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/AZnzlk1XvdvUeBnXmlld/b3c36b01-f80d-4b16-a698-f83682dee84c.mp3",
  CYw3kZ02Hs0563khs1Fj:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/CYw3kZ02Hs0563khs1Fj/872cb056-45d3-419e-b5c6-de2b387a93a0.mp3",
  CwhRBWXzGAHq8TQ4Fs17:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/CwhRBWXzGAHq8TQ4Fs17/58ee3ff5-f6f2-4628-93b8-e38eb31806b0.mp3",
  D38z5RcWu1voky8WS1ja:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/D38z5RcWu1voky8WS1ja/a470ba64-1e72-46d9-ba9d-030c4155e2d2.mp3",
  EXAVITQu4vr4xnSDxMaL:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/EXAVITQu4vr4xnSDxMaL/01a3e33c-6e99-4ee7-8543-ff2216a32186.mp3",
  ErXwobaYiN019PkySvjV:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/ErXwobaYiN019PkySvjV/2d5ab2a3-4578-470f-b797-6331e46a7d55.mp3",
  FGY2WhTYpPnrIDTdsKH5:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/FGY2WhTYpPnrIDTdsKH5/67341759-ad08-41a5-be6e-de12fe448618.mp3",
  GBv7mTt0atIp3Br8iCZE:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/GBv7mTt0atIp3Br8iCZE/98542988-5267-4148-9a9e-baa8c4f14644.mp3",
  IKne3meq5aSn9XLyUdCD:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/IKne3meq5aSn9XLyUdCD/102de6f2-22ed-43e0-a1f1-111fa75c5481.mp3",
  JBFqnCBsd6RMkjVDRZzb:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/JBFqnCBsd6RMkjVDRZzb/e6206d1a-0721-4787-aafb-06a6e705cac5.mp3",
  LcfcDJNUP1GQjkzn1xUU:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/LcfcDJNUP1GQjkzn1xUU/e4b994b7-9713-4238-84f3-add8fccaaccd.mp3",
  MF3mGyEYCl7XYWbV9V6O:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/MF3mGyEYCl7XYWbV9V6O/d8ecadea-9e48-4e5d-868a-2ec3d7397861.mp3",
  N2lVS1w4EtoT3dr4eOWO:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/N2lVS1w4EtoT3dr4eOWO/ac833bd8-ffda-4938-9ebc-b0f99ca25481.mp3",
  ODq5zmih8GrVes37Dizd:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/ODq5zmih8GrVes37Dizd/0ebec87a-2569-4976-9ea5-0170854411a9.mp3",
  SAz9YHcvj6GT2YYXdXww:
    "https://storage.googleapis.com/eleven-public-prod/premade/voices/SAz9YHcvj6GT2YYXdXww/e6c95f0b-2227-491a-b3d7-2249240decb7.mp3",
};

interface VoiceSelectorProps {
  selectedVoice: string;
  onVoiceSelect: (voiceId: string) => void;
}

export function VoiceSelector({
  selectedVoice,
  onVoiceSelect,
}: VoiceSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayPreview = (voiceId: string) => {
    const previewUrl = voicePreviews[voiceId as keyof typeof voicePreviews];
    if (!previewUrl) return;

    if (playingVoice === voiceId) {
      // Stop current audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setPlayingVoice(null);
    } else {
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
      }

      // Play new audio
      const audio = new Audio(previewUrl);
      audioRef.current = audio;
      audio.play();
      setPlayingVoice(voiceId);

      audio.onended = () => {
        setPlayingVoice(null);
      };
    }
  };

  const getVoiceLabel = (voice: any) => {
    const labels = [];
    if (voice.labels.age) labels.push(voice.labels.age.replace("_", " "));
    if (voice.labels.gender) labels.push(voice.labels.gender);
    if (voice.labels.accent) labels.push(voice.labels.accent);
    return labels.join(" • ");
  };

  const selectedVoiceData = elevenLabsVoices.find(
    (voice) => voice.voice_id === selectedVoice
  );

  return (
    <div className="space-y-3">
      <Label className="text-white">Choose Voice</Label>

      <div className="relative">
        {/* Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full bg-gray-700 border border-gray-600 text-white hover:bg-gray-600 focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 rounded-md p-3 flex items-center justify-between transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="text-cyan-400">
              <Volume2 className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="font-medium text-white">
                {selectedVoiceData?.name || "Select a voice"}
              </div>
              {selectedVoiceData && (
                <div className="text-xs text-gray-400">
                  {getVoiceLabel(selectedVoiceData)}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {selectedVoice &&
              voicePreviews[selectedVoice as keyof typeof voicePreviews] && (
                <div
                  className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10 p-1 h-8 w-8 rounded flex items-center justify-center cursor-pointer transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayPreview(selectedVoice);
                  }}
                >
                  {playingVoice === selectedVoice ? (
                    <Pause className="w-3 h-3" />
                  ) : (
                    <Play className="w-3 h-3" />
                  )}
                </div>
              )}
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </div>
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-600 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
            {elevenLabsVoices.map((voice) => (
              <div
                key={voice.voice_id}
                className={`p-3 cursor-pointer transition-colors ${
                  selectedVoice === voice.voice_id
                    ? "bg-cyan-400/20 border-l-2 border-cyan-400"
                    : "hover:bg-gray-700/50"
                }`}
                onClick={() => {
                  onVoiceSelect(voice.voice_id);
                  setIsOpen(false);
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="text-cyan-400 flex-shrink-0">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <div className="font-medium text-white truncate">
                        {voice.name}
                      </div>
                      <div className="text-xs text-gray-400 truncate">
                        {getVoiceLabel(voice)}
                      </div>
                    </div>
                  </div>
                  <div className="flex-shrink-0 ml-3">
                    <div
                      className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10 p-1 h-8 w-8 rounded flex items-center justify-center cursor-pointer transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayPreview(voice.voice_id);
                      }}
                    >
                      {playingVoice === voice.voice_id ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
