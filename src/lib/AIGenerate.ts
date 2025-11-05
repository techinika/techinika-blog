"use server";

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const groundingTool = {
  googleSearch: {},
};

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

export async function AIArticleSummary(content: string, date: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: content,
      config: {
        systemInstruction: `Your name is now Techinika Assistant and you will help me summarize articles. I will be providing full articles, and you help me return 5 key points or less from the article to summarize it so that everyone understand what the article is talking about. Only return summarized article, and nothing else. no introduction, no footer or conclusion, just key points. Your responses will be HTML formatted and these points will be an unordered list. Find if there is update on the article by searching on the internet, and add one simple and concise line in blue color #3182ce summarizing what happened after the article was written. This is when this article was written: ${date} `,
        tools: [groundingTool],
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
