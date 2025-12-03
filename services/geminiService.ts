import { GoogleGenAI, Type } from "@google/genai";
import { PlacedPart, PartDefinition } from "../types";
import { COMPONENT_LIBRARY } from "../constants";

// Initialize Gemini Client
// IMPORTANT: Expects process.env.API_KEY to be available.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const MODEL_REASONING = 'gemini-3-pro-preview';
const MODEL_FAST = 'gemini-2.5-flash';

// Helper to format the robot design for the prompt
const formatDesignForPrompt = (parts: PlacedPart[]) => {
  const partsList = parts.map(p => {
    const def = COMPONENT_LIBRARY.find(d => d.id === p.defId);
    return {
      name: def?.name || p.defId,
      category: def?.category,
      properties: { ...def?.defaultProps, ...p.customProps },
      position: { x: p.x, y: p.y } // Position might imply connections in a grid context
    };
  });
  return JSON.stringify(partsList, null, 2);
};

export const analyzeRobotDesign = async (parts: PlacedPart[]) => {
  if (!apiKey) throw new Error("API Key missing");
  
  const designJson = formatDesignForPrompt(parts);

  const prompt = `
    You are a Senior Robotics Engineer. Analyze the following robot design (in JSON format) intended for a hobbyist/educational project.
    
    Design:
    ${designJson}

    Please provide a structured analysis including:
    1. A viability score (0-100).
    2. Estimated battery life (in minutes) assuming continuous operation.
    3. Potential issues (missing drivers, voltage mismatch, pin conflicts).
    4. Suggestions for improvement.
    5. A brief summary of what this robot is likely capable of doing.
    
    Output in JSON format matching this schema:
    {
      "viabilityScore": number,
      "estimatedBatteryLifeMinutes": number,
      "issues": string[],
      "suggestions": string[],
      "capabilitiesSummary": string
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_REASONING,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            viabilityScore: { type: Type.NUMBER },
            estimatedBatteryLifeMinutes: { type: Type.NUMBER },
            issues: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            capabilitiesSummary: { type: Type.STRING }
          },
          required: ["viabilityScore", "estimatedBatteryLifeMinutes", "issues", "suggestions", "capabilitiesSummary"]
        }
      }
    });
    
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const generateControlCode = async (parts: PlacedPart[], language: 'arduino' | 'python') => {
  if (!apiKey) throw new Error("API Key missing");

  const designJson = formatDesignForPrompt(parts);
  
  const prompt = `
    Generate ${language === 'arduino' ? 'Arduino C++' : 'Python (MicroPython/Raspberry Pi)'} code for the following robot design.
    
    Design:
    ${designJson}

    Requirements:
    - Include necessary library imports.
    - Define pin constants (make reasonable assumptions if not specified, but add comments to change them).
    - Write a basic setup() and loop() (or main) function that demonstrates moving motors and reading sensors.
    - Add comments explaining the code.
    - If a specific controller is present (e.g., ESP32 vs Arduino), adapt the code accordingly.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_REASONING,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Code generation failed:", error);
    throw error;
  }
};

export const chatWithAssistant = async (history: {role: 'user'|'model', text: string}[], currentParts: PlacedPart[], message: string) => {
  if (!apiKey) throw new Error("API Key missing");

  const designContext = formatDesignForPrompt(currentParts);
  const systemInstruction = `You are RoboArchitect, a helpful robotics AI assistant. 
  The user is currently building a robot with the following parts: ${designContext}.
  Answer questions specifically about this design, electronics, coding, or physics. keep answers concise.`;

  const chat = ai.chats.create({
    model: MODEL_FAST,
    config: {
      systemInstruction
    },
    history: history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }))
  });

  const result = await chat.sendMessage({ message });
  return result.text;
};
