export interface DrugInfo {
  query: string;
  brandName: string;
  genericName: string;
  rxcui: string | null;
  purpose: string;
  warnings: string;
  adverseReactions: string;
}

export interface ConditionMatch {
  name: string;
  icd10Code?: string;
}

export interface FoodNutrientItem {
  description: string;
  brandOwner?: string;
  nutrients: { name: string; amount: number; unit: string }[];
}

function truncate(text: unknown, max = 320): string {
  const str = Array.isArray(text) ? String(text[0] ?? "") : String(text ?? "");
  const clean = str.replace(/\s+/g, " ").trim();
  if (!clean) return "Not listed in FDA label.";
  return clean.length > max ? `${clean.slice(0, max)}...` : clean;
}

export async function lookupRxNorm(drugName: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(drugName.trim());
    const res = await fetch(`https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${q}`, {
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const id = data?.idGroup?.rxnormId?.[0];
    return id ? String(id) : null;
  } catch {
    return null;
  }
}

export async function lookupOpenFdaDrug(query: string): Promise<DrugInfo | null> {
  try {
    const q = encodeURIComponent(query.trim());
    const url = `https://api.fda.gov/drug/label.json?search=openfda.brand_name:${q}+OR+openfda.generic_name:${q}&limit=1`;
    const [fdaRes, rxcui] = await Promise.all([
      fetch(url, { signal: AbortSignal.timeout(4000) }),
      lookupRxNorm(query),
    ]);

    if (!fdaRes.ok) return null;
    const data = await fdaRes.json();
    const item = data?.results?.[0];
    if (!item) return null;

    return {
      query,
      brandName: item.openfda?.brand_name?.[0] || query,
      genericName: item.openfda?.generic_name?.[0] || "Unknown generic",
      rxcui,
      purpose: truncate(item.indications_and_usage || item.purpose),
      warnings: truncate(item.warnings || item.boxed_warning),
      adverseReactions: truncate(item.adverse_reactions),
    };
  } catch {
    return null;
  }
}

export async function lookupClinicalConditions(
  query: string
): Promise<ConditionMatch[]> {
  try {
    const q = encodeURIComponent(query.trim());
    const url = `https://clinicaltables.nlm.nih.gov/api/conditions/v3/search?terms=${q}&df=primary_name,icd10cm_codes&maxList=6`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!res.ok) return [];

    const data = await res.json();
    const rows: unknown[][] = Array.isArray(data?.[3]) ? data[3] : [];
    return rows.map((row) => ({
      name: String(row?.[0] ?? ""),
      icd10Code: row?.[1] ? String(row[1]) : undefined,
    }));
  } catch {
    return [];
  }
}

export async function lookupUsdaFoods(
  query: string
): Promise<FoodNutrientItem[]> {
  try {
    const apiKey = process.env.USDA_API_KEY || "DEMO_KEY";
    const q = encodeURIComponent(query.trim());
    const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${apiKey}&query=${q}&pageSize=4`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return [];

    const data = await res.json();
    const foods = Array.isArray(data?.foods) ? data.foods : [];
    const wanted = new Set([
      "Energy",
      "Protein",
      "Fiber, total dietary",
      "Iron, Fe",
      "Sodium, Na",
      "Sugars, total including NLEA",
    ]);

    return foods.map((f: Record<string, unknown>) => {
      const rawNutrients = Array.isArray(f.foodNutrients) ? f.foodNutrients : [];
      const nutrients = rawNutrients
        .filter((n: Record<string, unknown>) =>
          wanted.has(String(n.nutrientName ?? ""))
        )
        .slice(0, 5)
        .map((n: Record<string, unknown>) => ({
          name: String(n.nutrientName ?? ""),
          amount: Number(n.value ?? 0),
          unit: String(n.unitName ?? ""),
        }));

      return {
        description: String(f.description ?? "Food item"),
        brandOwner: f.brandOwner ? String(f.brandOwner) : undefined,
        nutrients,
      };
    });
  } catch {
    return [];
  }
}
