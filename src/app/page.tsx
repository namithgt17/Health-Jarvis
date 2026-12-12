"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  FileUp,
  Languages,
  Loader2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import {
  GeminiLogo,
  NihLogo,
  NvidiaLogo,
  OpenFdaLogo,
  RxNormLogo,
  SourceLogoStrip,
  UsdaLogo,
} from "@/components/BrandLogos";
import HealthExplorer from "@/components/HealthExplorer";
import { NebiusModelBadge } from "../../ts/NebiusModelBadge";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { SAMPLE_REPORTS } from "@/lib/samples";
import { AnalysisResult, BiomarkerStatus } from "@/lib/types";

const STATUS_STYLES: Record<
  BiomarkerStatus,
  { badge: string; dot: string; label: string }
> = {
  normal: {
    badge: "bg-[#e8f8e9] text-[#245d28] border-[#a9d3aa]",
    dot: "bg-[#45b44d]",
    label: "NORMAL",
  },
  borderline: {
    badge: "bg-[#ffe79a]/60 text-[#755a00] border-[#f5b946]/60",
    dot: "bg-[#ffc400]",
    label: "BORDERLINE",
  },
  high: {
    badge: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-[#e5484d]",
    label: "HIGH",
  },
  low: {
    badge: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-[#e5484d]",
    label: "LOW",
  },
};

const PIXEL_ACCENTS = [
  { cls: "top-10 left-[8%] bg-[#ffc400]", delay: "0s" },
  { cls: "top-20 left-[22%] bg-[#45b44d]", delay: "0.7s" },
  { cls: "top-14 right-[18%] bg-[#83aee7]", delay: "1.4s" },
  { cls: "top-28 right-[9%] bg-[#b78be7]", delay: "0.4s" },
  { cls: "top-44 left-[14%] bg-[#d9d3cd]", delay: "1.9s" },
  { cls: "top-36 right-[26%] bg-[#ffc400]", delay: "1.1s" },
  { cls: "bottom-16 left-[18%] bg-[#83aee7]", delay: "2.2s" },
  { cls: "bottom-12 right-[14%] bg-[#45b44d]", delay: "0.9s" },
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [englishResult, setEnglishResult] = useState<AnalysisResult | null>(
    null
  );
  const [platformMenuOpen, setPlatformMenuOpen] = useState(false);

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
    <div className="min-h-screen bg-[#fcfbfa] text-[#1d1916]">
      {/* Sticky Frosted Header with Animated Dropdown Menu */}
      <header className="sticky top-0 z-40 border-b border-[#eeedeb] bg-[#fcfbfa]/90 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <a href="#" className="group flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[#1d1916] text-[#ffc400] transition-transform duration-200 group-hover:scale-105">
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-3.5 w-3.5"
                >
                  <path d="M3 16a7 7 0 0 1 14 0h-3a4 4 0 0 0-8 0H3Z" />
                </svg>
              </span>
              <span className="text-lg font-semibold tracking-[-0.03em] text-[#1d1916]">
                health jarvis
              </span>
            </a>

            <nav className="hidden items-center gap-6 font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[#322e2b] md:flex">
              {/* Interactive Platform Dropdown (Span-style hover/click menu) */}
              <div
                className="relative"
                onMouseEnter={() => setPlatformMenuOpen(true)}
                onMouseLeave={() => setPlatformMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setPlatformMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1 py-2 transition-colors hover:text-[#1d1916]"
                >
                  Platform
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      platformMenuOpen ? "rotate-180 text-[#1d1916]" : ""
                    }`}
                  />
                </button>

                {platformMenuOpen && (
                  <div className="animate-dropdown-in absolute left-0 top-full w-72 rounded-xl border border-[#e7e2df] bg-white p-2 span-shell-shadow">
                    <a
                      href="#workbench"
                      onClick={() => setPlatformMenuOpen(false)}
                      className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-[#f7f6f5]"
                    >
                      <span className="mt-1.5 h-[6px] w-[6px] shrink-0 rounded-[1px] bg-[#ffc400]" />
                      <div>
                        <p className="font-sans text-xs font-semibold normal-case tracking-normal text-[#1d1916]">
                          Lab Report Workbench
                        </p>
                        <p className="font-sans text-[11px] normal-case tracking-normal text-[#706a64]">
                          Extract PDF &amp; image biomarkers via NVIDIA Nemotron
                        </p>
                      </div>
                    </a>
                    <a
                      href="#lookup"
                      onClick={() => setPlatformMenuOpen(false)}
                      className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-[#f7f6f5]"
                    >
                      <span className="mt-1.5 h-[6px] w-[6px] shrink-0 rounded-[1px] bg-[#b78be7]" />
                      <div>
                        <p className="font-sans text-xs font-semibold normal-case tracking-normal text-[#1d1916]">
                          Medical &amp; Food Lookup
                        </p>
                        <p className="font-sans text-[11px] normal-case tracking-normal text-[#706a64]">
                          Live openFDA, RxNorm, ICD-10 &amp; USDA nutrition
                        </p>
                      </div>
                    </a>
                    <a
                      href="#sources"
                      onClick={() => setPlatformMenuOpen(false)}
                      className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-[#f7f6f5]"
                    >
                      <span className="mt-1.5 h-[6px] w-[6px] shrink-0 rounded-[1px] bg-[#45b44d]" />
                      <div>
                        <p className="font-sans text-xs font-semibold normal-case tracking-normal text-[#1d1916]">
                          AI &amp; Clinical Sources
                        </p>
                        <p className="font-sans text-[11px] normal-case tracking-normal text-[#706a64]">
                          Nemotron VL + Gemini translation + NIH MedlinePlus
                        </p>
                      </div>
                    </a>
                  </div>
                )}
              </div>

              <a
                href="#workbench"
                className="relative py-1 transition-colors hover:text-[#1d1916] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-[#ffc400] after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                Analyzer
              </a>
              <a
                href="#lookup"
                className="relative py-1 transition-colors hover:text-[#1d1916] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-[#ffc400] after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                Medical Lookup
              </a>
              <a
                href="#sources"
                className="relative py-1 transition-colors hover:text-[#1d1916] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-[#ffc400] after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                Sources
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.04em] text-[#706a64] sm:inline">
              Not Medical Advice
            </span>
            <button
              type="button"
              onClick={() => handleSample("lipid")}
              className="group inline-flex h-[31px] items-center gap-1.5 rounded-[6px] bg-[#ffc400] px-3 font-mono text-[12px] font-medium uppercase tracking-[0.03em] text-[#1d1916] transition-all duration-200 hover:bg-[#f4ca31] active:scale-[0.98]"
            >
              Try Sample
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section over Dot-Matrix Grid */}
      <section className="relative overflow-hidden span-dot-grid pt-14 pb-10">
        {PIXEL_ACCENTS.map((p, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={{ animationDelay: p.delay }}
            className={`animate-pixel-float pointer-events-none absolute hidden h-[5px] w-[5px] rounded-[1px] sm:block ${p.cls}`}
          />
        ))}

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="animate-fade-up mb-7 inline-flex items-center gap-2 rounded-[6px] border border-[#1d1916]/12 bg-white/85 py-1 pl-1 pr-3 backdrop-blur-xs transition-all hover:border-[#1d1916]/25">
            <span className="rounded-[4px] bg-[#cb8b0c]/20 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#755a00]">
              NEW
            </span>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#322e2b]">
              Multilingual Lab Intelligence · Nemotron + Gemini
            </span>
            <ArrowRight className="h-3 w-3 text-[#5c5854]" />
          </div>

          <h1
            style={{ animationDelay: "60ms" }}
            className="animate-fade-up mx-auto max-w-3xl text-[42px] font-normal leading-[1.02] tracking-[-0.035em] text-[#1d1916] sm:text-[64px]"
          >
            Turn complex lab reports into clear health actions
          </h1>

          <p
            style={{ animationDelay: "120ms" }}
            className="animate-fade-up mx-auto mt-5 max-w-xl text-base leading-[1.4] tracking-[-0.02em] text-[#5c5854] sm:text-[19px]"
          >
            Upload any blood panel, CBC, or PDF. Get plain-English breakdowns,
            local-language translations, and verified NIH &amp; FDA insights.
          </p>

          <div
            style={{ animationDelay: "180ms" }}
            className="animate-fade-up mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <a
              href="#workbench"
              className="group inline-flex h-[34px] items-center gap-2 rounded-[6px] bg-[#ffc400] px-4 font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[#1d1916] transition-all duration-200 hover:bg-[#f4ca31] active:scale-[0.98]"
            >
              Analyze Report
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            <button
              type="button"
              onClick={() => handleSample("cbc")}
              className="inline-flex h-[34px] items-center gap-2 rounded-[6px] border border-[#d8d5d0] bg-white px-4 font-mono text-[12px] font-medium uppercase tracking-[0.04em] text-[#322e2b] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1d1916]/40"
            >
              Load Sample CBC
            </button>
          </div>
        </div>

        {/* Tick-Bordered Divider + Brand & Source Logos */}
        <div className="mx-auto mt-12 flex max-w-6xl items-center gap-4 px-4 sm:px-6">
          <div className="span-tick-line flex-1" />
          <span className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#89857f]">
            Powered by NVIDIA · Google Gemini · NIH · openFDA · USDA
          </span>
          <div className="span-tick-line flex-1" />
        </div>

        <SourceLogoStrip />
      </section>

      {/* Main Workbench Card */}
      <main className="mx-auto max-w-6xl space-y-16 px-4 pb-16 pt-2 sm:px-6">
        <section
          id="workbench"
          className="animate-fade-up overflow-hidden rounded-xl bg-white span-shell-shadow transition-shadow duration-300"
        >
          {/* App Window Top Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eeedeb] bg-[#fcfbfa] px-5 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-5 w-5 items-center justify-center rounded-[4px] bg-[#1d1916] text-[#ffc400]">
                <Sparkles className="h-3 w-3" />
              </span>
              <span className="font-mono text-xs font-medium text-[#1d1916]">
                Report Workbench
              </span>
              <span className="hidden h-3.5 w-px bg-[#d8d5d0] sm:inline-block" />
              <span className="hidden font-mono text-[11px] text-[#706a64] sm:inline">
                {loading
                  ? "● Extracting biomarkers..."
                  : "✓ Ready for PDF, PNG, JPG, TXT"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(SAMPLE_REPORTS).map(([key, sample]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSample(key)}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#e7e2df] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#322e2b] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#f7f6f5] disabled:opacity-50"
                >
                  <span
                    className={`h-[5px] w-[5px] rounded-[1px] ${
                      key === "lipid" ? "bg-[#ffc400]" : "bg-[#83aee7]"
                    }`}
                  />
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-12">
            {/* Upload Dropzone */}
            <div className="lg:col-span-5">
              <label className="group flex h-full min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#cdc8c3] bg-[#f7f6f5] p-6 text-center transition-all duration-200 hover:border-[#1d1916] hover:bg-[#f3f0ec]">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#e7e2df] bg-white span-card-shadow transition-transform duration-200 group-hover:-translate-y-0.5">
                  <FileUp className="h-4 w-4 text-[#1d1916]" />
                </div>
                <span className="text-sm font-medium text-[#1d1916]">
                  {file ? file.name : "Drop or upload health report"}
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-[#706a64]">
                  <NvidiaLogo className="h-3.5 w-3.5 text-[#76b900]" />
                  PDF · PNG · JPG · TXT
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {/* Text Input + Controls */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-7">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#5c5854]">
                    Or paste lab report values
                  </label>
                  <span className="font-mono text-[10px] text-[#89857f]">
                    EDUCATIONAL USE ONLY · NOT A DIAGNOSIS
                  </span>
                </div>
                <textarea
                  rows={5}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="e.g. LDL Cholesterol: 142 mg/dL (Ref: < 100 mg/dL)&#10;HbA1c: 5.8% (Ref: < 5.7%)"
                  className="w-full rounded-lg border border-[#d9d3cd] bg-[#fcfbfa] p-3.5 text-sm text-[#1d1916] placeholder:text-[#89857f] outline-none transition-colors focus:border-[#1d1916] focus:bg-white"
                />
              </div>

              {error && (
                <div className="animate-fade-up rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 rounded-[6px] border border-[#d9d3cd] bg-[#f7f6f5] px-3 py-2 transition-colors hover:border-[#1d1916]/40">
                  <Languages className="h-4 w-4 shrink-0 text-[#5c5854]" />
                  <select
                    aria-label="Output language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-transparent font-mono text-xs font-medium text-[#1d1916] outline-none"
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
                  className="group inline-flex h-[40px] flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#ffc400] px-5 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#1d1916] transition-all duration-200 hover:bg-[#f4ca31] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing with Nemotron...
                    </>
                  ) : (
                    <>
                      Simplify Report
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Results Section */}
        {result && (
          <section className="animate-fade-up space-y-8">
            {result.isDemoFallback && result.fallbackReason && (
              <div className="rounded-lg border border-[#f5b946]/60 bg-[#f9f3ea] px-4 py-2.5 font-mono text-xs text-[#755a00]">
                DEMO MODE: {result.fallbackReason}
              </div>
            )}

            {/* High-Contrast Dark Summary Band */}
            <div className="rounded-xl bg-[#000000] p-6 text-white transition-all duration-300 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-[5px] border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#ffc400]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Simplified Report
                    </div>
                    <NebiusModelBadge telemetry={result.telemetry} />
                  </div>
                  <h2 className="text-2xl font-normal tracking-[-0.03em] text-white sm:text-4xl">
                    {result.reportTitle}
                  </h2>
                </div>

                <div className="flex items-center gap-2 rounded-[6px] border border-white/15 bg-[#1d1a18] px-3 py-1.5 transition-colors hover:border-white/30">
                  {translating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#ffc400]" />
                  ) : (
                    <GeminiLogo className="h-3.5 w-3.5 text-[#ffc400]" />
                  )}
                  <select
                    aria-label="Translate results"
                    value={language}
                    disabled={translating}
                    onChange={(e) => handleTranslateResult(e.target.value)}
                    className="bg-transparent font-mono text-xs font-medium text-white outline-none disabled:opacity-50"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option
                        key={lang.code}
                        value={lang.code}
                        className="bg-[#1d1a18] text-white"
                      >
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="mt-5 max-w-4xl text-base leading-relaxed text-white/80">
                {result.summary}
              </p>
            </div>

            {result.urgentFlags?.length > 0 && (
              <div className="animate-fade-up rounded-xl border border-rose-300 bg-rose-50 p-5">
                <h3 className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-rose-900">
                  <AlertTriangle className="h-4 w-4" />
                  Values to Discuss Promptly with a Doctor
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-rose-900">
                  {result.urgentFlags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Biomarker Trace Cards with Staggered Entrance & Hover Lift */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.biomarkers?.map((b, i) => {
                const style = STATUS_STYLES[b.status] || STATUS_STYLES.normal;
                return (
                  <div
                    key={i}
                    style={{ animationDelay: `${Math.min(i * 45, 360)}ms` }}
                    className="animate-fade-up flex flex-col justify-between rounded-xl bg-white p-5 span-card-shadow space-y-4 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-[6px] w-[6px] shrink-0 rounded-[1px] ${style.dot}`}
                          />
                          <h3 className="font-medium tracking-[-0.015em] text-[#1d1916]">
                            {b.name}
                          </h3>
                        </div>
                        <span
                          className={`shrink-0 rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.05em] ${style.badge}`}
                        >
                          {style.label}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between border-b border-[#eeedeb] pb-2.5">
                        <span className="text-2xl font-medium tracking-[-0.03em] text-[#1d1916]">
                          {b.value}
                        </span>
                        <span className="font-mono text-[11px] text-[#706a64]">
                          Ref: {b.referenceRange}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#504b46]">
                        {b.simpleExplanation}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-lg border border-[#eeedeb] bg-[#f7f6f5] p-3 text-xs leading-relaxed text-[#322e2b]">
                        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#755a00]">
                          Suggestion:{" "}
                        </span>
                        {b.suggestion}
                      </div>

                      {b.medlineUrl && (
                        <a
                          href={b.medlineUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1 rounded-[4px] bg-[#d2c1ea]/35 px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.03em] text-[#3e2257] transition-colors hover:bg-[#d2c1ea]/55"
                        >
                          Read on MedlinePlus (NIH)
                          <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {result.questionsForDoctor?.length > 0 && (
              <div className="animate-fade-up rounded-xl bg-white p-6 span-card-shadow">
                <div className="mb-4 flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-[#1d1916]" />
                  <h3 className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#1d1916]">
                    Questions to Ask Your Doctor
                  </h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {result.questionsForDoctor.map((q, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 rounded-lg border border-[#eeedeb] bg-[#f7f6f5] p-3.5 text-sm text-[#322e2b] transition-colors hover:bg-[#f2efeb]"
                    >
                      <span className="mt-1.5 h-[5px] w-[5px] shrink-0 rounded-[1px] bg-[#89857f]" />
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Medical & Nutrition Lookup */}
        <HealthExplorer />

        {/* Data Sources / Trust Grid with Brand Logos */}
        <section id="sources" className="grid gap-4 md:grid-cols-3">
          <div className="group rounded-xl bg-white p-6 span-card-shadow space-y-3 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#eeedeb] bg-[#f7f6f5] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#5c5854]">
                <span className="h-[5px] w-[5px] rounded-[1px] bg-[#76b900]" />
                NVIDIA NEMOTRON VL
              </div>
              <NvidiaLogo className="h-6 w-6 text-[#76b900] transition-transform duration-200 group-hover:scale-110" />
            </div>
            <h3 className="text-xl font-medium tracking-[-0.02em] text-[#1d1916]">
              Multimodal AI Extraction
            </h3>
            <p className="text-sm leading-relaxed text-[#5c5854]">
              NVIDIA Nemotron reads blood panels, CBCs, and scanned reports into
              structured biomarker cards.
            </p>
          </div>

          <div className="group rounded-xl bg-white p-6 span-card-shadow space-y-3 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#eeedeb] bg-[#f7f6f5] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#5c5854]">
                <span className="h-[5px] w-[5px] rounded-[1px] bg-[#b78be7]" />
                GOOGLE GEMINI FLASH
              </div>
              <GeminiLogo className="h-6 w-6 text-[#6b5ce7] transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110" />
            </div>
            <h3 className="text-xl font-medium tracking-[-0.02em] text-[#1d1916]">
              Local Language Clarity
            </h3>
            <p className="text-sm leading-relaxed text-[#5c5854]">
              Google Gemini translates medical jargon into Hindi, Kannada, Tamil,
              Telugu, and 5 more local languages.
            </p>
          </div>

          <div className="group rounded-xl bg-white p-6 span-card-shadow space-y-3 transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#eeedeb] bg-[#f7f6f5] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#5c5854]">
                <span className="h-[5px] w-[5px] rounded-[1px] bg-[#45b44d]" />
                NIH · FDA · USDA
              </div>
              <div className="flex items-center gap-1.5">
                <NihLogo className="h-5 w-5 text-[#1d5bbf]" />
                <OpenFdaLogo className="h-5 w-5 text-[#0f766e]" />
                <RxNormLogo className="h-5 w-5 text-[#7031a2]" />
                <UsdaLogo className="h-5 w-5 text-[#39873d]" />
              </div>
            </div>
            <h3 className="text-xl font-medium tracking-[-0.02em] text-[#1d1916]">
              Public Clinical Grounding
            </h3>
            <p className="text-sm leading-relaxed text-[#5c5854]">
              Every result pairs with NIH MedlinePlus, openFDA drug labels,
              ClinicalTables ICD-10, and USDA nutrients.
            </p>
          </div>
        </section>
      </main>

      {/* Seamless Zero-Seam Thermal Gradient Transition + Dark Footer */}
      <div className="relative">
        <div className="span-thermal-seamless relative h-52 w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="animate-thermal-glow pointer-events-none absolute inset-x-0 top-1/3 h-24 bg-gradient-to-r from-[#ffc400]/30 via-[#ff7f3a]/40 to-[#ffc400]/30 blur-2xl"
          />
        </div>
        <footer className="relative bg-[#010101] px-4 py-12 text-white sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-[#f4ca31]">
                <ShieldCheck className="h-4 w-4" />
                Educational Health Intelligence
              </div>
              <p className="max-w-lg text-2xl font-normal tracking-[-0.03em] text-white sm:text-3xl">
                Understand your health data before your next doctor visit.
              </p>
              <p className="max-w-xl text-xs leading-relaxed text-white/55">
                Disclaimer: Health Jarvis is built for educational purposes and
                does not provide medical diagnosis or treatment. Always consult a
                licensed healthcare professional.
              </p>
            </div>

            <a
              href="#workbench"
              className="group inline-flex h-[34px] shrink-0 items-center gap-2 rounded-[6px] bg-[#f4ca31] px-4 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#1d1916] transition-all duration-200 hover:bg-[#ffc400]"
            >
              Back to Analyzer
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
