import { GoogleGenAI, Type } from "@google/genai";
import { LinkInsights } from "../types";

// Initialize Gemini
// Note: In this environment, process.env.API_KEY is pre-configured.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartSlug = async (url: string): Promise<{ slug: string; tags: string[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the following URL: "${url}". Generate a short 5-letter alphanumeric slug and 3 relevant one-word tags.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slug: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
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
    return {
      slug: Math.random().toString(36).substring(2, 7),
      tags: ["link", "general"]
    };
  }
};

export const generateUrlInsights = async (url: string): Promise<LinkInsights> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze destination URL: "${url}". Predict virality (0-100), sentiment, safety, summary, and social posts.`,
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
    return {
      viralScore: 50,
      sentiment: 'Neutral',
      predictedCTR: '2.5%',
      reason: 'Analysis unavailable.',
      safetyStatus: 'Safe',
      summary: 'Standard destination content.',
      socialPosts: [
        { platform: 'Twitter', content: `Check this out! ${url} #awesome` }
      ]
    };
  }
};

// Proof of concept for YouTube Thumbnail AI
export const generateThumbnailAI = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `YouTube Thumbnail: ${prompt}, high-contrast, click-bait style, vibrant colors, 4k.` }]
      },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return null;
  }
};
