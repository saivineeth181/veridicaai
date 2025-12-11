
import { GoogleGenAI, Type } from "@google/genai";
import { LinkInsights } from "../types";

// Initialize Gemini
// Note: In a real production app, you might want to proxy this through a backend to hide the key,
// but for this frontend-only demo, we access process.env.API_KEY directly as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartSlug = async (url: string): Promise<{ slug: string; tags: string[] }> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Analyze the following URL: "${url}".
      I need a short, catchy 5-letter alphanumeric slug for a URL shortener.
      Also, provide 3 short relevant tags (one word each) describing the content of the URL.
      Return the result in JSON format.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slug: {
              type: Type.STRING,
              description: "A unique 5-letter alphanumeric slug",
            },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 relevant tags",
            },
          },
          required: ["slug", "tags"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback if API fails or key is missing
    return {
      slug: Math.random().toString(36).substring(2, 7),
      tags: ["link", "general", "new"]
    };
  }
};

export const generateUrlInsights = async (url: string): Promise<LinkInsights> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Analyze the destination URL: "${url}".
      Provide a JSON object with the following insights for a link shortener dashboard:
      1. viralScore: Integer (0-100) predicting mass appeal.
      2. sentiment: One of 'Positive', 'Negative', 'Neutral', 'Urgent', 'Exciting'.
      3. predictedCTR: String estimation (e.g., "High (5%)", "Medium (2%)").
      4. reason: A short sentence explaining the score.
      5. safetyStatus: One of 'Safe', 'Suspicious', 'Malicious' (infer from domain reputation and URL structure).
      6. summary: A 2-sentence summary of what the user will find at this link.
      7. socialPosts: An array of 3 objects with 'platform' (Twitter, LinkedIn, Instagram) and 'content' (the post text with hashtags).
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                viralScore: { type: Type.INTEGER },
                sentiment: { type: Type.STRING, enum: ['Positive', 'Negative', 'Neutral', 'Urgent', 'Exciting'] },
                predictedCTR: { type: Type.STRING },
                reason: { type: Type.STRING },
                safetyStatus: { type: Type.STRING, enum: ['Safe', 'Suspicious', 'Malicious'] },
                summary: { type: Type.STRING },
                socialPosts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      platform: { type: Type.STRING, enum: ['Twitter', 'LinkedIn', 'Instagram'] },
                      content: { type: Type.STRING }
                    }
                  }
                }
            },
            required: ["viralScore", "sentiment", "predictedCTR", "reason", "safetyStatus", "summary", "socialPosts"]
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    throw new Error("No insight response");
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return {
        viralScore: 50,
        sentiment: 'Neutral',
        predictedCTR: 'Unknown',
        reason: 'Could not analyze URL content deeply at this time.',
        safetyStatus: 'Safe',
        summary: 'Content analysis unavailable.',
        socialPosts: []
    };
  }
};
