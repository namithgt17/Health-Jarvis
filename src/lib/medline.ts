export async function fetchMedlineLink(
  biomarkerName: string
): Promise<string | null> {
  try {
    const cleanName = biomarkerName.replace(/\(.*?\)/g, "").trim();
    if (!cleanName) return null;

    const query = encodeURIComponent(cleanName);
    const url = `https://wsearch.nlm.nih.gov/ws/query?db=healthTopics&term=${query}&retmax=1&tool=HealthJarvis`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;

    const xml = await res.text();
    const match = xml.match(/<document[^>]*url="([^"]+)"/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}
