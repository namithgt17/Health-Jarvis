"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileUp,
  Languages,
  Loader2,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import HealthExplorer from "@/components/HealthExplorer";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { SAMPLE_REPORTS } from "@/lib/samples";
import { AnalysisResult, BiomarkerStatus } from "@/lib/types";

const STATUS_STYLES: Record<
  BiomarkerStatus,
  { badge: string; border: string; label: string }
> = {
  normal: {
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    border: "border-emerald-200",
    label: "Normal",
  },
  borderline: {
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    border: "border-amber-200",
    label: "Borderline",
  },
  high: {
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    border: "border-rose-200",
    label: "High",
  },
  low: {
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    border: "border-rose-200",
    label: "Low",
  },
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [englishResult, setEnglishResult] = useState<AnalysisResult | null>(null);

  async function analyzeReport(overrideText?: string, overrideFile?: File | null) {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      const targetFile = overrideFile !== undefined ? overrideFile : file;
      const targetText = overrideText !== undefined ? overrideText : rawText;

      if (targetFile) formData.append("file", targetFile);
      if (targetText.trim()) formData.append("text", targetText.trim());
      formData.append("language", language);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze report.");
      }
      setResult(data);
      setEnglishResult(language === "English" ? data : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTranslateResult(targetLanguage: string) {
    setLanguage(targetLanguage);
    if (!result) return;

    if (targetLanguage === "English" && englishResult) {
      setResult(englishResult);
      return;
    }

    setTranslating(true);
    setError(null);
    try {
      const sourceResult = englishResult || result;
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result: sourceResult, language: targetLanguage }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to translate report.");
      }
      setResult(data);
      if (targetLanguage === "English") {
        setEnglishResult(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  }

  function handleSample(key: string) {
    const sample = SAMPLE_REPORTS[key];
    if (!sample) return;
    setFile(null);
    setRawText(sample.rawText);
    analyzeReport(sample.rawText, null);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Health Jarvis</h1>
              <p className="text-xs text-slate-500">
                Plain-English Lab Report Simplifier
              </p>
            </div>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 border border-teal-200">
            Hackathon MVP
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        {/* Medical Disclaimer */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <strong>Not medical advice:</strong> Health Jarvis is for
            educational purposes only and does not replace a licensed doctor.
          </p>
        </div>

        {/* Upload / Input Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Upload or Paste Your Report</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SAMPLE_REPORTS).map(([key, sample]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSample(key)}
                  disabled={loading}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Try: {sample.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-6 text-center transition hover:border-teal-500 hover:bg-teal-50/30">
            <FileUp className="mb-2 h-7 w-7 text-teal-600" />
            <span className="text-sm font-medium text-slate-700">
              {file ? file.name : "Click to upload PDF, PNG, JPG, or TXT"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              NVIDIA Nemotron reads lab PDFs and photos directly
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Or paste lab report text
            </label>
            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="e.g. LDL Cholesterol: 142 mg/dL (Ref: < 100 mg/dL)..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <Languages className="h-4 w-4 text-teal-600 shrink-0" />
              <select
                aria-label="Output language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-700 outline-none"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => analyzeReport()}
              disabled={loading || (!file && !rawText.trim())}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing with Nemotron...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Simplify My Report
                </>
              )}
            </button>
          </div>
        </section>

        {/* Results Dashboard */}
        {result && (
          <section className="space-y-5">
            {result.isDemoFallback && result.fallbackReason && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800">
                <strong>Demo Mode:</strong> {result.fallbackReason}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{result.reportTitle}</h2>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs">
                    {translating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                    ) : (
                      <Languages className="h-3.5 w-3.5 text-teal-600" />
                    )}
                    <select
                      aria-label="Translate results"
                      value={language}
                      disabled={translating}
                      onChange={(e) => handleTranslateResult(e.target.value)}
                      className="bg-transparent font-medium text-slate-700 outline-none disabled:opacity-50"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Simplified
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                {result.summary}
              </p>
            </div>

            {result.urgentFlags?.length > 0 && (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5">
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-rose-900">
                  <AlertTriangle className="h-4 w-4" />
                  Values to Discuss Promptly with a Doctor
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-rose-800">
                  {result.urgentFlags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.biomarkers?.map((b, i) => {
                const style = STATUS_STYLES[b.status] || STATUS_STYLES.normal;
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border ${style.border} bg-white p-5 shadow-sm space-y-2.5`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-slate-900">{b.name}</h3>
                        <p className="text-xs text-slate-500">
                          Ref: {b.referenceRange}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                      >
                        {style.label}
                      </span>
                    </div>
                    <p className="text-xl font-bold text-slate-900">{b.value}</p>
                    <p className="text-sm text-slate-600">{b.simpleExplanation}</p>
                    <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      <span className="font-semibold text-teal-700">
                        Suggestion:{" "}
                      </span>
                      {b.suggestion}
                    </div>
                    {b.medlineUrl && (
                      <a
                        href={b.medlineUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
                      >
                        Read on MedlinePlus (NIH)
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>

            {result.questionsForDoctor?.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-3 flex items-center gap-2 text-base font-semibold">
                  <Stethoscope className="h-5 w-5 text-teal-600" />
                  Questions to Ask Your Doctor
                </h3>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                  {result.questionsForDoctor.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <HealthExplorer />
      </main>
    </div>
  );
}
