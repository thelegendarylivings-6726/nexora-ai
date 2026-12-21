export const runtime = "nodejs";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  const requested = Number(searchParams.get("limit") || 10);
  const limit = Number.isFinite(requested) ? Math.max(1, Math.min(10, Math.floor(requested))) : 10;

  if (query.length < 2 || query.length > 120) {
    return Response.json({ error: "Provide q with 2–120 characters." }, { status: 400 });
  }

  try {
    const url = new URL("https://api.github.com/search/repositories");
    url.searchParams.set("q", query);
    url.searchParams.set("sort", "stars");
    url.searchParams.set("order", "desc");
    url.searchParams.set("per_page", String(limit));

    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "NEXORA-AI-Software-Research"
      },
      signal: AbortSignal.timeout(8000),
      cache: "no-store"
    });

    if (response.status === 403 || response.status === 429) {
      return Response.json({ error: "GitHub public search rate limit reached. Try again later.", provider: "GitHub public API" }, { status: 429 });
    }
    if (!response.ok) {
      return Response.json({ error: "Public GitHub search is temporarily unavailable.", providerStatus: response.status }, { status: 502 });
    }

    const payload = await response.json();
    const items = (payload.items || []).map((item) => ({
      name: item.full_name,
      description: item.description || "",
      url: item.html_url,
      stars: item.stargazers_count,
      language: item.language,
      topics: item.topics || [],
      license: item.license?.spdx_id || "Not specified",
      lastUpdated: item.updated_at,
      source: "GitHub public repository"
    }));

    return Response.json({
      status: "ok",
      query,
      totalMatched: payload.total_count || 0,
      returned: items.length,
      results: items,
      limitations: [
        "This endpoint searches public GitHub repositories only; it is not a global SaaS/company search.",
        "Stars and repository metadata do not prove product quality, revenue, customer demand or business model.",
        "No private repositories or private user data are accessed.",
        "GitHub applies unauthenticated search rate limits."
      ]
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return Response.json({ error: timedOut ? "GitHub search timed out. Try again." : "Unable to reach GitHub public search." }, { status: 502 });
  }
}
