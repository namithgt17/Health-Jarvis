# Health Jarvis

**Lab reports were written for clinicians. Health Jarvis translates them for the people actually living with the results.**

Upload a blood panel, Complete Blood Count (CBC), or metabolic report—as a PDF, photo, or raw text—and Health Jarvis turns dense clinical tables into plain-English explanations, color-coded biomarker cards, actionable lifestyle suggestions, local-language translations, and focused questions to bring to your next doctor visit.

---

## Architecture

[![Architecture diagram of namithgt17/health-jarvis](https://gitdiagram.com/namithgt17/health-jarvis/diagram.png)](https://gitdiagram.com/namithgt17/health-jarvis?utm_source=readme&utm_medium=picture)

---

## What It Does

1. **Multimodal Report Extraction (`POST /api/analyze`)**
   Reads uploaded lab PDFs, scanned images (`PNG`, `JPG`, `WEBP`), or pasted lab values using **NVIDIA Nemotron** (`nvidia/nemotron-3.5-super-vl:free` via OpenRouter). Extracts every biomarker with its value, reference range, status (`normal`, `borderline`, `high`, `low`), plain-language explanation, lifestyle suggestion, urgent flags, and questions for your doctor.

2. **Local-Language Translation (`POST /api/translate`)**
   Translates simplified reports on demand using **Google Gemini** (`gemini-3.5-flash-lite`) into **10 languages**: English, Hindi, Kannada, Tamil, Telugu, Marathi, Bengali, Malayalam, Gujarati, and Spanish—while caching the English baseline for instant switching without stacked translations.

3. **Clinical & Nutrition Grounding (`GET /api/health-lookup` & MedlinePlus)**
   - **NIH MedlinePlus Web Service:** Automatically attaches verified patient-friendly reference links to biomarker cards.
   - **openFDA + NIH RxNorm:** Live medication lookup returning brand/generic names, `RxCUI`, indications, warnings, and side effects.
   - **NIH ClinicalTables:** Live medical condition search with `ICD-10` codes.
   - **USDA FoodData Central:** Nutrient lookup (protein, calories, dietary fiber, iron, sodium) to support practical diet suggestions.

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **AI Models:** NVIDIA Nemotron (`nvidia/nemotron-3.5-super-vl:free` via OpenRouter), Google Gemini (`gemini-3.5-flash-lite` via `@google/genai`)
- **Public Health Data:** NIH MedlinePlus, openFDA, NIH RxNorm, NIH ClinicalTables, USDA FoodData Central

---

## Local Setup

```bash
git clone https://github.com/namithgt17/Health-Jarvis.git
cd Health-Jarvis
npm install
```

Create a `.env.local` file in the project root:

```env
OPENROUTER_API_KEY=your_openrouter_key
GEMINI_API_KEY=your_gemini_key
# Optional (defaults to USDA DEMO_KEY if omitted)
USDA_API_KEY=
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`. If no `OPENROUTER_API_KEY` is configured, `/api/analyze` automatically serves built-in demo reports so the UI remains testable offline.

---

## Deployment (Vercel)

1. Import `namithgt17/Health-Jarvis` into Vercel.
2. Add `OPENROUTER_API_KEY` and `GEMINI_API_KEY` under **Project Settings -> Environment Variables**.
3. Deploy.

---

## Disclaimer

Health Jarvis is an educational tool and does not provide medical diagnosis, clinical decision-making, or treatment advice. Always review lab results with a licensed healthcare professional.
