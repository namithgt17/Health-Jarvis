import type { NebiusTelemetryJson } from "../../ts/badge-helper";

export type BiomarkerStatus = "normal" | "borderline" | "high" | "low";

export interface Biomarker {
  name: string;
  value: string;
  referenceRange: string;
  status: BiomarkerStatus;
  simpleExplanation: string;
  suggestion: string;
  medlineUrl?: string | null;
}

export interface AnalysisResult {
  reportTitle: string;
  summary: string;
  biomarkers: Biomarker[];
  questionsForDoctor: string[];
  urgentFlags: string[];
  telemetry?: NebiusTelemetryJson | null;
  isDemoFallback?: boolean;
  fallbackReason?: string;
}
