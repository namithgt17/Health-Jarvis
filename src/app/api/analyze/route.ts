import { NextRequest, NextResponse } from "next/server";
import {
  callNemotronJson,
  NEMOTRON_VISION_MODEL,
  OpenRouterContentPart,
} from "@/lib/ai";
import { fetchMedlineLink } from "@/lib/medline";
import { SAMPLE_REPORTS } from "@/lib/samples";
import { AnalysisResult } from "@/lib/types";
import { toNebiusTelemetryJson } from "../../../../ts/badge-helper";
import { completeWithNebius, hasNebiusConfig } from "../../../../ts/nebius";

const SYSTEM_PROMPT = `You are Health Jarvis, an AI medical report simplifier.
Analyze the provided health/lab report and return ONLY valid JSON matching this exact TypeScript shape:
{
  "reportTitle": string,
  "summary": string,
  "biomarkers": [
    {
      "name": string,
      "value": string,
      "referenceRange": string,
      "status": "normal" | "borderline" | "high" | "low",
      "simpleExplanation": string,
      "suggestion": string
    }
  ],
  "questionsForDoctor": string[],
  "urgentFlags": string[]
}

Rules:
- Explain every lab value in warm, plain, jargon-free English.
- Give practical, safe lifestyle/next-step suggestions (diet, sleep, hydration, follow-up testing).
- NEVER diagnose a disease. Frame everything as educational and recommend discussing with a doctor.
- Put any critically abnormal values in "urgentFlags". If none, return [].
- If the input is not a health report, still return valid JSON explaining that in "summary" with empty arrays.`;

function pickFallback(text?: string): AnalysisResult {
  const lower = (text || "").toLowerCase();
  const base =
    lower.includes("hemoglobin") ||
    lower.includes("wbc") ||
    lower.includes("platelet")
      ? SAMPLE_REPORTS.cbc.fallback
      : SAMPLE_REPORTS.lipid.fallback;

  return {
    ...base,
    isDemoFallback: true,
    fallbackReason: "No OPENROUTER_API_KEY found in .env.local — showing demo analysis.",
  };
}

export async function POST(req: NextRequest) {
  let rawText = "";
  let language = "English";
  let filePart: OpenRouterContentPart | null = null;

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const textField = formData.get("text");
      if (typeof textField === "string") rawText = textField.trim();

      const langField = formData.get("language");
      if (typeof langField === "string" && langField.trim()) {
        language = langField.trim();
      }

      const file = formData.get("file");
      if (file instanceof File && file.size > 0) {
        if (file.type === "text/plain") {
          rawText = (await file.text()).trim();
        } else {
          const buffer = Buffer.from(await file.arrayBuffer());
          const mime = file.type || "application/pdf";
          const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;

          if (mime.startsWith("image/")) {
            filePart = { type: "image_url", image_url: { url: dataUrl } };
          } else {
            filePart = {
              type: "file",
              file: { filename: file.name || "report.pdf", file_data: dataUrl },
            };
          }
        }
      }
    } else {
      const body = await req.json();
      rawText = typeof body?.text === "string" ? body.text.trim() : "";
      if (typeof body?.language === "string" && body.language.trim()) {
        language = body.language.trim();
      }
    }

    if (!rawText && !filePart) {
      return NextResponse.json(
        { error: "Please upload a report file or paste report text." },
        { status: 400 }
      );
    }

    if (!hasNebiusConfig() && !process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(pickFallback(rawText));
    }

    const languageInstruction =
      language && language.toLowerCase() !== "english"
        ? `\n- IMPORTANT: Write "reportTitle", "summary", "simpleExplanation", "suggestion", "questionsForDoctor", and "urgentFlags" in natural, patient-friendly ${language}. Keep "status" strictly as one of "normal" | "borderline" | "high" | "low", and keep standard English medical biomarker names (optionally adding the ${language} name in parentheses).`
        : "";

    const content: OpenRouterContentPart[] = [
      { type: "text", text: SYSTEM_PROMPT + languageInstruction },
    ];
    if (filePart) content.push(filePart);
    if (rawText) content.push({ type: "text", text: `Report text:\n${rawText}` });

    let parsed: AnalysisResult;
    let telemetry = null;

    if (hasNebiusConfig()) {
      const nebiusRes = await completeWithNebius(content, {
        temperature: 0.2,
        maxTokens: 1800,
        timeoutMs: 30000,
        responseFormatJson: true,
      });
      const cleaned = nebiusRes.text
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      parsed = JSON.parse(cleaned) as AnalysisResult;
      telemetry = toNebiusTelemetryJson(nebiusRes.telemetry);
    } else {
      parsed = await callNemotronJson<AnalysisResult>({
        model: NEMOTRON_VISION_MODEL,
        content,
      });
    }

    const enrichedBiomarkers = await Promise.all(
      (parsed.biomarkers || []).map(async (b) => ({
        ...b,
        medlineUrl: await fetchMedlineLink(b.name),
      }))
    );

    return NextResponse.json({
      ...parsed,
      biomarkers: enrichedBiomarkers,
      telemetry,
      isDemoFallback: false,
    });
  } catch (error) {
    console.error("Analyze error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to analyze report with NVIDIA Nemotron.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
