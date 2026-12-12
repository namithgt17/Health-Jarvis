# Health Jarvis — Hackathon Spec

## Goal
Simplify medical/lab reports into plain English with color-coded biomarkers, lifestyle suggestions, and questions to ask a doctor.

## Folder Ownership (2-Person Team)
- **Person A (UI & Demo):** `src/app/page.tsx`, `src/components/*`
- **Person B (Backend & AI):** `src/app/api/*`, `src/lib/*`

## API Contract: `POST /api/analyze`
Accepts either:
- `multipart/form-data` with a `file` field (PDF, PNG, JPG, TXT) and optional `text` field
- `application/json` with `{ "text": "..." }`

Returns JSON matching `AnalysisResult` (`src/lib/types.ts`):
```json
{
  "reportTitle": "Lipid & Glucose Panel",
  "summary": "Overall results look mostly healthy, with slightly elevated LDL cholesterol.",
  "biomarkers": [
    {
      "name": "LDL Cholesterol",
      "value": "142 mg/dL",
      "referenceRange": "< 100 mg/dL",
      "status": "high",
      "simpleExplanation": "Often called 'bad' cholesterol; higher levels can build up in arteries over time.",
      "suggestion": "Reduce saturated fats, add soluble fiber (oats, beans), and discuss targets with your doctor."
    }
  ],
  "questionsForDoctor": [
    "Should I retest my lipid panel in 3 months?"
  ],
  "urgentFlags": [],
  "isDemoFallback": false
}
```
