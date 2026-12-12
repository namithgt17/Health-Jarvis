"use client";

import { useState } from "react";
import { Apple, BookOpen, Loader2, Pill, Search } from "lucide-react";
import type {
  ConditionMatch,
  DrugInfo,
  FoodNutrientItem,
} from "@/lib/healthApis";

type LookupTab = "drug" | "condition" | "food";

const TAB_CONFIG: Record<
  LookupTab,
  { label: string; placeholder: string; examples: string[]; source: string }
> = {
  drug: {
    label: "Medications",
    placeholder: "Search a medicine (e.g. Metformin, Atorvastatin)...",
    examples: ["Metformin", "Atorvastatin", "Ibuprofen"],
    source: "openFDA + NIH RxNorm",
  },
  condition: {
    label: "Conditions",
    placeholder: "Search a condition (e.g. Anemia, Prediabetes)...",
    examples: ["Anemia", "Prediabetes", "Hypertension"],
    source: "NIH ClinicalTables (ICD-10)",
  },
  food: {
    label: "Food & Nutrients",
    placeholder: "Search a food for diet planning (e.g. Spinach, Oats)...",
    examples: ["Spinach", "Oats", "Salmon"],
    source: "USDA FoodData Central",
  },
};

export default function HealthExplorer() {
  const [tab, setTab] = useState<LookupTab>("drug");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drugResult, setDrugResult] = useState<DrugInfo | null | undefined>(
    undefined
  );
  const [conditionResults, setConditionResults] = useState<ConditionMatch[]>(
    []
  );
  const [foodResults, setFoodResults] = useState<FoodNutrientItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  async function runSearch(overrideQuery?: string, overrideTab?: LookupTab) {
    const activeTab = overrideTab || tab;
    const activeQuery = (overrideQuery !== undefined ? overrideQuery : query).trim();
    if (!activeQuery) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await fetch(
        `/api/health-lookup?type=${activeTab}&q=${encodeURIComponent(activeQuery)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lookup failed.");

      if (activeTab === "drug") {
        setDrugResult(data.result ?? null);
      } else if (activeTab === "condition") {
        setConditionResults(data.results || []);
      } else {
        setFoodResults(data.results || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lookup failed.");
    } finally {
      setLoading(false);
    }
  }

  function switchTab(nextTab: LookupTab) {
    setTab(nextTab);
    setQuery("");
    setError(null);
    setHasSearched(false);
  }

  const config = TAB_CONFIG[tab];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">
            Medical &amp; Nutrition Lookup
          </h2>
          <p className="text-xs text-slate-500">
            Live verified data from {config.source}
          </p>
        </div>
        <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchTab("drug")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === "drug"
                ? "bg-white text-teal-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Pill className="h-3.5 w-3.5" />
            Medications
          </button>
          <button
            type="button"
            onClick={() => switchTab("condition")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === "condition"
                ? "bg-white text-teal-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Conditions
          </button>
          <button
            type="button"
            onClick={() => switchTab("food")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === "food"
                ? "bg-white text-teal-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Apple className="h-3.5 w-3.5" />
            Nutrition
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={config.placeholder}
          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Search
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500">Try:</span>
        {config.examples.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              setQuery(ex);
              runSearch(ex, tab);
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100"
          >
            {ex}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {!loading && hasSearched && tab === "drug" && (
        drugResult ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900">
                {drugResult.brandName}{" "}
                <span className="font-normal text-slate-500">
                  ({drugResult.genericName})
                </span>
              </h3>
              {drugResult.rxcui && (
                <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                  RxCUI: {drugResult.rxcui}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-700">
              <strong>Purpose:</strong> {drugResult.purpose}
            </p>
            <p className="text-xs text-slate-700">
              <strong>Warnings:</strong> {drugResult.warnings}
            </p>
            <p className="text-xs text-slate-700">
              <strong>Possible Side Effects:</strong>{" "}
              {drugResult.adverseReactions}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No FDA label found for that medication. Try a common brand or generic name.
          </p>
        )
      )}

      {!loading && hasSearched && tab === "condition" && (
        conditionResults.length > 0 ? (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50">
            {conditionResults.map((c, i) => (
              <li
                key={i}
                className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm"
              >
                <span className="font-medium text-slate-800">{c.name}</span>
                {c.icd10Code && (
                  <span className="rounded-md bg-white px-2 py-0.5 text-xs font-mono text-slate-600 border border-slate-200">
                    ICD-10: {c.icd10Code}
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No matching conditions found.</p>
        )
      )}

      {!loading && hasSearched && tab === "food" && (
        foodResults.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {foodResults.map((f, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {f.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {f.nutrients.map((n, j) => (
                    <span
                      key={j}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-700"
                    >
                      {n.name.split(",")[0]}: {n.amount} {n.unit}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No USDA food items found.</p>
        )
      )}
    </section>
  );
}
