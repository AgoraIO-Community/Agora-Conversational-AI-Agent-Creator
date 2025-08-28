"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Globe } from "lucide-react";

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Globe className="w-4 h-4 text-gray-400" />
      <Select
        value={language}
        onValueChange={(value: "en" | "es") => setLanguage(value)}
      >
        <SelectTrigger className="w-20 h-8 bg-gray-800/50 border-gray-600 text-white hover:bg-gray-700/70 focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 transition-all duration-200">
          {language.toUpperCase()}
        </SelectTrigger>
        <SelectContent className="w-20 bg-gray-800 border-gray-600 shadow-xl">
          <SelectItem
            value="en"
            className="text-white hover:bg-gray-700/50 focus:bg-gray-700/50 cursor-pointer"
          >
            English
          </SelectItem>
          <SelectItem
            value="es"
            className="text-white hover:bg-gray-700/50 focus:bg-gray-700/50 cursor-pointer"
          >
            Español
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
