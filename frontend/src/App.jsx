import { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
  startResearch,
  getResearchHistory,
  getResearchById,
} from "./services/api";

const SUGGESTIONS = [
  "Best smartphones under ₹30,000",
  "Compare iPhone 17 and Samsung S26",
  "Best laptops for data science",
  "Best wireless headphones for daily use",
];

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "history", label: "Research history", icon: "◷" },
];

function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [researchResult, setResearchResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activeView, setActiveView] = useState("dashboard");

  const reportReady = Boolean(researchResult);
  const sentimentEntries = useMemo(
    () => getSentimentEntries(researchResult?.sentiment),
    [researchResult?.sentiment]
  );

  const handleResearch = async (event) => {
    event.preventDefault();
    const cleanedQuery = query.trim();

    if (cleanedQuery.length < 3 || loading) return;

    setLoading(true);
    setError("");
    setResearchResult(null);
    setActiveView("dashboard");

    try {
      const result = await startResearch(cleanedQuery);
      setResearchResult(result);
      setHistory((previous) => [
        result,
        ...previous.filter((item) => item.id !== result.id),
      ]);
    } catch (requestError) {
      setError(requestError.message || "Research failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    setError("");

    try {
      const data = await getResearchHistory();
      setHistory(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.message || "Unable to load research history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const showHistory = () => {
    setActiveView("history");
    loadHistory();
  };

  const openResearch = async (researchId) => {
    setError("");
    setHistoryLoading(true);

    try {
      const result = await getResearchById(researchId);
      setResearchResult(result);
      setQuery(result.query || "");
      setActiveView("dashboard");
    } catch (requestError) {
      setError(requestError.message || "Unable to load research report.");
    } finally {
      setHistoryLoading(false);
    }
  };

  const newResearch = () => {
    setQuery("");
    setResearchResult(null);
    setError("");
    setActiveView("dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop workspace sidebar */}
        <aside className="flex w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-6">
          <button
            type="button"
            onClick={newResearch}
            className="flex items-center gap-3 rounded-xl text-left"
            aria-label="Product Research home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-200">
              P
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-slate-900">
                Product Research
              </span>
              <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-slate-400">
                INTELLIGENCE WORKSPACE
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={newResearch}
            className="mt-10 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-100 transition hover:bg-indigo-700"
          >
            <span className="text-lg leading-none">＋</span>
            New research
          </button>

          <div className="mt-9">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Workspace
            </p>
            <nav className="space-y-1.5" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.id === "history" ? showHistory : newResearch}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition ${
                      active
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="w-5 text-center text-base">{item.icon}</span>
                    {item.label}
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm text-indigo-600 shadow-sm">
                ✦
              </span>
              <p className="text-xs font-semibold text-slate-800">
                AI research engine
              </p>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-slate-500">
              Research products, understand customer feedback, verify claims,
              and compare options using evidence from the web.
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-3">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-medium text-slate-500">
                Research workspace
              </span>
            </div>
          </div>
        </aside>

        {/* Main desktop canvas */}
        <main className="min-w-0 flex-1">
          <header className="flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-10">
            <div>
              <p className="text-[11px] font-medium text-slate-400">
                Workspace <span className="px-1.5 text-slate-300">/</span>
                <span className="text-slate-500">
                  {activeView === "history" ? "Research history" : "Dashboard"}
                </span>
              </p>
              <h1 className="mt-1 text-[17px] font-semibold tracking-tight text-slate-900">
                {activeView === "history" ? "Research history" : "Product intelligence"}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-medium text-slate-600">
                  AI assistant
                </span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                PR
              </div>
            </div>
          </header>

          {activeView === "dashboard" && (
            <div className="mx-auto max-w-[1240px] px-10 py-10">
              {!reportReady && !loading && (
                <>
                  <section className="rounded-2xl border border-slate-200 bg-white px-10 py-12 shadow-sm">
                    <div className="mx-auto max-w-[790px] text-center">
                      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-1.5 text-[11px] font-semibold text-indigo-700">
                        <span>✦</span>
                        PRODUCT INTELLIGENCE, SIMPLIFIED
                      </div>
                      <h2 className="text-[38px] font-bold leading-[1.16] tracking-[-0.04em] text-slate-950">
                        Make your next purchase
                        <span className="block text-indigo-600">an informed decision.</span>
                      </h2>
                      <p className="mx-auto mt-5 max-w-[650px] text-[14px] leading-7 text-slate-500">
                        Research products across the web, understand customer
                        experiences, verify important claims, and compare your
                        options in one place.
                      </p>

                      <form onSubmit={handleResearch} className="mt-9 text-left">
                        <label
                          htmlFor="product-query"
                          className="mb-2.5 block text-xs font-semibold text-slate-700"
                        >
                          What are you looking to research?
                        </label>
                        <div className="rounded-2xl border border-slate-300 bg-white p-2 shadow-[0_12px_36px_rgba(15,23,42,0.07)] transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-50">
                          <textarea
                            id="product-query"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="e.g. Compare the best noise-cancelling headphones under ₹15,000 for travel..."
                            rows={3}
                            disabled={loading}
                            className="w-full resize-none bg-transparent px-4 py-3 text-[14px] leading-6 text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
                          />
                          <div className="flex items-center justify-between border-t border-slate-100 px-2 pt-2">
                            <span className="px-2 text-[11px] text-slate-400">
                              Be specific about budget, use case, or priorities.
                            </span>
                            <button
                              type="submit"
                              disabled={query.trim().length < 3 || loading}
                              className="rounded-xl bg-indigo-600 px-5 py-3 text-[12px] font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Start research <span className="ml-2">→</span>
                            </button>
                          </div>
                        </div>
                      </form>

                      <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        <span className="h-px w-8 bg-slate-200" />
                        Try an example
                        <span className="h-px w-8 bg-slate-200" />
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-left">
                        {SUGGESTIONS.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => setQuery(suggestion)}
                            className="group flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-[12px] font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700"
                          >
                            <span>{suggestion}</span>
                            <span className="ml-3 text-slate-300 transition group-hover:text-indigo-500">↗</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="mt-8">
                    <div className="mb-4 flex items-end justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-600">
                          Built for better decisions
                        </p>
                        <h3 className="mt-1 text-[17px] font-semibold tracking-tight text-slate-900">
                          From product question to buying clarity
                        </h3>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Your research, organized in one workflow
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <Feature icon="⌕" number="01" title="Web research" description="Collect relevant product details and supporting information from online sources." />
                      <Feature icon="◉" number="02" title="Review intelligence" description="Surface positive feedback, recurring complaints, and customer sentiment." />
                      <Feature icon="✓" number="03" title="Claim verification" description="Check important product claims against the available research evidence." />
                      <Feature icon="⇄" number="04" title="Side-by-side comparison" description="Compare specifications, strengths, weaknesses, and meaningful trade-offs." />
                      <Feature icon="✦" number="05" title="AI recommendation" description="Understand which option best matches your stated needs and priorities." />
                      <Feature icon="▤" number="06" title="Research reports" description="Keep structured reports and revisit previous product research." />
                    </div>
                  </section>
                </>
              )}

              {loading && <LoadingPanel />}

              {error && (
                <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4">
                  <p className="text-[13px] font-semibold text-rose-700">
                    Something went wrong
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-rose-600">{error}</p>
                </div>
              )}

              {researchResult && (
                <ResearchReport
                  result={researchResult}
                  sentimentEntries={sentimentEntries}
                  onNewResearch={newResearch}
                />
              )}
            </div>
          )}

          {activeView === "history" && (
            <div className="mx-auto max-w-[1240px] px-10 py-10">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-600">
                    Your workspace
                  </p>
                  <h2 className="mt-2 text-[26px] font-bold tracking-tight text-slate-950">
                    Research history
                  </h2>
                  <p className="mt-2 text-[13px] text-slate-500">
                    Reopen and review your previously generated product reports.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={newResearch}
                  className="rounded-xl bg-indigo-600 px-4 py-3 text-[12px] font-semibold text-white transition hover:bg-indigo-700"
                >
                  ＋ New research
                </button>
              </div>

              {error && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-[12px] text-rose-700">
                  {error}
                </div>
              )}

              {historyLoading ? (
                <div className="mt-8">
                  <LoadingPanel compact label="Loading your research history..." />
                </div>
              ) : history.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl text-slate-400">
                    ◷
                  </div>
                  <h3 className="mt-4 text-[14px] font-semibold text-slate-800">
                    No research reports yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-[12px] leading-6 text-slate-500">
                    Once you run product research, your reports will be saved here
                    so you can return to them later.
                  </p>
                  <button
                    type="button"
                    onClick={newResearch}
                    className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                  >
                    Start your first research
                  </button>
                </div>
              ) : (
                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="grid grid-cols-[minmax(0,1fr)_130px_190px_110px] gap-4 border-b border-slate-100 bg-slate-50 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    <span>Research query</span>
                    <span>Status</span>
                    <span>Created</span>
                    <span className="text-right">Action</span>
                  </div>
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openResearch(item.id)}
                      className="grid w-full grid-cols-[minmax(0,1fr)_130px_190px_110px] items-center gap-4 border-b border-slate-100 px-6 py-4 text-left transition last:border-b-0 hover:bg-indigo-50/40"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-slate-800">
                          {item.query || "Untitled research"}
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-400">
                          Research ID: {item.id}
                        </span>
                      </span>
                      <StatusPill status={item.status} />
                      <span className="text-[11px] text-slate-500">
                        {item.created_at
                          ? new Date(item.created_at).toLocaleString()
                          : "Date unavailable"}
                      </span>
                      <span className="text-right text-[11px] font-semibold text-indigo-600">
                        View report →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ResearchReport({ result, sentimentEntries, onNewResearch }) {
  const products = Array.isArray(result.products) ? result.products : [];
  const comparison = result.comparison || {};
  const recommendation = result.recommendation || {};
  const factChecks = Array.isArray(result.fact_check) ? result.fact_check : [];
  const sources = collectSources(result.sources, products, factChecks);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-600">
              Product intelligence report
            </span>
            <span className="text-slate-300">•</span>
            <StatusPill status={result.status || "completed"} />
          </div>
          <h2 className="max-w-4xl text-[26px] font-bold leading-tight tracking-tight text-slate-950">
            {result.query || "Research report"}
          </h2>
          <p className="mt-2 text-[11px] text-slate-400">
            Report #{result.id ?? "—"}
            {result.created_at
              ? ` · ${new Date(result.created_at).toLocaleString()}`
              : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => downloadReportPdf(result)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
          >
            ↓ Export report
          </button>
          <button
            type="button"
            onClick={onNewResearch}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-indigo-700"
          >
            ＋ New research
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <MetricCard label="Products identified" value={products.length} detail="From collected sources" icon="▣" />
        <MetricCard label="Claims reviewed" value={factChecks.length} detail="Evidence checks" icon="✓" />
        <MetricCard
          label="AI recommendation"
          value={recommendation.recommended_product || "Not available"}
          detail={recommendation.confidence ? `${recommendation.confidence} confidence` : "No recommendation returned"}
          icon="✦"
          compactValue
        />
        <MetricCard label="Sources collected" value={sources.length} detail="Available references" icon="↗" />
      </div>

      <ReportSection
        number="01"
        title="Executive research summary"
        subtitle="A readable overview of the findings and key buying considerations."
      >
        {result.final_report ? (
          <MarkdownContent content={result.final_report} />
        ) : (
          <EmptyState message="No final research summary was returned." />
        )}
      </ReportSection>

      <ReportSection
        number="02"
        title="Products identified"
        subtitle="Product details extracted from the available research."
        count={products.length}
      >
        {products.length ? (
          <div className="grid grid-cols-2 gap-4">
            {products.map((product, index) => (
              <ProductCard key={`${product.name || "product"}-${index}`} product={product} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState message="No product information was identified in the available sources." />
        )}
      </ReportSection>

      <ReportSection
        number="03"
        title="Product comparison"
        subtitle="Compare the researched options across price, specifications, strengths, and trade-offs."
      >
        {comparison.products?.length ? (
          <ComparisonTable products={comparison.products} dimensions={comparison.comparison_dimensions} />
        ) : (
          <EmptyState message="No structured product comparison is available." />
        )}
        {comparison.comparison_summary && (
          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Comparison overview
            </p>
            <p className="mt-2 text-[12px] leading-6 text-slate-600">
              {comparison.comparison_summary}
            </p>
          </div>
        )}
        <LabeledList title="Important trade-offs" items={comparison.important_tradeoffs} />
      </ReportSection>

      <ReportSection
        number="04"
        title="Customer review intelligence"
        subtitle="Sentiment is grouped by product, matching the backend analysis structure."
        count={sentimentEntries.length}
      >
        {sentimentEntries.length ? (
          <div className="space-y-4">
            {sentimentEntries.map(([productName, sentiment]) => (
              <SentimentCard key={productName} productName={productName} sentiment={sentiment} />
            ))}
          </div>
        ) : (
          <EmptyState message="No customer sentiment analysis is available." />
        )}
      </ReportSection>

      <ReportSection
        number="05"
        title="Product claim verification"
        subtitle="Claims are classified according to the evidence available in the research."
        count={factChecks.length}
      >
        {factChecks.length ? (
          <div className="space-y-3">
            {factChecks.map((claim, index) => (
              <FactCheckCard key={`${claim.claim || "claim"}-${index}`} claim={claim} />
            ))}
          </div>
        ) : (
          <EmptyState message="No product claims were returned for verification." />
        )}
      </ReportSection>

      <ReportSection
        number="06"
        title="AI buying recommendation"
        subtitle="A recommendation based on the user's request and the collected evidence."
      >
        {recommendation.recommended_product ? (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600">
                Recommended option
              </p>
              <span className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-[10px] font-semibold text-indigo-700">
                {recommendation.confidence || "Confidence not specified"} confidence
              </span>
            </div>
            <h3 className="mt-2 text-[22px] font-bold tracking-tight text-slate-950">
              {recommendation.recommended_product}
            </h3>
            <p className="mt-3 max-w-4xl text-[12px] leading-6 text-slate-600">
              {recommendation.recommendation_reason || "No recommendation rationale was provided."}
            </p>
          </div>
        ) : (
          <EmptyState message="A final product recommendation is not available." />
        )}
        <div className="mt-5 grid grid-cols-2 gap-4">
          <LabeledList title="Best suited for" items={recommendation.best_for} />
          <LabeledList title="Alternative products" items={recommendation.alternative_products} />
          <LabeledList title="Buying considerations" items={recommendation.buying_considerations} />
          <LabeledList title="Research limitations" items={recommendation.limitations} />
        </div>
      </ReportSection>

      <ReportSection
        number="07"
        title="Research sources"
        subtitle="Open the original pages used to support the research."
        count={sources.length}
      >
        {sources.length ? (
          <div className="divide-y divide-slate-100">
            {sources.map((source, index) => (
              <div key={`${source.url}-${index}`} className="flex items-start justify-between gap-5 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-slate-800">
                    {source.title || `Research source ${index + 1}`}
                  </p>
                  {source.query && (
                    <p className="mt-1 text-[10px] text-slate-400">
                      Search: {source.query}
                    </p>
                  )}
                  <p className="mt-1 break-all text-[10px] leading-5 text-slate-400">
                    {source.url}
                  </p>
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
                >
                  Open source ↗
                </a>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No source URLs were included in this report." />
        )}
      </ReportSection>

      <div className="flex items-center justify-between border-t border-slate-200 pt-5">
        <p className="text-[10px] text-slate-400">
          Product Research · Evidence-led product intelligence
        </p>
        <button
          type="button"
          onClick={() => downloadReportPdf(result)}
          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Export this report ↓
        </button>
      </div>
    </div>
  );
}

function ReportSection({ number, title, subtitle, count, children }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
      <div className="flex items-start justify-between gap-5 border-b border-slate-100 px-6 py-5">
        <div className="flex min-w-0 items-start gap-4">
          {number && (
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[10px] font-bold text-indigo-600">
              {number}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-[14px] font-bold tracking-tight text-slate-900">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[11px] leading-5 text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
          {count !== undefined && (
            <span className="mt-0.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
              {count}
            </span>
          )}
        </div>
      </div>

      <div className="relative">
        <div
          className={`px-6 py-6 transition-[max-height] duration-300 ease-in-out ${
            expanded ? "max-h-none" : "max-h-[230px] overflow-hidden"
          }`}
        >
          {children}
        </div>

        {!expanded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/95 to-transparent" />
        )}
      </div>

      <div className="flex justify-center border-t border-slate-100 bg-slate-50/70 px-6 py-3">
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-50 hover:text-indigo-800"
        >
          {expanded ? "Show less" : "Expand to view full section"}
          <span className="text-sm leading-none">
            {expanded ? "↑" : "↓"}
          </span>
        </button>
      </div>
    </section>
  );
}

function ProductCard({ product, index }) {
  return (
    <article className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Product {String(index + 1).padStart(2, "0")}
          </p>
          <h4 className="mt-2 text-[14px] font-bold text-slate-900">
            {product.name || "Unnamed product"}
          </h4>
          <p className="mt-1 text-[11px] text-slate-500">
            {product.brand || "Brand not specified"}
          </p>
        </div>
        <span className="rounded-lg bg-slate-50 px-3 py-2 text-[12px] font-bold text-slate-800">
          {product.price || "Price N/A"}
        </span>
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <StructuredData title="Specifications" data={product.specifications} />
        <div className="mt-4">
          <StructuredData title="Key features" data={product.features} />
        </div>
        {Array.isArray(product.source_urls) && product.source_urls.length > 0 && (
          <p className="mt-4 text-[10px] text-slate-400">
            {product.source_urls.length} supporting product source{product.source_urls.length === 1 ? "" : "s"}
          </p>
        )}
      </div>
    </article>
  );
}

function ComparisonTable({ products, dimensions }) {
  const rows = [
    { label: "Price", value: (product) => product.price },
    { label: "Key specifications", value: (product) => product.key_specifications },
    { label: "Strengths", value: (product) => product.strengths },
    { label: "Weaknesses", value: (product) => product.weaknesses },
    { label: "Customer sentiment", value: (product) => product.customer_sentiment },
    { label: "Fact-check status", value: (product) => product.fact_check_status },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <p className="text-[11px] font-bold text-slate-800">Side-by-side evaluation</p>
          <p className="mt-0.5 text-[10px] text-slate-400">
            {products.length} products · {rows.length} comparison criteria
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">
          Research-based
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse text-left">
          <thead>
            <tr className="bg-white">
              <th className="sticky left-0 z-10 w-[175px] border-b border-slate-200 bg-slate-50 px-4 py-4 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Criteria
              </th>
              {products.map((product, index) => (
                <th
                  key={`${product.product_name}-${index}`}
                  className="min-w-[220px] border-b border-l border-slate-200 bg-indigo-50/50 px-4 py-4 align-top"
                >
                  <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-indigo-500">
                    Option {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-1.5 block text-[12px] font-bold leading-5 text-slate-900">
                    {product.product_name || `Product ${index + 1}`}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.label} className={rowIndex % 2 === 0 ? "bg-white" : "bg-slate-50/60"}>
                <th className="sticky left-0 z-[1] border-b border-slate-100 bg-inherit px-4 py-4 text-[10px] font-semibold text-slate-600">
                  {row.label}
                </th>
                {products.map((product, index) => (
                  <td
                    key={`${row.label}-${index}`}
                    className="border-b border-l border-slate-100 px-4 py-4 align-top text-[10px] leading-5 text-slate-600"
                  >
                    <InlineValue value={row.value(product)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {Array.isArray(dimensions) && dimensions.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[10px] leading-5 text-slate-500">
          <span className="font-semibold text-slate-700">Dimensions considered: </span>
          {dimensions.join(" · ")}
        </div>
      )}
    </div>
  );
}

function SentimentCard({ productName, sentiment }) {
  const sentimentLabel = (sentiment?.overall_sentiment || "not available").toLowerCase();
  const sentimentClass =
    sentimentLabel === "positive"
      ? "bg-emerald-50 text-emerald-700"
      : sentimentLabel === "negative"
        ? "bg-rose-50 text-rose-700"
        : "bg-amber-50 text-amber-700";

  return (
    <article className="rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between gap-4">
        <h4 className="text-[13px] font-bold text-slate-900">{productName}</h4>
        <span className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${sentimentClass}`}>
          {sentimentLabel}
        </span>
      </div>
      {sentiment?.review_summary && (
        <p className="mt-3 text-[11px] leading-6 text-slate-600">{sentiment.review_summary}</p>
      )}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <SentimentColumn title="Positive feedback" items={sentiment?.positive_points} tone="positive" />
        <SentimentColumn title="Negative feedback" items={sentiment?.negative_points} tone="negative" />
        <SentimentColumn title="Common complaints" items={sentiment?.common_complaints} tone="neutral" />
      </div>
    </article>
  );
}

function SentimentColumn({ title, items, tone }) {
  const dotClass =
    tone === "positive" ? "bg-emerald-500" : tone === "negative" ? "bg-rose-500" : "bg-amber-500";

  return (
    <div className="rounded-lg bg-slate-50 p-3.5">
      <h5 className="text-[10px] font-bold text-slate-700">{title}</h5>
      {Array.isArray(items) && items.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex gap-2 text-[10px] leading-5 text-slate-600">
              <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
              <span>{formatValue(item)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[10px] text-slate-400">No information available.</p>
      )}
    </div>
  );
}

function FactCheckCard({ claim }) {
  const verdict = (claim.verdict || "insufficient_evidence").toLowerCase();
  const verdictClass =
    verdict === "supported"
      ? "bg-emerald-50 text-emerald-700"
      : verdict === "contradicted"
        ? "bg-rose-50 text-rose-700"
        : "bg-amber-50 text-amber-700";

  return (
    <article className="rounded-xl border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold leading-5 text-slate-800">
            {claim.claim || "Unspecified product claim"}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            {claim.product_name || "Product not specified"}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-wide ${verdictClass}`}>
          {verdict.replaceAll("_", " ")}
        </span>
      </div>
      <p className="mt-3 text-[11px] leading-6 text-slate-600">
        {claim.evidence || "No supporting evidence was provided."}
      </p>
      {Array.isArray(claim.source_urls) && claim.source_urls.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {claim.source_urls.map((url, index) => (
            <a
              key={`${url}-${index}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-medium text-indigo-600 hover:underline"
            >
              Evidence source {index + 1} ↗
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

function MetricCard({ label, value, detail, icon, compactValue = false }) {
  return (
    <div className="min-h-[116px] rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold text-slate-500">{label}</p>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[13px] text-indigo-600">
          {icon}
        </span>
      </div>
      <p className={`mt-3 font-bold tracking-tight text-slate-900 ${compactValue ? "line-clamp-2 break-words text-[13px] leading-5" : "text-[21px]"}`}>
        {value}
      </p>
      <p className="mt-1 text-[10px] text-slate-400">{detail}</p>
    </div>
  );
}

function Feature({ icon, number, title, description }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-200/50">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-lg text-indigo-600">
          {icon}
        </span>
        <span className="text-[10px] font-bold tracking-[0.12em] text-slate-300">{number}</span>
      </div>
      <h4 className="mt-4 text-[12px] font-bold text-slate-800">{title}</h4>
      <p className="mt-2 text-[11px] leading-5 text-slate-500">{description}</p>
    </article>
  );
}

function LoadingPanel({ compact = false, label }) {
  return (
    <div className={`rounded-2xl border border-indigo-100 bg-white text-center shadow-sm ${compact ? "p-8" : "mx-auto mt-2 max-w-3xl p-12"}`}>
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
      <p className="mt-4 text-[13px] font-semibold text-slate-800">
        {label || "Your research is underway"}
      </p>
      <p className="mx-auto mt-2 max-w-md text-[11px] leading-5 text-slate-500">
        Gathering information, analyzing product feedback, checking claims, and preparing your report.
      </p>
    </div>
  );
}

function StatusPill({ status }) {
  const normalized = (status || "unknown").toLowerCase();
  const style =
    normalized === "completed"
      ? "bg-emerald-50 text-emerald-700"
      : normalized === "failed"
        ? "bg-rose-50 text-rose-700"
        : "bg-amber-50 text-amber-700";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold capitalize ${style}`}>
      {normalized}
    </span>
  );
}

function StructuredData({ title, data }) {
  if (data === null || data === undefined || (Array.isArray(data) && data.length === 0)) {
    return null;
  }

  return (
    <div>
      <h5 className="mb-2 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {title}
      </h5>
      <div className="space-y-2">
        {Array.isArray(data) ? (
          data.map((item, index) => (
            <div key={index} className="flex gap-2 text-[11px] leading-5 text-slate-600">
              <span className="mt-0.5 text-indigo-400">•</span>
              <span>{formatValue(item)}</span>
            </div>
          ))
        ) : typeof data === "object" ? (
          Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex items-start justify-between gap-5 border-b border-slate-100 pb-2 text-[11px] last:border-0 last:pb-0">
              <span className="font-medium capitalize text-slate-500">{humanize(key)}</span>
              <span className="max-w-[65%] text-right text-slate-700">{formatValue(value)}</span>
            </div>
          ))
        ) : (
          <p className="text-[11px] leading-5 text-slate-600">{String(data)}</p>
        )}
      </div>
    </div>
  );
}

function LabeledList({ title, items }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <h4 className="text-[11px] font-bold text-slate-800">{title}</h4>
      <ul className="mt-3 space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2 text-[11px] leading-5 text-slate-600">
            <span className="text-indigo-500">•</span>
            <span>{formatValue(item)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function InlineValue({ value }) {
  if (value === null || value === undefined || value === "") {
    return <span className="text-slate-300">Not available</span>;
  }
  if (Array.isArray(value)) {
    return value.length ? (
      <ul className="space-y-1.5">
        {value.map((item, index) => (
          <li key={index} className="flex gap-2">
            <span className="text-indigo-400">•</span>
            <span>{formatValue(item)}</span>
          </li>
        ))}
      </ul>
    ) : <span className="text-slate-300">Not available</span>;
  }
  return <span>{formatValue(value)}</span>;
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-6 text-center text-[11px] text-slate-400">
      {message}
    </div>
  );
}

function MarkdownContent({ content }) {
  const lines = String(content || "").split(/\r?\n/);
  const blocks = [];
  let paragraph = [];
  let listItems = [];
  let tableLines = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: "list", items: listItems });
      listItems = [];
    }
  };
  const flushTable = () => {
    if (tableLines.length) {
      const parsedRows = tableLines
        .filter((line) => !/^\s*\|?\s*:?-{3,}/.test(line))
        .map((line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim()));
      if (parsedRows.length) blocks.push({ type: "table", rows: parsedRows });
      tableLines = [];
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushList();
    flushTable();
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushAll();
      return;
    }

    const isTableLine = line.includes("|") && line.split("|").length >= 3;
    if (isTableLine) {
      flushParagraph();
      flushList();
      tableLines.push(line);
      return;
    }
    if (tableLines.length) flushTable();

    if (/^[-*]\s+/.test(line) || /^\d+[.)]\s+/.test(line)) {
      flushParagraph();
      listItems.push(line.replace(/^([-*]|\d+[.)])\s+/, ""));
      return;
    }
    flushList();

    if (/^#{1,3}\s+/.test(line)) {
      flushParagraph();
      blocks.push({
        type: "heading",
        level: Math.min(line.match(/^#+/)[0].length, 3),
        text: line.replace(/^#{1,3}\s+/, ""),
        key: index,
      });
    } else if (/^>\s?/.test(line)) {
      flushParagraph();
      blocks.push({ type: "quote", text: line.replace(/^>\s?/, ""), key: index });
    } else {
      paragraph.push(line);
    }
  });
  flushAll();

  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        if (block.type === "list") {
          return (
            <ul key={`list-${index}`} className="space-y-2 rounded-xl bg-slate-50 px-4 py-3">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-2 text-[12px] leading-6 text-slate-600">
                  <span className="mt-0.5 font-bold text-indigo-500">•</span>
                  <span>{formatInlineMarkdown(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "table") {
          const [header = [], ...body] = block.rows;
          return (
            <div key={`table-${index}`} className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50">
                    {header.map((cell, cellIndex) => (
                      <th key={cellIndex} className="border-b border-slate-200 px-4 py-3 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                        {formatInlineMarkdown(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((row, rowIndex) => (
                    <tr key={rowIndex} className="even:bg-slate-50/60">
                      {header.map((_, cellIndex) => (
                        <td key={cellIndex} className="border-b border-slate-100 px-4 py-3 text-[11px] leading-5 text-slate-600">
                          {formatInlineMarkdown(row[cellIndex] || "—")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.type === "heading") {
          const HeadingTag = block.level === 1 ? "h3" : block.level === 2 ? "h4" : "h5";
          return (
            <HeadingTag key={block.key} className="border-b border-slate-100 pb-2 pt-2 text-[13px] font-bold text-slate-900">
              {formatInlineMarkdown(block.text)}
            </HeadingTag>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote key={block.key} className="rounded-r-lg border-l-[3px] border-indigo-300 bg-indigo-50/60 px-4 py-3 text-[12px] italic leading-6 text-slate-600">
              {formatInlineMarkdown(block.text)}
            </blockquote>
          );
        }
        return (
          <p key={block.key} className="text-[12px] leading-7 text-slate-600">
            {formatInlineMarkdown(block.text)}
          </p>
        );
      })}
    </div>
  );
}

function formatInlineMarkdown(value) {
  const text = String(value ?? "");
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold text-slate-800">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function getSentimentEntries(sentiment) {
  if (!sentiment || typeof sentiment !== "object") return [];
  if (
    Object.hasOwn(sentiment, "overall_sentiment") ||
    Object.hasOwn(sentiment, "review_summary")
  ) {
    return [["Overall product sentiment", sentiment]];
  }
  return Object.entries(sentiment).filter(
    ([, value]) => value && typeof value === "object"
  );
}

function collectSources(reportSources, products, factChecks) {
  const sourceMap = new Map();
  const addSource = (source) => {
    if (!source) return;
    const url = typeof source === "string" ? source : source.url;
    if (!url || typeof url !== "string") return;
    if (!/^https?:\/\//i.test(url)) return;
    const existing = sourceMap.get(url);
    sourceMap.set(url, {
      title: (typeof source === "object" && source.title) || existing?.title || "",
      url,
      query: (typeof source === "object" && source.query) || existing?.query || "",
    });
  };

  if (Array.isArray(reportSources)) reportSources.forEach(addSource);
  if (Array.isArray(products)) {
    products.forEach((product) => {
      if (Array.isArray(product.source_urls)) product.source_urls.forEach(addSource);
    });
  }
  if (Array.isArray(factChecks)) {
    factChecks.forEach((claim) => {
      if (Array.isArray(claim.source_urls)) claim.source_urls.forEach(addSource);
    });
  }
  return Array.from(sourceMap.values());
}

function downloadReportPdf(result) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (height = 12) => {
    if (y + height > 278) {
      doc.addPage();
      y = 18;
    }
  };

  const addText = (text, options = {}) => {
    const {
      size = 9,
      bold = false,
      color = [71, 85, 105],
      gap = 2,
      maxWidth = contentWidth,
    } = options;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const wrapped = doc.splitTextToSize(String(text ?? ""), maxWidth);
    const height = wrapped.length * (size * 0.45) + gap;
    ensureSpace(height);
    doc.text(wrapped, margin, y);
    y += height;
  };

  const addHeading = (title, subtitle) => {
    ensureSpace(18);
    y += 3;
    doc.setFillColor(238, 242, 255);
    doc.roundedRect(margin, y - 5, 4, 9, 1, 1, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(30, 41, 59);
    doc.text(title, margin + 8, y + 1);
    y += 7;
    if (subtitle) addText(subtitle, { size: 8, color: [120, 132, 150], gap: 3 });
  };

  const addBulletLines = (items) => {
    if (!Array.isArray(items) || !items.length) {
      addText("Not available", { size: 8, color: [148, 163, 184] });
      return;
    }
    items.forEach((item) => addText(`• ${formatValue(item)}`, { size: 8, gap: 1 }));
  };

  const addTable = (head, body, options = {}) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body,
      margin: { left: margin, right: margin },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: options.fontSize || 7,
        cellPadding: 2.5,
        textColor: [71, 85, 105],
        lineColor: [226, 232, 240],
        lineWidth: 0.15,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [238, 242, 255],
        textColor: [55, 48, 163],
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      ...options,
    });
    y = doc.lastAutoTable.finalY + 5;
  };

  // Header
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(margin, y - 6, 9, 9, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text("Product Research Report", margin + 14, y);
  y += 8;
  addText(result.query || "Product research", { size: 11, bold: true, color: [51, 65, 85], gap: 2 });
  addText(
    `Report #${result.id ?? "N/A"}  |  Status: ${result.status || "N/A"}  |  ${result.created_at ? new Date(result.created_at).toLocaleString() : "Date unavailable"}`,
    { size: 7, color: [148, 163, 184], gap: 5 }
  );

  // Executive summary
  addHeading("Executive research summary");
  addText(result.final_report || "No final report available.", { size: 8, gap: 4 });

  // Products
  addHeading("Products identified");
  const products = Array.isArray(result.products) ? result.products : [];
  if (products.length) {
    addTable(
      ["Product", "Brand", "Price", "Specifications", "Features"],
      products.map((product) => [
        product.name || "Unnamed",
        product.brand || "Not specified",
        product.price || "Not available",
        formatValue(product.specifications),
        formatValue(product.features),
      ])
    );
  } else {
    addText("No product information available.");
  }

  // Comparison
  const comparison = result.comparison || {};
  addHeading("Product comparison", comparison.comparison_summary || "");
  const comparisonProducts = comparison.products || [];
  if (comparisonProducts.length) {
    addTable(
      ["Comparison criteria", ...comparisonProducts.map((p) => p.product_name || "Product")],
      [
        ["Price", ...comparisonProducts.map((p) => p.price || "N/A")],
        ["Key specifications", ...comparisonProducts.map((p) => formatValue(p.key_specifications))],
        ["Strengths", ...comparisonProducts.map((p) => formatValue(p.strengths))],
        ["Weaknesses", ...comparisonProducts.map((p) => formatValue(p.weaknesses))],
        ["Customer sentiment", ...comparisonProducts.map((p) => p.customer_sentiment || "N/A")],
        ["Fact-check status", ...comparisonProducts.map((p) => p.fact_check_status || "N/A")],
      ],
      { styles: { fontSize: 6.5, cellPadding: 2 } }
    );
  } else {
    addText("No structured comparison available.");
  }
  if (comparison.important_tradeoffs?.length) {
    addText("Important trade-offs", { size: 9, bold: true, color: [51, 65, 85] });
    addBulletLines(comparison.important_tradeoffs);
  }

  // Sentiment
  addHeading("Customer review intelligence");
  getSentimentEntries(result.sentiment).forEach(([productName, sentiment]) => {
    addText(productName, { size: 9, bold: true, color: [51, 65, 85] });
    addText(`Overall sentiment: ${sentiment.overall_sentiment || "N/A"}`, { size: 8, bold: true });
    if (sentiment.review_summary) addText(sentiment.review_summary, { size: 8 });
    addText("Positive feedback", { size: 8, bold: true });
    addBulletLines(sentiment.positive_points);
    addText("Negative feedback", { size: 8, bold: true });
    addBulletLines(sentiment.negative_points);
    addText("Common complaints", { size: 8, bold: true });
    addBulletLines(sentiment.common_complaints);
  });

  // Fact checks
  addHeading("Product claim verification");
  const factChecks = result.fact_check || [];
  if (factChecks.length) {
    addTable(
      ["Product", "Claim", "Verdict", "Evidence"],
      factChecks.map((item) => [
        item.product_name || "N/A",
        item.claim || "N/A",
        (item.verdict || "N/A").replaceAll("_", " "),
        item.evidence || "No evidence supplied",
      ]),
      { styles: { fontSize: 6.5, cellPadding: 2 } }
    );
  } else {
    addText("No fact-check results available.");
  }

  // Recommendation
  const recommendation = result.recommendation || {};
  addHeading("AI buying recommendation");
  addText(`Recommended product: ${recommendation.recommended_product || "Not available"}`, {
    size: 10, bold: true, color: [55, 48, 163], gap: 3,
  });
  addText(`Confidence: ${recommendation.confidence || "Not specified"}`, { size: 8, bold: true });
  addText(recommendation.recommendation_reason || "No recommendation rationale available.", { size: 8 });
  [
    ["Best suited for", recommendation.best_for],
    ["Alternative products", recommendation.alternative_products],
    ["Buying considerations", recommendation.buying_considerations],
    ["Research limitations", recommendation.limitations],
  ].forEach(([title, items]) => {
    addText(title, { size: 8, bold: true, color: [51, 65, 85] });
    addBulletLines(items);
  });

  // Sources
  addHeading("Research sources");
  const sources = collectSources(result.sources, products, factChecks);
  if (sources.length) {
    sources.forEach((source, index) => {
      addText(`${index + 1}. ${source.title || source.url}`, { size: 7, bold: true });
      addText(source.url, { size: 7, color: [79, 70, 229], gap: 2 });
    });
  } else {
    addText("No source URLs were included in this report.");
  }

  // Footer and page numbers
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text("Product Research · Evidence-led product intelligence", margin, 289);
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, 289, { align: "right" });
  }

  const safeName = (result.query || "product-research")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "product-research";
  doc.save(`${safeName}-report.pdf`);
}

function toMarkdownValue(value) {
  if (value === null || value === undefined || value === "") return "Not available";
  if (Array.isArray(value)) return value.length ? value.map((item) => `\n  - ${formatValue(item)}`).join("") : "Not available";
  if (typeof value === "object") {
    return Object.entries(value).map(([key, item]) => `\n  - ${humanize(key)}: ${formatValue(item)}`).join("") || "Not available";
  }
  return String(value);
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "Not available";
  if (Array.isArray(value)) return value.length ? value.map(formatValue).join(", ") : "Not available";
  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `${humanize(key)}: ${formatValue(item)}`)
      .join(" · ");
  }
  return String(value);
}

function humanize(value) {
  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function capitalize(value) {
  return String(value || "").charAt(0).toUpperCase() + String(value || "").slice(1);
}

export default App;
