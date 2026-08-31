"use client";

import { useState, useEffect } from "react";
import { Sparkles, Plus, Trash2, Search, ExternalLink, CheckCircle2, AlertCircle, RefreshCw, FileText } from "lucide-react";

interface KnowledgeDocument {
  id: string;
  title: string;
  category: string;
  language: string;
  description?: string;
  sourceUrl?: string;
  sourceName?: string;
  isVerified: boolean;
  vectorStatus: string;
  vectorCount: number;
  rawContent?: string;
  createdAt: string;
}

export default function KnowledgeBasePage() {
  const [docs, setDocs] = useState<KnowledgeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Tester State
  const [testQuery, setTestQuery] = useState("");
  const [testingRAG, setTestingRAG] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  // Form State
  const [form, setForm] = useState({
    title: "",
    category: "gov_services",
    language: "as",
    description: "",
    sourceUrl: "",
    sourceName: "",
    isVerified: true,
    rawContent: "",
  });

  async function fetchDocuments() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (searchTerm) params.set("search", searchTerm);

      const res = await fetch(`/api/v1/admin/knowledge?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setDocs(data.documents || []);
      }
    } catch (err) {
      console.error("Failed to load documents", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, [selectedCategory]);

  async function handleIngest(e: React.FormEvent) {
    e.preventDefault();
    setIngesting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/v1/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Ingestion failed");
      }

      setModalOpen(false);
      setForm({
        title: "",
        category: "gov_services",
        language: "as",
        description: "",
        sourceUrl: "",
        sourceName: "",
        isVerified: true,
        rawContent: "",
      });
      fetchDocuments();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to ingest document");
    } finally {
      setIngesting(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete document "${title}" and purge all its vectors from Pinecone?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/knowledge/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchDocuments();
      } else {
        alert(data.error || "Failed to delete");
      }
    } catch (err) {
      console.error("Delete error", err);
    }
  }

  async function handleRAGTest(e: React.FormEvent) {
    e.preventDefault();
    if (!testQuery.trim()) return;

    setTestingRAG(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/v1/admin/knowledge/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: testQuery }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({ success: false, error: err?.message || "Search failed" });
    } finally {
      setTestingRAG(false);
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg-0 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-accent" />
            Assam Knowledge Base &amp; RAG Engine
          </h1>
          <p className="text-sm text-fg-2 mt-1">
            Verified government schemes, services, culture, and institutional knowledge powered by Pinecone &amp; OpenAI Embeddings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchDocuments()}
            disabled={loading}
            className="px-3 py-2 rounded-md border border-line text-sm text-fg-1 hover:bg-bg-2 flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 rounded-md bg-accent text-bg-0 text-sm font-medium hover:opacity-90 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Ingest New Document
          </button>
        </div>
      </div>

      {/* RAG Search Tester */}
      <div className="bg-bg-1 border border-line rounded-lg p-5">
        <h2 className="text-md font-semibold text-fg-0 flex items-center gap-2">
          <Search className="w-4 h-4 text-accent" />
          RAG Retrieval Playground &amp; Tester
        </h2>
        <p className="text-xs text-fg-3 mt-1">
          Test how your Pinecone vector index retrieves verified documents for user queries in real-time.
        </p>

        <form onSubmit={handleRAGTest} className="mt-4 flex gap-2">
          <input
            type="text"
            value={testQuery}
            onChange={(e) => setTestQuery(e.target.value)}
            placeholder="Ask anything (e.g. 'What documents are needed for Jamabandi mutation?' or 'Orunodoi 3.0 income limit')"
            className="flex-1 px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
          />
          <button
            type="submit"
            disabled={testingRAG || !testQuery.trim()}
            className="px-4 py-2 rounded-md bg-accent text-bg-0 text-sm font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {testingRAG ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Test RAG Retrieval
          </button>
        </form>

        {/* Test Results Display */}
        {testResult && (
          <div className="mt-4 p-4 bg-bg-2 border border-line rounded-md text-sm">
            {!testResult.success ? (
              <div className="text-red-500 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{testResult.error || "Error querying RAG playground"}</span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-fg-3">
                  <span>Index: <strong className="text-fg-1">{testResult.config?.index}</strong></span>
                  <span>Matches Found: <strong className="text-accent">{testResult.result?.rawMatches?.length || 0}</strong></span>
                </div>

                {testResult.result?.citations && testResult.result.citations.length > 0 ? (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-fg-2">Retrieved Citations &amp; Scores</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {testResult.result.rawMatches.map((m: any, i: number) => (
                        <div key={i} className="p-3 bg-bg-3 border border-line rounded-md">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-fg-0 truncate">{m.metadata.title}</span>
                            <span className="px-1.5 py-0.5 rounded bg-accent/20 text-accent text-xs mono">
                              {Math.round(m.score * 100)}% match
                            </span>
                          </div>
                          <p className="text-xs text-fg-3 mt-1 line-clamp-3">{m.metadata.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-fg-3">No matching chunks exceeded the similarity threshold for this query.</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filters and Document Table */}
      <div className="bg-bg-1 border border-line rounded-lg overflow-hidden">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-fg-2" />
            <span className="font-semibold text-fg-0">Indexed Knowledge Documents ({docs.length})</span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 rounded-md border border-line bg-bg-2 text-fg-1 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="gov_services">Government Services</option>
              <option value="schemes">Flagship Schemes</option>
              <option value="tourism">Tourism &amp; Heritage</option>
              <option value="education">Education &amp; Exams</option>
              <option value="business">Business &amp; Commerce</option>
              <option value="culture">Culture &amp; Language</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-fg-3">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
            Loading knowledge documents...
          </div>
        ) : docs.length === 0 ? (
          <div className="p-12 text-center text-fg-3">
            No knowledge documents ingested yet. Click <strong className="text-fg-1">Ingest New Document</strong> above to add your first scheme guidelines.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-bg-2 text-xs text-fg-3 uppercase">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Source Portal</th>
                  <th className="px-4 py-3">Chunks / Vectors</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {docs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-bg-2/50">
                    <td className="px-4 py-3 font-medium text-fg-0">
                      <div className="flex items-center gap-2">
                        {doc.isVerified && <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />}
                        <span>{doc.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-fg-2">
                      <span className="px-2 py-0.5 rounded-md bg-bg-3 text-xs">
                        {doc.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-fg-2">
                      {doc.sourceUrl ? (
                        <a
                          href={doc.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-accent underline flex items-center gap-1"
                        >
                          {doc.sourceName || "Official Portal"}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span>{doc.sourceName || "-"}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-fg-2 mono">
                      {doc.vectorCount} vectors
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-medium ${doc.vectorStatus === "indexed" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"}`}
                      >
                        {doc.vectorStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(doc.id, doc.title)}
                        className="text-fg-3 hover:text-red-500 transition-colors px-2 py-1"
                        title="Delete document and vectors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ingest Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-bg-1 border border-line rounded-lg max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-fg-0">Ingest Assam Knowledge Document</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-fg-3 hover:text-fg-0 text-sm"
              >
                Cancel
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleIngest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-fg-2 mb-1">
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Orunodoi 3.0 Application Guidelines 2024-25"
                  className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-fg-2 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm"
                  >
                    <option value="gov_services">Government Services</option>
                    <option value="schemes">Flagship Schemes</option>
                    <option value="tourism">Tourism &amp; Heritage</option>
                    <option value="education">Education &amp; Exams</option>
                    <option value="business">Business &amp; Commerce</option>
                    <option value="culture">Culture &amp; Language</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-fg-2 mb-1">
                    Primary Language
                  </label>
                  <select
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm"
                  >
                    <option value="as">Assamese (অসমীয়া)</option>
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="bn">Bengali</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-fg-2 mb-1">
                    Official Portal Name
                  </label>
                  <input
                    type="text"
                    value={form.sourceName}
                    onChange={(e) => setForm({ ...form, sourceName: e.target.value })}
                    placeholder="e.g. Sewa Setu Assam"
                    className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-fg-2 mb-1">
                    Official Portal URL
                  </label>
                  <input
                    type="url"
                    value={form.sourceUrl}
                    onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                    placeholder="https://sewasetu.assam.gov.in"
                    className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-fg-2 mb-1">
                  Master Document Content (Markdown / Text) *
                </label>
                <textarea
                  required
                  rows={10}
                  value={form.rawContent}
                  onChange={(e) => setForm({ ...form, rawContent: e.target.value })}
                  placeholder={"# Purpose and Eligibility\nDescribe the scheme criteria, application steps, documents required, or district institutions..."}
                  className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-sm mono focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-line text-fg-1 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ingesting}
                  className="px-4 py-2 rounded-md bg-accent text-bg-0 text-sm font-medium disabled:opacity-50 flex items-center gap-2"
                >
                  {ingesting && <RefreshCw className="w-4 h-4 animate-spin" />}
                  {ingesting ? "Embedding &amp; Indexing..." : "Chunk &amp; Index into Pinecone"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

