import { NextRequest, NextResponse } from "next/server";
import {
  lookupClinicalConditions,
  lookupOpenFdaDrug,
  lookupUsdaFoods,
} from "@/lib/healthApis";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "drug";
  const q = (searchParams.get("q") || "").trim();

  if (!q) {
    return NextResponse.json(
      { error: "Please enter a search term." },
      { status: 400 }
    );
  }

  if (type === "drug") {
    const drug = await lookupOpenFdaDrug(q);
    return NextResponse.json({ type, result: drug });
  }

  if (type === "condition") {
    const conditions = await lookupClinicalConditions(q);
    return NextResponse.json({ type, results: conditions });
  }

  if (type === "food") {
    const foods = await lookupUsdaFoods(q);
    return NextResponse.json({ type, results: foods });
  }

  return NextResponse.json(
    { error: "Invalid lookup type. Use drug, condition, or food." },
    { status: 400 }
  );
}
