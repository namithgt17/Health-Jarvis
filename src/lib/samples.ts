import { AnalysisResult } from "./types";

export const SAMPLE_REPORTS: Record<string, { label: string; rawText: string; fallback: AnalysisResult }> = {
  lipid: {
    label: "Lipid & Glucose Panel",
    rawText: `LAB REPORT - METABOLIC & LIPID PANEL
Total Cholesterol: 218 mg/dL (Ref: < 200 mg/dL)
LDL Cholesterol: 142 mg/dL (Ref: < 100 mg/dL)
HDL Cholesterol: 52 mg/dL (Ref: > 40 mg/dL)
Triglycerides: 130 mg/dL (Ref: < 150 mg/dL)
Fasting Glucose: 104 mg/dL (Ref: 70 - 99 mg/dL)
HbA1c: 5.8% (Ref: < 5.7%)`,
    fallback: {
      reportTitle: "Lipid & Glucose Panel",
      summary:
        "Most markers are in a manageable range, but your LDL cholesterol is elevated and your fasting glucose/HbA1c sit in the borderline (prediabetes) range.",
      biomarkers: [
        {
          name: "LDL Cholesterol",
          value: "142 mg/dL",
          referenceRange: "< 100 mg/dL",
          status: "high",
          simpleExplanation:
            "Often called 'bad' cholesterol because excess amounts can slowly build up in artery walls.",
          suggestion:
            "Cut back on fried/fatty meats and add soluble fiber like oats, beans, and chia seeds.",
        },
        {
          name: "HbA1c",
          value: "5.8%",
          referenceRange: "< 5.7%",
          status: "borderline",
          simpleExplanation:
            "Shows your average blood sugar over the past 2–3 months. 5.7%–6.4% is considered borderline/prediabetic.",
          suggestion:
            "Pair carbs with protein/fiber, reduce sugary drinks, and aim for a 15-minute walk after meals.",
        },
        {
          name: "Fasting Glucose",
          value: "104 mg/dL",
          referenceRange: "70 - 99 mg/dL",
          status: "borderline",
          simpleExplanation:
            "Your blood sugar after an overnight fast is slightly above the standard normal cutoff.",
          suggestion:
            "Prioritize consistent sleep and regular movement; retest fasting glucose at your next visit.",
        },
        {
          name: "HDL Cholesterol",
          value: "52 mg/dL",
          referenceRange: "> 40 mg/dL",
          status: "normal",
          simpleExplanation:
            "Known as 'good' cholesterol because it helps clear excess cholesterol from your bloodstream.",
          suggestion:
            "Keep up healthy fats (olive oil, nuts, fatty fish) and regular aerobic exercise.",
        },
        {
          name: "Triglycerides",
          value: "130 mg/dL",
          referenceRange: "< 150 mg/dL",
          status: "normal",
          simpleExplanation:
            "A type of fat in your blood used for energy. Yours is within the healthy range.",
          suggestion:
            "Maintain current habits and limit refined sugars to keep it below 150 mg/dL.",
        },
      ],
      questionsForDoctor: [
        "Should I repeat my lipid panel and HbA1c in 3 to 6 months to track lifestyle changes?",
        "Are dietary and exercise changes enough right now, or do I need further risk screening?",
      ],
      urgentFlags: [],
      isDemoFallback: true,
    },
  },
  cbc: {
    label: "Complete Blood Count (CBC)",
    rawText: `COMPLETE BLOOD COUNT (CBC)
Hemoglobin: 11.1 g/dL (Ref: 12.0 - 15.5 g/dL)
RBC Count: 4.1 million/uL (Ref: 3.9 - 5.1 million/uL)
WBC Count: 6.8 x10^3/uL (Ref: 4.0 - 11.0 x10^3/uL)
Platelets: 245 x10^3/uL (Ref: 150 - 450 x10^3/uL)
MCV: 77 fL (Ref: 80 - 100 fL)`,
    fallback: {
      reportTitle: "Complete Blood Count (CBC)",
      summary:
        "Your white blood cells and platelets look completely normal, while hemoglobin and MCV are mildly low—a common pattern seen with mild iron deficiency.",
      biomarkers: [
        {
          name: "Hemoglobin",
          value: "11.1 g/dL",
          referenceRange: "12.0 - 15.5 g/dL",
          status: "low",
          simpleExplanation:
            "The protein in red blood cells that carries oxygen throughout your body. Slightly low levels can cause tiredness.",
          suggestion:
            "Include iron-rich foods (spinach, lentils, lean meats) paired with Vitamin C to boost absorption.",
        },
        {
          name: "MCV (Mean Corpuscular Volume)",
          value: "77 fL",
          referenceRange: "80 - 100 fL",
          status: "low",
          simpleExplanation:
            "Measures the average size of your red blood cells. Smaller cells often point toward low iron stores.",
          suggestion:
            "Ask your doctor if checking a Ferritin (iron storage) test makes sense before taking supplements.",
        },
        {
          name: "WBC Count",
          value: "6.8 x10^3/uL",
          referenceRange: "4.0 - 11.0 x10^3/uL",
          status: "normal",
          simpleExplanation:
            "White blood cells fight infection. Your count is right in the middle of the healthy range.",
          suggestion: "No action needed—keep up normal healthy habits.",
        },
        {
          name: "Platelets",
          value: "245 x10^3/uL",
          referenceRange: "150 - 450 x10^3/uL",
          status: "normal",
          simpleExplanation:
            "Platelets help your blood clot properly when you get a cut or bruise.",
          suggestion: "No action needed—healthy clotting range.",
        },
      ],
      questionsForDoctor: [
        "Should we check my serum ferritin and iron levels to confirm if this is iron-deficiency anemia?",
        "Would you recommend an iron supplement, and what dosage?",
      ],
      urgentFlags: [],
      isDemoFallback: true,
    },
  },
};
