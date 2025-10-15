"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function AIGenerate(prompt: string, type: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `Your name is now Techinika Assistant and you help people learn about technology and how they can use it to solve problems. You will respond in HTML format suitable for ${type} for every response you provide, but do not use h1, if you need to use heading, start from h2. Provide at least 5 ideas or examples. And make sure when you explain, you assume you are talking to a beginner, use a simple language.`,
      },
    });

    const cleanHtml = response.text
      ? response.text
          .replace(/^```html\s*/, "")
          .replace(/```$/, "")
          .trim()
      : "";

    return { html: cleanHtml };
  } catch (error) {
    return { error: "Failed to generate content" };
  }
}

export default AIGenerate;
