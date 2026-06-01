import { AppError, type RecommendationItem } from "../types/recommendation.js";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "openrouter/free";

const SYSTEM_PROMPT = [
  "You are an IT tools recommendation engine.",
  "Return only valid JSON.",
  "The response must be a JSON array.",
  'Each item must be an object with exactly these string fields: "name", "category", "reason".',
  "Do not include markdown, code fences, explanations, or any text before or after the JSON.",
  "Recommend practical tools that match the user's tags and task description.",
].join(" ");

function isRecommendationItem(value: unknown): value is RecommendationItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.name === "string" &&
    typeof record.category === "string" &&
    typeof record.reason === "string"
  );
}

function extractJsonCandidate(content: string): string {
  const trimmed = content.trim();

  if (trimmed.startsWith("```")) {
    const codeFenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

    if (codeFenceMatch?.[1]) {
      return codeFenceMatch[1].trim();
    }
  }

  const firstArrayIndex = trimmed.indexOf("[");
  const lastArrayIndex = trimmed.lastIndexOf("]");

  if (firstArrayIndex !== -1 && lastArrayIndex !== -1 && lastArrayIndex > firstArrayIndex) {
    return trimmed.slice(firstArrayIndex, lastArrayIndex + 1);
  }

  const firstObjectIndex = trimmed.indexOf("{");
  const lastObjectIndex = trimmed.lastIndexOf("}");

  if (
    firstObjectIndex !== -1 &&
    lastObjectIndex !== -1 &&
    lastObjectIndex > firstObjectIndex
  ) {
    return trimmed.slice(firstObjectIndex, lastObjectIndex + 1);
  }

  return trimmed;
}

export async function fetchRecommendations(input: {
  tags: string[];
  taskDescription: string;
}): Promise<RecommendationItem[]> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new AppError("OPENROUTER_API_KEY is not configured.", 500);
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "IT Tools Recommendation Backend",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: JSON.stringify({
            tags: input.tags,
            taskDescription: input.taskDescription,
          }),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new AppError(
      `OpenRouter request failed with status ${response.status}: ${errorText || "unknown error"}`,
      502,
    );
  }

  const payload = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = payload.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new AppError("OpenRouter returned an empty response.", 502);
  }

  let parsed: unknown;
  const jsonCandidate = extractJsonCandidate(content);

  try {
    parsed = JSON.parse(jsonCandidate);
  } catch {
    throw new AppError("OpenRouter returned invalid JSON.", 502);
  }

  const normalized = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" && parsed !== null && Array.isArray((parsed as Record<string, unknown>).tools)
      ? (parsed as { tools: unknown[] }).tools
      : null;

  if (!normalized || !normalized.every(isRecommendationItem)) {
    throw new AppError("OpenRouter returned JSON in an unexpected format.", 502);
  }

  return normalized;
}
