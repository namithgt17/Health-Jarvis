import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = body?.result as AnalysisResult | undefined;
    const language =
      typeof body?.language === "string" ? body.language.trim() : "";

    if (!result || !language) {
      return NextResponse.json(
        { error: "Missing report result or target language." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured in .env.local." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const isEnglish = language.toLowerCase() === "english";
    const nameRule = isEnglish
      ? `- each biomarker's "name": use clean English only and remove any non-English text or parenthetical translations`
      : `- each biomarker's "name": keep the English medical name and add the ${language} name in parentheses (e.g. "Hemoglobin (...)"), replacing any previous parenthetical translation`;

    const prompt = `Translate the patient-facing text of this health report JSON into ${language}.
Return ONLY valid JSON with the exact same structure.
Translate ONLY:
- "reportTitle" (${isEnglish ? "clean English only, no non-English text" : `in ${language}`})
- "summary"
${nameRule}
- each biomarker's "simpleExplanation" and "suggestion"
- "questionsForDoctor"
- "urgentFlags"

Do NOT change "value", "referenceRange", "status", "medlineUrl", or "isDemoFallback".
Use natural, warm, everyday ${language} that a patient can easily understand.

Input JSON:
${JSON.stringify(result)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [prompt],
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text?.trim();
    if (!jsonText) {
      return NextResponse.json(
        { error: "Gemini returned an empty translation." },
        { status: 502 }
      );
    }

    const translated = JSON.parse(jsonText) as AnalysisResult;
    return NextResponse.json(translated);
  } catch (error) {
    console.error("Translate error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to translate report.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
