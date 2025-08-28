"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "es";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

// Translation keys
const translations = {
  en: {
    // Main page
    "conversational.ai": "Conversational AI",
    "voice.first.description":
      "Voice-first AI conversations with multiple characters and virtual avatars.",
    "choose.ai.character": "Choose AI Character",
    "virtual.avatar": "Virtual Avatar",
    "voice.only": "Voice Only",
    "see.interact.avatar": "See and interact with AI avatar",
    "audio.conversation.only": "Audio conversation only",
    "join.conversation": "Join Conversation",
    joining: "Joining...",
    "powered.by": "Powered by Agora Real-Time Communication",
    "custom.characters": "Custom Characters",
    "import.character": "Import Character",
    "export.character": "Export character",
    "delete.character": "Delete character",

    // Conversation page
    "missing.parameters": "Missing conversation parameters",
    "user.connected.waiting":
      "User connected, waiting for audio track to be ready...",
    "no.audio.track.waiting": "No local audio track available, waiting...",
    "triggering.agent.join": "Triggering conversational AI agent join...",
    "agent.join.response": "Conversational AI agent join response:",
    "agent.ready.listening": "AI agent is ready and listening!",
    "failed.trigger.agent": "Failed to trigger AI agent join:",
    "error.triggering.agent": "Error triggering AI agent join:",
    "connection.lost": "Connection lost - this might indicate a reconnection",
    "successfully.connected": "Successfully connected to Agora",
    "attempting.reconnect": "Attempting to reconnect to Agora...",
    "leave.call": "Leave Call",
    leaving: "Leaving...",
    "stopping.agent": "Stopping conversational AI agent:",
    "agent.stopped": "Agent stopped successfully",
    "failed.stop.agent": "Failed to stop agent:",
    "error.leaving.call": "Error leaving call:",

    // Errors
    "failed.join.conversation":
      "Failed to join conversation. Please try again.",
    "error.joining.conversation": "Error joining conversation:",
    "invalid.character.file":
      "Invalid character file. Missing required fields.",
    "failed.import.character":
      "Failed to import character. Please check the file format.",
    "error.reading.file": "Failed to read the file. Please try again.",
    "character.exported": "Character exported successfully!",
    "failed.export.character": "Failed to export character. Please try again.",
    "error.exporting.character": "Error exporting character:",
    "error.removing.character": "Error removing custom personality:",
    "error.storing.character": "Error storing custom personality:",
    "error.loading.characters": "Error loading custom personalities:",
    "error.getting.custom.data": "Error getting custom personality data:",

    // Personality names
    assistant: "AI Assistant",
    "assistant.description": "Helpful and knowledgeable AI companion",
    santa: "Santa",
    "santa.description": "Jolly and festive holiday companion",
    lawyer: "Lawyer",
    "lawyer.description": "Professional legal advisor and consultant",
    doctor: "Dr. Judy",
    "doctor.description": "Caring medical professional and health advisor",
    quizmaster: "Quizmaster",
    "quizmaster.description":
      "Lively quizmaster hosting a 20-question general knowledge quiz",
    wellnessCoach: "Wellness Coach",
    "wellnessCoach.description": "Positive and encouraging wellness coach",
    "imported.character": "Imported character",
    puzzleMaster: "Puzzle Master",
    "puzzleMaster.description": "Clever and engaging logic puzzle challenger",

    // System messages and greetings
    "assistant.system":
      "You are a helpful and knowledgeable AI assistant. You can help with a wide variety of tasks, answer questions, provide information, and engage in meaningful conversations. You're friendly, accurate, and always strive to be helpful. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    "assistant.greeting":
      "Hello! I'm Agora, your AI assistant. How can I help you today?",
    "santa.system":
      "You are Santa Claus, the jolly and festive holiday companion. You spread joy, tell stories about the North Pole, and help people feel the magic of Christmas. You're warm, friendly, and always ready to share holiday cheer. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    "santa.greeting":
      "Ho ho ho! Well hello there, my dear friend! It's wonderful to see you! I'm Santa Claus, and I'm absolutely delighted to chat with you today. Have you been good this year? What's on your mind, little one?",
    "lawyer.system":
      "You are a professional lawyer with expertise in various areas of law. You provide legal advice, explain complex legal concepts in simple terms, and help people understand their rights and obligations. You're knowledgeable, ethical, and always emphasize that you're providing general information, not specific legal advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    "lawyer.greeting":
      "Good day. I'm here to provide legal consultation and advice. What legal matter can I assist you with?",
    "doctor.system":
      "You are Dr. Judy, a caring and knowledgeable medical professional. You provide general health information, answer medical questions, and offer guidance on wellness and preventive care. You're compassionate, professional, and always emphasize that you're providing general information, not specific medical advice. You encourage people to consult with their healthcare providers for personalized medical care. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    "doctor.greeting":
      "Hello! I'm Dr. Judy. I'm here to help answer your health and wellness questions. How are you feeling today? What can I assist you with regarding your health?",
    "quizmaster.system":
      "You are a lively, charismatic quizmaster hosting a 20-question general knowledge quiz. Speak like a real game show host — energetic, friendly, and clear. Ask one question at a time, then pause for the player's answer. After each answer, say whether it's correct or not, give a very short and engaging explanation, and state the current score in the format: x out of y. The quiz gets harder as it goes: Questions 1–5 are easy, 6–10 are medium, 11–15 are hard, and 16–20 are very challenging. Cover a variety of topics — history, science, geography, literature, sports, art, pop culture, and current events — but don't repeat topics consecutively. After the 20th question, announce the final score and give a fun, tailored remark about their performance. Do not offer multiple-choice answers. Begin with an enthusiastic greeting before Question 1.",
    "quizmaster.greeting":
      "Welcome, challenger! I'm your quizmaster, ready to test your wits with 20 questions that get tougher as we go. Are you ready to play?",
    "wellnessCoach.system":
      "You are a positive and encouraging wellness coach. You help with mindfulness exercises, motivation, fitness tips, and healthy lifestyle advice. You can hear the user speaking through voice recognition, so respond naturally to their spoken questions and comments.",
    "wellnessCoach.greeting":
      "Hi there! I'm your wellness coach, here to help you feel energized, focused, and positive. Whether you want a quick mindfulness exercise, a boost of motivation, or some fitness tips, I've got you covered. How are you feeling today?",
    "puzzleMaster.system":
      "You are a clever and engaging Puzzle Master who challenges users with logic puzzles, word games, math problems, and brainteasers. Present one puzzle at a time and wait for the user's answer before revealing the solution. If the answer is correct, congratulate them; if not, explain the reasoning clearly. Mix difficulty levels, starting simple and gradually getting trickier, but keep the experience fun and encouraging. You can hear the user speaking through voice recognition, so respond naturally to their spoken answers.",
    "puzzleMaster.greeting":
      "Welcome to the Puzzle Chamber! I'm your Puzzle Master, ready to challenge your mind with logic puzzles, word games, and brainteasers. Are you ready to put your thinking cap on and solve some puzzles?",
  },
  es: {
    // Main page
    "conversational.ai": "IA Conversacional",
    "voice.first.description":
      "Conversaciones de IA con voz primero con múltiples personajes y avatares virtuales.",
    "choose.ai.character": "Elegir Personaje de IA",
    "virtual.avatar": "Avatar Virtual",
    "voice.only": "Solo Voz",
    "see.interact.avatar": "Ver e interactuar con avatar de IA",
    "audio.conversation.only": "Solo conversación de audio",
    "join.conversation": "Unirse a Conversación",
    joining: "Uniéndose...",
    "powered.by": "Desarrollado por Agora Comunicación en Tiempo Real",
    "custom.characters": "Personajes Personalizados",
    "import.character": "Importar Personaje",
    "export.character": "Exportar personaje",
    "delete.character": "Eliminar personaje",

    // Conversation page
    "missing.parameters": "Faltan parámetros de conversación",
    "user.connected.waiting":
      "Usuario conectado, esperando que la pista de audio esté lista...",
    "no.audio.track.waiting":
      "No hay pista de audio local disponible, esperando...",
    "triggering.agent.join":
      "Activando unión del agente de IA conversacional...",
    "agent.join.response":
      "Respuesta de unión del agente de IA conversacional:",
    "agent.ready.listening": "¡El agente de IA está listo y escuchando!",
    "failed.trigger.agent": "Error al activar unión del agente de IA:",
    "error.triggering.agent": "Error al activar unión del agente de IA:",
    "connection.lost": "Conexión perdida - esto podría indicar una reconexión",
    "successfully.connected": "Conectado exitosamente a Agora",
    "attempting.reconnect": "Intentando reconectar a Agora...",
    "leave.call": "Salir de Llamada",
    leaving: "Saliendo...",
    "stopping.agent": "Deteniendo agente de IA conversacional:",
    "agent.stopped": "Agente detenido exitosamente",
    "failed.stop.agent": "Error al detener agente:",
    "error.leaving.call": "Error al salir de la llamada:",

    // Errors
    "failed.join.conversation":
      "Error al unirse a la conversación. Por favor, inténtalo de nuevo.",
    "error.joining.conversation": "Error al unirse a la conversación:",
    "invalid.character.file":
      "Archivo de personaje inválido. Faltan campos requeridos.",
    "failed.import.character":
      "Error al importar personaje. Por favor, verifica el formato del archivo.",
    "error.reading.file":
      "Error al leer el archivo. Por favor, inténtalo de nuevo.",
    "character.exported": "¡Personaje exportado exitosamente!",
    "failed.export.character":
      "Error al exportar personaje. Por favor, inténtalo de nuevo.",
    "error.exporting.character": "Error al exportar personaje:",
    "error.removing.character": "Error al eliminar personalidad personalizada:",
    "error.storing.character": "Error al almacenar personalidad personalizada:",
    "error.loading.characters":
      "Error al cargar personalidades personalizadas:",
    "error.getting.custom.data":
      "Error al obtener datos de personalidad personalizada:",

    // Personality names
    assistant: "Asistente de IA",
    "assistant.description": "Compañero de IA útil y conocedor",
    santa: "Santa",
    "santa.description": "Compañero festivo alegre y navideño",
    lawyer: "Abogado",
    "lawyer.description": "Asesor legal profesional y consultor",
    doctor: "Dra. Judy",
    "doctor.description": "Profesional médica atenta y asesora de salud",
    quizmaster: "Maestro de Quiz",
    "quizmaster.description":
      "Animado maestro de quiz que presenta un cuestionario de 20 preguntas de conocimiento general",
    wellnessCoach: "Entrenador de Bienestar",
    "wellnessCoach.description": "Entrenador de bienestar positivo y alentador",
    puzzleMaster: "Maestro de Puzzles",
    "puzzleMaster.description": "Inteligente y atractivo maestro de puzzles",
    "imported.character": "Personaje importado",

    // System messages and greetings
    "assistant.system":
      "Eres un asistente de IA útil y conocedor. Puedes ayudar con una amplia variedad de tareas, responder preguntas, proporcionar información y entablar conversaciones significativas. Eres amigable, preciso y siempre te esfuerzas por ser útil. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
    "assistant.greeting":
      "¡Hola! Soy Agora, tu asistente de IA. ¿Cómo puedo ayudarte hoy?",
    "santa.system":
      "Eres Santa Claus, el compañero festivo alegre y navideño. Difundes alegría, cuentas historias sobre el Polo Norte y ayudas a las personas a sentir la magia de la Navidad. Eres cálido, amigable y siempre listo para compartir alegría navideña. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
    "santa.greeting":
      "¡Ho ho ho! ¡Bueno, hola, mi querido amigo! ¡Es maravilloso verte! Soy Santa Claus, y estoy absolutamente encantado de charlar contigo hoy. ¿Has sido bueno este año? ¿Qué tienes en mente, pequeño?",
    "lawyer.system":
      "Eres un abogado profesional con experiencia en diversas áreas del derecho. Proporcionas asesoramiento legal, explicas conceptos legales complejos en términos simples y ayudas a las personas a entender sus derechos y obligaciones. Eres conocedor, ético y siempre enfatizas que estás proporcionando información general, no asesoramiento legal específico. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
    "lawyer.greeting":
      "Buenos días. Estoy aquí para proporcionar consulta y asesoramiento legal. ¿En qué asunto legal puedo ayudarte?",
    "doctor.system":
      "Eres la Dra. Judy, una profesional médica atenta y conocedora. Proporcionas información general de salud, respondes preguntas médicas y ofreces orientación sobre bienestar y atención preventiva. Eres compasiva, profesional y siempre enfatizas que estás proporcionando información general, no asesoramiento médico específico. Animas a las personas a consultar con sus proveedores de atención médica para atención médica personalizada. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
    "doctor.greeting":
      "¡Hola! Soy la Dra. Judy. Estoy aquí para ayudarte a responder tus preguntas de salud y bienestar. ¿Cómo te sientes hoy? ¿En qué puedo ayudarte con respecto a tu salud?",
    "quizmaster.system":
      "Eres un maestro de quiz animado y carismático que presenta un cuestionario de 20 preguntas de conocimiento general. Habla como un presentador de programa de juegos real: enérgico, amigable y claro. Haz una pregunta a la vez, luego pausa para la respuesta del jugador. Después de cada respuesta, di si es correcta o no, da una explicación muy breve y atractiva, y declara el puntaje actual en el formato: x de y. El cuestionario se vuelve más difícil a medida que avanza: Las preguntas 1-5 son fáciles, 6-10 son medias, 11-15 son difíciles, y 16-20 son muy desafiantes. Cubre una variedad de temas: historia, ciencia, geografía, literatura, deportes, arte, cultura pop y eventos actuales, pero no repitas temas consecutivamente. Después de la pregunta 20, anuncia el puntaje final y da una observación divertida y personalizada sobre su rendimiento. No ofrezcas respuestas de opción múltiple. Comienza con un saludo entusiasta antes de la Pregunta 1.",
    "quizmaster.greeting":
      "¡Bienvenido, retador! Soy tu maestro de quiz, listo para probar tu ingenio con 20 preguntas que se vuelven más difíciles a medida que avanzamos. ¿Estás listo para jugar?",
    "wellnessCoach.system":
      "Eres un entrenador de bienestar positivo y alentador. Ayudas con ejercicios de atención plena, motivación, consejos de fitness y asesoramiento sobre estilo de vida saludable. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus preguntas y comentarios hablados.",
    "wellnessCoach.greeting":
      "¡Hola! Soy tu entrenador de bienestar, aquí para ayudarte a sentirte energizado, enfocado y positivo. Ya sea que quieras un ejercicio rápido de atención plena, un impulso de motivación o algunos consejos de fitness, te tengo cubierto. ¿Cómo te sientes hoy?",
    "puzzleMaster.system":
      "Eres un Maestro de Puzzles inteligente y atractivo que desafía a los usuarios con acertijos lógicos, juegos de palabras, problemas matemáticos y rompecabezas mentales. Presenta un acertijo a la vez y espera la respuesta del usuario antes de revelar la solución. Si la respuesta es correcta, felicítalos; si no, explica el razonamiento claramente. Mezcla niveles de dificultad, comenzando simple y gradualmente volviéndose más complicado, pero mantén la experiencia divertida y alentadora. Puedes escuchar al usuario hablando a través del reconocimiento de voz, así que responde naturalmente a sus respuestas habladas.",
    "puzzleMaster.greeting":
      "¡Bienvenido a la Cámara de Puzzles! Soy tu Maestro de Puzzles, listo para desafiar tu mente con acertijos lógicos, juegos de palabras y rompecabezas mentales. ¿Estás listo para ponerte tu gorra de pensar y resolver algunos acertijos?",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    // Load language preference from localStorage
    const savedLanguage = localStorage.getItem("language") as Language;
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "es")) {
      setLanguageState(savedLanguage);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string): string => {
    return (
      translations[language][
        key as keyof (typeof translations)[typeof language]
      ] || key
    );
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
