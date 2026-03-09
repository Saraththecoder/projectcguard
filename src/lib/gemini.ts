import { GoogleGenAI, Type } from '@google/genai';
import { RiskLevel } from '../context/ScanContext';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GeminiAnalysisResult {
  verdict: RiskLevel;
  confidence: number;
  title: string;
  explanation: string;
  signals: string[];
  scamType: string;
}

export async function analyzeContent(text: string): Promise<GeminiAnalysisResult> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following text or URL:\n\n${text}`,
    config: {
      systemInstruction: `You are an advanced cybersecurity AI specialized in detecting scams, phishing, and malicious content in messages, emails, and URLs.
Analyze the given text or URL and classify its risk level.

Risk Levels:
- "HIGH": Obvious scams, phishing links, urgent requests for money/passwords.
- "MEDIUM": Suspicious but not definitively malicious (e.g., unknown sender asking for non-sensitive info).
- "LOW": Likely safe but contains slight anomalies (e.g., marketing spam).
- "SAFE": Completely safe, legitimate communication.

Respond ONLY with valid JSON in this exact format:
{
  "verdict": "HIGH" | "MEDIUM" | "LOW" | "SAFE",
  "confidence": number (0-100),
  "title": "Short title of the threat (e.g., 'Amazon Gift Card Scam')",
  "explanation": "Detailed explanation of why this was flagged.",
  "signals": ["signal 1", "signal 2"],
  "scamType": "Payment Scam" | "Phishing Link" | "Fake Job Offer" | "Fake Placement Offer" | "Other" | "None"
}`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verdict: {
            type: Type.STRING,
            enum: ['HIGH', 'MEDIUM', 'LOW', 'SAFE'],
          },
          confidence: {
            type: Type.NUMBER,
          },
          title: {
            type: Type.STRING,
          },
          explanation: {
            type: Type.STRING,
          },
          signals: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
            },
          },
          scamType: {
            type: Type.STRING,
            enum: ['Payment Scam', 'Phishing Link', 'Fake Job Offer', 'Fake Placement Offer', 'Other', 'None'],
          },
        },
        required: ['verdict', 'confidence', 'title', 'explanation', 'signals', 'scamType'],
      },
    },
  });

  if (!response.text) {
    throw new Error('No response from AI.');
  }

  return JSON.parse(response.text) as GeminiAnalysisResult;
}
