/**
 * Tavily AI Live Web Search Client for Assam AI (Powered by Yumpass).
 * Handles API calls, in-memory LRU caching, response sanitization, and fallback.
 */

import { getSetting } from "@/lib/settings";

export interface SearchCitation {
  title: string;
  url: string;
  domain?: string;
  snippet?: string;
}

export interface TavilySearchOptions {
  query: string;
  maxResults?: number;
  searchDepth?: "basic" | "advanced";
  timeoutMs?: number;
}

export interface TavilySearchResponse {
  query: string;
  answer?: string;
  results: Array<{
    title: string;
    url: string;
    domain: string;
    snippet: string;
  }>;
  citations: SearchCitation[];
  cached?: boolean;
}

// In-Memory LRU Cache with TTL (20 Minutes)
interface CacheEntry {
  data: TavilySearchResponse;
  expiresAt: number;
}

const CACHE_MAX_ENTRIES = 500;
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes
const searchCache = new Map<string, CacheEntry>();

function cleanQueryKey(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

function extractDomain(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "web";
  }
}

function sanitizeSnippet(text: string, maxLen = 350): string {
  if (!text) return "";
  const cleaned = text
    .replace(/(\r\n|\n|\r)/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen) + "..." : cleaned;
}

/**
 * Resolves Tavily API Key from environment or Admin DB settings.
 */
export async function getTavilyApiKey(): Promise<string> {
  if (process.env.TAVILY_API_KEY && process.env.TAVILY_API_KEY.trim().length > 0) {
    return process.env.TAVILY_API_KEY.trim();
  }

  try {
    const dbKey = await getSetting("ai.tavily_api_key", "");
    if (dbKey && dbKey.trim().length > 0) {
      return dbKey.trim();
    }
  } catch {
    // Ignore db setting errors in isolated environments
  }

  return "";
}

/**
 * Check if Web Search is enabled in Admin DB settings or env.
 */
export async function isWebSearchEnabled(): Promise<boolean> {
  try {
    const isEnabled = await getSetting("ai.web_search_enabled", "true");
    return isEnabled !== "false";
  } catch {
    return true;
  }
}

/**
 * Dispatches a search request to Tavily with in-memory caching and resilient timeouts.
 */
export async function searchWithTavily(
  options: TavilySearchOptions
): Promise<TavilySearchResponse> {
  const { query, maxResults = 4, searchDepth = "basic", timeoutMs = 8000 } = options;
  const cacheKey = cleanQueryKey(query) + "__" + maxResults;

  // 1. Check in-memory LRU cache
  const cached = searchCache.get(cacheKey);
  const now = Date.now();
  if (cached && cached.expiresAt > now) {
    return {
      ...cached.data,
      cached: true,
    };
  }

  // 2. Resolve API Key
  const apiKey = await getTavilyApiKey();
  if (!apiKey) {
    return getFallbackResponse(query);
  }

  // 3. Dispatch HTTP request with AbortSignal timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: searchDepth,
        max_results: Math.min(Math.max(maxResults, 1), 6),
        include_answer: true,
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn("Tavily API responded with status", response.status);
      return getFallbackResponse(query);
    }

    const json = await response.json();
    const directAnswer = typeof json.answer === "string" && json.answer.trim().length > 0 ? json.answer.trim() : undefined;
    const rawResults = Array.isArray(json.results) ? json.results : [];

    const results = rawResults.map((r: any) => {
      const url = r.url || "";
      const domain = extractDomain(url);
      const snippet = sanitizeSnippet(r.content || r.snippet || "");
      return {
        title: r.title || "Web Result",
        url,
        domain,
        snippet,
      };
    });

    const citations: SearchCitation[] = results.map((r: { title: string; url: string; domain: string; snippet: string }) => ({
      title: r.title,
      url: r.url,
      domain: r.domain,
      snippet: r.snippet,
    }));

    const resultPayload: TavilySearchResponse = {
      query,
      answer: directAnswer,
      results,
      citations,
      cached: false,
    };

    // 4. Update in-memory LRU cache
    if (searchCache.size >= CACHE_MAX_ENTRIES) {
      const firstKey = searchCache.keys().next().value;
      if (firstKey) searchCache.delete(firstKey);
    }
    searchCache.set(cacheKey, {
      data: resultPayload,
      expiresAt: now + CACHE_TTL_MS,
    });

    return resultPayload;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    console.warn("Tavily search error/timeout:", err instanceof Error ? err.message : err);
    return getFallbackResponse(query);
  }
}

/**
 * Graceful fallback when Tavily is offline, unconfigured, or timed out.
 */
function getFallbackResponse(query: string): TavilySearchResponse {
  const isAssamQuery = /assam|guwahati|apsc|seba|kaziranga|jorhat|tezpur|majuli/i.test(query);

  const fallbackCitations: SearchCitation[] = isAssamQuery
    ? [
        {
          title: "Government of Assam Official Portal",
          url: "https://assam.gov.in",
          domain: "assam.gov.in",
          snippet: "Official web portal for Assam notifications, citizen services, and administrative updates regarding " + query,
        },
        {
          title: "Sewa Setu Assam Single Window Portal",
          url: "https://sewasetu.assam.gov.in",
          domain: "sewasetu.assam.gov.in",
          snippet: "Official public service delivery portal for certificates, revenue, and welfare schemes in Assam.",
        },
      ]
    : [
        {
          title: "Web Information Source",
          url: "https://duckduckgo.com/?q=" + encodeURIComponent(query),
          domain: "duckduckgo.com",
          snippet: "Live search query for " + query,
        },
      ];

  return {
    query,
    results: fallbackCitations.map((c) => ({
      title: c.title,
      url: c.url,
      domain: c.domain || "web",
      snippet: c.snippet || "",
    })),
    citations: fallbackCitations,
    cached: false,
  };
}
