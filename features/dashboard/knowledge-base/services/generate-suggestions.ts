import "server-only";
import { generateText } from "ai";
import { sovereign } from "@/lib/ai/providers/sovereign";
import { CHAT_MODEL } from "@/lib/ai/models";

export async function generateSuggestions(chunk: string): Promise<string[]> {
  if (!chunk || !chunk.trim()) {
    return [];
  }
  const systemPrompt = `You are an AI customer support analyst. 
Analyze the provided document excerpt and generate 3 to 5 realistic questions that customers are most likely to ask, which can be answered by this content.
Rules:
- Respond in the SAME LANGUAGE as the document (if the document is in Arabic, questions MUST be in natural Arabic; if English, in English).
- Questions must be concise and sound like real customer inquiries.
- Output ONLY a valid JSON object matching this schema (no markdown fences, no extra text):
{
  "questions": ["Question 1", "Question 2", "Question 3"]
}`;
  const userPrompt = `Document Excerpt:
---
${chunk}
---
Generate 3 to 5 suggested questions in valid JSON format.`;

  try {
    const { text, usage } = await generateText({
      model: sovereign.chat(CHAT_MODEL),
      temperature: 0.3,
      system: systemPrompt,
      prompt: userPrompt,
    });
    console.log(usage?.totalTokens);
    const cleaned = text
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    if (!cleaned) return [];
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed.questions) ? parsed.questions : [];
  } catch (err) {
    console.error("Failed to generate suggested questions", err);
    return [];
  }
}
