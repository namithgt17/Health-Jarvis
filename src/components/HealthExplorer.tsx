"use client";

import { useState } from "react";
import { Apple, ArrowRight, BookOpen, Loader2, Pill, Search } from "lucide-react";
import { NihLogo, OpenFdaLogo, UsdaLogo } from "@/components/BrandLogos";
import type {
  ConditionMatch,
  DrugInfo,
  FoodNutrientItem,
} from "@/lib/healthApis";

type LookupTab = "drug" | "condition" | "food";

const TAB_CONFIG: Record<
  LookupTab,
  { label: string; placeholder: string; examples: string[]; source: string; dot: string }
> = {
  drug: {
    label: "Medications",
    placeholder: "Search a medicine (e.g. Metformin, Atorvastatin)...",
    examples: ["Metformin", "Atorvastatin", "Ibuprofen"],
    source: "OPENFDA + NIH RXNORM",
    dot: "bg-[#ffc400]",
  },
  condition: {
    label: "Conditions",
    placeholder: "Search a condition (e.g. Anemia, Prediabetes)...",
    examples: ["Anemia", "Prediabetes", "Hypertension"],
    source: "NIH CLINICALTABLES (ICD-10)",
    dot: "bg-[#b78be7]",
  },
  food: {
    label: "Nutrition",
    placeholder: "Search a food for diet planning (e.g. Spinach, Oats)...",
    examples: ["Spinach", "Oats", "Salmon"],
    source: "USDA FOODDATA CENTRAL",
    dot: "bg-[#45b44d]",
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
    <section id="lookup" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-[#d8d5d0] bg-white px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#5c5854]">
            <span className={`h-[5px] w-[5px] rounded-[1px] ${config.dot}`} />
            {config.source}
          </div>
          <h2 className="text-3xl font-normal tracking-[-0.035em] text-[#1d1916] sm:text-[40px] sm:leading-[1.1]">
            Medical &amp; nutrition intelligence.{" "}
            <span className="text-[#89857f]">Verify every term live.</span>
          </h2>
        </div>

        <div className="flex gap-1 rounded-[8px] border border-[#e7e2df] bg-[#f7f6f5] p-1">
          <button
            type="button"
            onClick={() => switchTab("drug")}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] transition ${
              tab === "drug"
                ? "bg-white text-[#1d1916] span-card-shadow"
                : "text-[#5c5854] hover:text-[#1d1916]"
            }`}
          >
            <Pill className="h-3.5 w-3.5" />
            Medications
          </button>
          <button
            type="button"
            onClick={() => switchTab("condition")}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] transition ${
              tab === "condition"
                ? "bg-white text-[#1d1916] span-card-shadow"
                : "text-[#5c5854] hover:text-[#1d1916]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Conditions
          </button>
          <button
            type="button"
            onClick={() => switchTab("food")}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] transition ${
              tab === "food"
                ? "bg-white text-[#1d1916] span-card-shadow"
                : "text-[#5c5854] hover:text-[#1d1916]"
            }`}
          >
            <Apple className="h-3.5 w-3.5" />
            Nutrition
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 span-shell-shadow space-y-4 transition-all duration-300">
        <div className="flex items-center gap-2 border-b border-[#eeedeb] pb-3 font-mono text-[11px] uppercase tracking-[0.05em] text-[#5c5854]">
          {tab === "drug" && <OpenFdaLogo className="h-4 w-4 text-[#0f766e]" />}
          {tab === "condition" && <NihLogo className="h-4 w-4 text-[#1d5bbf]" />}
          {tab === "food" && <UsdaLogo className="h-4 w-4 text-[#39873d]" />}
          <span>Active Data Source: {config.source}</span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch();
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#89857f]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={config.placeholder}
              className="w-full rounded-[6px] border border-[#d9d3cd] bg-[#fcfbfa] py-2.5 pl-10 pr-3.5 text-sm text-[#1d1916] placeholder:text-[#89857f] outline-none focus:border-[#1d1916] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[6px] bg-[#ffc400] px-4 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#1d1916] transition hover:bg-[#f4ca31] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>
                Lookup
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#89857f]">
            Quick queries:
          </span>
          {config.examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setQuery(ex);
                runSearch(ex, tab);
              }}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#e7e2df] bg-[#f7f6f5] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.03em] text-[#322e2b] transition hover:border-[#cdc8c3] hover:bg-[#f2efeb]"
            >
              <span className={`h-[4px] w-[4px] rounded-[1px] ${config.dot}`} />
              {ex}
            </button>
          ))}
        </div>

        {error && (
          <p className="rounded-[6px] border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            {error}
          </p>
        )}

        {!loading && hasSearched && tab === "drug" && (
          drugResult ? (
            <div className="rounded-lg border border-[#eeedeb] bg-[#f7f6f5] p-5 space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-medium tracking-[-0.02em] text-[#1d1916]">
                    {drugResult.brandName}
                  </h3>
                  <p className="font-mono text-xs uppercase text-[#706a64]">
                    {drugResult.genericName}
                  </p>
                </div>
                {drugResult.rxcui && (
                  <span className="rounded-[4px] bg-[#d2c1ea]/40 px-2.5 py-1 font-mono text-[11px] font-medium uppercase text-[#3e2257]">
                    RXCUI: {drugResult.rxcui}
                  </span>
                )}
              </div>
              <div className="grid gap-3 pt-1 sm:grid-cols-3">
                <div className="rounded-md border border-[#eeedeb] bg-white p-3">
                  <p className="mb-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#706a64]">
                    Purpose
                  </p>
                  <p className="text-xs leading-relaxed text-[#322e2b]">
                    {drugResult.purpose}
                  </p>
                </div>
                <div className="rounded-md border border-[#eeedeb] bg-white p-3">
                  <p className="mb-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#755a00]">
                    Warnings
                  </p>
                  <p className="text-xs leading-relaxed text-[#322e2b]">
                    {drugResult.warnings}
                  </p>
                </div>
                <div className="rounded-md border border-[#eeedeb] bg-white p-3">
                  <p className="mb-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#706a64]">
                    Side Effects
                  </p>
                  <p className="text-xs leading-relaxed text-[#322e2b]">
                    {drugResult.adverseReactions}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#5c5854]">
              No FDA label found for that medication. Try a common brand or generic name.
            </p>
          )
        )}

        {!loading && hasSearched && tab === "condition" && (
          conditionResults.length > 0 ? (
            <div className="divide-y divide-[#eeedeb] rounded-lg border border-[#eeedeb] bg-[#f7f6f5]">
              {conditionResults.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="h-[5px] w-[5px] rounded-[1px] bg-[#b78be7]" />
                    <span className="font-medium text-[#1d1916]">{c.name}</span>
                  </div>
                  {c.icd10Code && (
                    <span className="rounded-[4px] border border-[#d8d5d0] bg-white px-2 py-0.5 font-mono text-[11px] text-[#504b46]">
                      ICD-10 · {c.icd10Code}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#5c5854]">No matching conditions found.</p>
          )
        )}

        {!loading && hasSearched && tab === "food" && (
          foodResults.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {foodResults.map((f, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-[#eeedeb] bg-[#f7f6f5] p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-[5px] w-[5px] rounded-[1px] bg-[#45b44d]" />
                    <p className="text-sm font-medium text-[#1d1916]">
                      {f.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {f.nutrients.map((n, j) => (
                      <span
                        key={j}
                        className="rounded-[4px] border border-[#e7e2df] bg-white px-2 py-0.5 font-mono text-[11px] text-[#322e2b]"
                      >
                        {n.name.split(",")[0]}: {n.amount} {n.unit}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#5c5854]">No USDA food items found.</p>
          )
        )}
      </div>
    </section>
  );
}
