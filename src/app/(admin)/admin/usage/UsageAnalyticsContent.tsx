"use client";

import React, { useState, useEffect } from "react";
import { Activity, Cpu, Zap, Clock, Coins, RefreshCw, Filter, Layers, Server } from "lucide-react";

export function UsageAnalyticsContent() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  async function fetchUsage(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("limit", "20");
      if (actionFilter !== "ALL") params.set("action", actionFilter);

      const res = await fetch(`/api/v1/admin/usage?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setData(json);
        setPage(json.page);
      }
    } catch (err) {
      console.error("Failed to load usage data", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsage(1);
  }, [actionFilter]);

  const metrics = data?.metrics || {
    totalTokens: 0,
    inputTokens: 0,
    outputTokens: 0,
    creditsDeducted: 0,
    avgExecutionMs: 0,
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold text-fg-0 tracking-tight flex items-center gap-2">
            <Activity className="w-5 h-5 text-accent" />
            AI Usage &amp; Token Telemetry
          </h1>
          <p className="text-[12px] sm:text-[13px] text-fg-3 mt-0.5">
            Real-time tracking of LLM tokens, execution latencies, and credit consumption across Chat, RAG, and Video Studio.
          </p>
        </div>

        <button
          onClick={() => fetchUsage(page)}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg border border-line bg-bg-1 hover:bg-bg-2 text-[13px] text-fg-1 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-bg-1 border border-line rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-fg-3 mb-2">
            <span className="font-semibold uppercase tracking-wide">Total Tokens Processed</span>
            <div className="w-7 h-7 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
              <Cpu className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-[24px] font-bold text-fg-0 font-mono">
            {metrics.totalTokens.toLocaleString()}
          </div>
          <div className="text-[11px] text-fg-3 mt-1">
            {metrics.inputTokens.toLocaleString()} input · {metrics.outputTokens.toLocaleString()} output
          </div>
        </div>

        <div className="bg-bg-1 border border-line rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-fg-3 mb-2">
            <span className="font-semibold uppercase tracking-wide">Credits Burned</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Coins className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-[24px] font-bold text-fg-0 font-mono">
            {metrics.creditsDeducted.toLocaleString()}
          </div>
          <div className="text-[11px] text-fg-3 mt-1">
            Deducted for chat, OCR &amp; video
          </div>
        </div>

        <div className="bg-bg-1 border border-line rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-fg-3 mb-2">
            <span className="font-semibold uppercase tracking-wide">Avg Execution Time</span>
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-[24px] font-bold text-fg-0 font-mono">
            {metrics.avgExecutionMs} ms
          </div>
          <div className="text-[11px] text-fg-3 mt-1">
            End-to-end LLM &amp; tool latency
          </div>
        </div>

        <div className="bg-bg-1 border border-line rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-fg-3 mb-2">
            <span className="font-semibold uppercase tracking-wide">Logged Operations</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-[24px] font-bold text-fg-0 font-mono">
            {data?.totalCount?.toLocaleString() || "0"}
          </div>
          <div className="text-[11px] text-fg-3 mt-1">
            Total telemetry events
          </div>
        </div>
      </div>

      {/* Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* By Action Type */}
        <div className="bg-bg-1 border border-line rounded-xl p-5">
          <h2 className="text-sm font-semibold text-fg-0 flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-accent" />
            Distribution by Action Type
          </h2>
          {data?.byAction && data.byAction.length > 0 ? (
            <div className="space-y-3">
              {data.byAction.map((a: any, i: number) => {
                const total = data.byAction.reduce((acc: number, cur: any) => acc + cur.count, 0);
                const pct = Math.round((a.count / Math.max(total, 1)) * 100);
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-fg-0 uppercase font-mono">{a.action}</span>
                      <div className="flex items-center gap-2 text-fg-3">
                        <span>{a.count.toLocaleString()} calls</span>
                        <span>·</span>
                        <span className="text-accent font-mono">{a.tokens.toLocaleString()} tokens</span>
                      </div>
                    </div>
                    <div className="w-full bg-bg-3 rounded-full h-2 overflow-hidden">
                      <div className="bg-accent h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-fg-3">No action logs recorded yet.</p>
          )}
        </div>

        {/* By Model */}
        <div className="bg-bg-1 border border-line rounded-xl p-5">
          <h2 className="text-sm font-semibold text-fg-0 flex items-center gap-2 mb-4">
            <Server className="w-4 h-4 text-accent" />
            Token Usage by Model
          </h2>
          {data?.byModel && data.byModel.length > 0 ? (
            <div className="space-y-3">
              {data.byModel.map((m: any, i: number) => {
                const maxTokens = Math.max(...data.byModel.map((x: any) => x.tokens), 1);
                const pct = Math.round((m.tokens / maxTokens) * 100);
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-fg-0 font-mono truncate max-w-[200px]">{m.model}</span>
                      <span className="text-accent font-mono">{m.tokens.toLocaleString()} tokens</span>
                    </div>
                    <div className="w-full bg-bg-3 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-fg-3">No model telemetry recorded yet.</p>
          )}
        </div>
      </div>

      {/* Raw Logs Stream */}
      <div className="bg-bg-1 border border-line rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-line flex items-center justify-between bg-bg-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">
            Recent Telemetry Stream
          </span>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-2.5 py-1 rounded-md border border-line bg-bg-1 text-fg-1 text-xs"
          >
            <option value="ALL">All Actions</option>
            <option value="chat">Chat</option>
            <option value="rag_query">RAG Query</option>
            <option value="doc_ocr">Document OCR</option>
            <option value="video_gen">Video Gen</option>
          </select>
        </div>

        {loading ? (
          <div className="p-12 text-center text-fg-3 text-xs">Loading telemetry logs...</div>
        ) : !data?.logs || data.logs.length === 0 ? (
          <div className="p-12 text-center text-fg-3 text-xs">No telemetry entries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-bg-3/50 border-b border-line text-[10px] uppercase tracking-wider text-fg-3">
                <tr>
                  <th className="px-4 py-2.5">User</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Model</th>
                  <th className="px-4 py-2.5">Tokens (In / Out)</th>
                  <th className="px-4 py-2.5">Credits</th>
                  <th className="px-4 py-2.5">Latency</th>
                  <th className="px-4 py-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-bg-2/50 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-fg-0 truncate max-w-[150px]">
                      {log.user?.email || log.userId}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded bg-bg-3 text-[10px] font-mono uppercase font-semibold text-fg-1">
                        {log.actionType}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-fg-2 font-mono text-[11px]">
                      {log.modelUsed || "default"}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-fg-1">
                      {log.totalTokens.toLocaleString()}{" "}
                      <span className="text-fg-3 text-[10px]">
                        ({log.inputTokens} / {log.outputTokens})
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-amber-400">
                      {log.creditsDeducted > 0 ? `-${log.creditsDeducted}` : "0"}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-fg-2 text-[11px]">
                      {log.executionMs ? `${log.executionMs}ms` : "-"}
                    </td>
                    <td className="px-4 py-2.5 text-fg-3 text-[11px] mono">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data?.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => fetchUsage(page - 1)}
            disabled={page <= 1 || loading}
            className="px-3 py-1 rounded-md border border-line bg-bg-1 text-xs text-fg-2 hover:text-fg-0 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-fg-3 px-2">
            Page {page} of {data.totalPages}
          </span>
          <button
            onClick={() => fetchUsage(page + 1)}
            disabled={page >= data.totalPages || loading}
            className="px-3 py-1 rounded-md border border-line bg-bg-1 text-xs text-fg-2 hover:text-fg-0 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
