
import { GoogleGenAI } from "@google/genai";
import { GameState, Move } from '../types';
import { gameStateToSfen, usiToMove } from './shogiUtils';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a placeholder check. The execution environment is expected to have the API_KEY.
  console.warn("API_KEY environment variable not set. AI will not function.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export async function getAIMove(gameState: GameState): Promise<{ move: Move; isCheck: boolean; isCheckmate: boolean; winner: GameState['winner'] } | null> {
  if (!API_KEY) return null;

  const sfen = gameStateToSfen(gameState);
  const prompt = `
You are a world-class professional Shogi player AI named 'Gemini-Shogi'.
Your task is to determine the best possible move given the current game state in SFEN format.
The current player is ${gameState.currentPlayer === 'sente' ? 'black (b)' : 'white (w)'}.

Current game state (SFEN): ${sfen}

Analyze the position and provide your move.
Your response MUST be a valid JSON object with the following structure:
{
  "thought": "A brief explanation of your strategic thinking for the move.",
  "move": "Your chosen move in standard USI notation (e.g., '7g7f', '2h7h+', 'P*5e').",
  "isCheck": boolean, // true if your move puts the opponent in check
  "isCheckmate": boolean // true if your move results in checkmate
}

Do not include any other text, greetings, or explanations outside of the JSON object.
Provide your response now.
`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    let jsonString = response.text;
    // Clean the response to ensure it's valid JSON
    jsonString = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();

    const aiResponse = JSON.parse(jsonString);
    const move = usiToMove(aiResponse.move, gameState.board);
    
    return {
      move,
      isCheck: aiResponse.isCheck,
      isCheckmate: aiResponse.isCheckmate,
      winner: aiResponse.isCheckmate ? gameState.currentPlayer : null,
    };
  } catch (error) {
    console.error("Error fetching AI move from Gemini:", error);
    console.error("Received text that failed to parse:", (error as any)?.response?.text);
    return null;
  }
}
