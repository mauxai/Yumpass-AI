import { z } from "zod";
import { tool } from "ai";
import { searchWithTavily, isWebSearchEnabled } from "@/lib/search/tavily-client";

export interface SearchResultItem {
  title: string;
  url: string;
  domain?: string;
  snippet: string;
}

const webSearchSchema = z.object({
  query: z
    .string()
    .min(2)
    .describe(
      "A concise, keyword-focused search engine query. Dereference conversational pronouns (e.g. replace 'its exam date' with 'Assam ADRE 2.0 exam date schedule')."
    ),
  numResults: z.number().optional().default(4).describe("Number of results to retrieve (1-5)"),
});

export const webSearchTool = tool({
  description:
    "Performs live web search for current events, latest Assam government notifications, cabinet decisions, exam dates, transportation schedules, market rates, and breaking news.",
  inputSchema: webSearchSchema,
  execute: async ({ query, numResults = 4 }: { query: string; numResults?: number }) => {
    try {
      // 1. Check if web search is enabled globally
      const enabled = await isWebSearchEnabled();
      if (!enabled) {
        return {
          query,
          results: [],
          citations: [],
          message: "Live web search is currently disabled by administrator.",
        };
      }

      // 2. Dispatch to Tavily search engine with caching and timeout handling
      const response = await searchWithTavily({
        query,
        maxResults: numResults,
        searchDepth: "basic",
        timeoutMs: 8000,
      });

      return {
        query: response.query,
        answer: response.answer,
        results: response.results,
        citations: response.citations,
        cached: response.cached ?? false,
      };
    } catch (err: unknown) {
      console.warn("webSearchTool execute error:", err instanceof Error ? err.message : err);
      return {
        query,
        results: [],
        citations: [],
        error: err instanceof Error ? err.message : "Search failed",
      };
    }
  },
});
