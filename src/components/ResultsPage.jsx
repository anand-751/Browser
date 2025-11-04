import { useState, useEffect } from "react";
import "./ResultsPage.css";

export default function ResultsPage({
  query,
  results,
  summary,
  isLoadingSummary,
  onBackToSearch,
  onNewSearch,
}) {
  const [searchInput, setSearchInput] = useState("");
  const [activeUrl, setActiveUrl] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 🕓 Progress bar animation
  useEffect(() => {
    let timer;
    if (isLoading) {
      setProgress(0);
      timer = setInterval(() => {
        setProgress((p) => (p < 90 ? p + 10 : p));
      }, 300);
    } else {
      setProgress(100);
      setTimeout(() => setProgress(0), 400);
    }
    return () => clearInterval(timer);
  }, [isLoading]);

  // 🔍 Handle search from header
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onNewSearch(searchInput);
      setSearchInput("");
    }
  };

  // 🌐 Open result inside internal view
  const handleOpenLink = (url) => {
    if (!url) return;
    if (url.startsWith("http")) {
      setActiveUrl(url);
      setIsLoading(true);
    }
  };

  // 🔙 Go back to search results
  const handleBackToResults = () => setActiveUrl(null);

  // 🧭 Internal WebView / iFrame view
  if (activeUrl) {
    return (
      <div className="browser-view">
        <header className="browser-header">
          <button onClick={handleBackToResults} className="back-button">
            ← Back to Results
          </button>
          <div className="browser-address">{activeUrl}</div>
        </header>

        {/* Progress bar */}
        {isLoading && (
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        )}

        <div className="browser-content">
          {isLoading && (
            <div className="loading-overlay-mini">
              <div className="loading-spinner-mini"></div>
            </div>
          )}

          {window.electronAPI ? (
            <webview
              src={activeUrl}
              style={{ width: "100%", height: "100%" }}
              partition="persist:webview"
              allowpopups="true"
              onDidFinishLoad={() => setIsLoading(false)}
            />
          ) : (
            <iframe
              src={activeUrl}
              style={{ width: "100%", height: "100%", border: "none" }}
              onLoad={() => setIsLoading(false)}
            />
          )}
        </div>
      </div>
    );
  }

  // 🧠 Normal search results mode
  return (
    <div className="results-page">
      <header className="results-header">
        <div className="header-content">
          <div className="logo-small" onClick={onBackToSearch}>
            <span className="logo-ai">AI</span>
            <span className="logo-browser">Browser</span>
          </div>

          <form onSubmit={handleSearchSubmit} className="header-search-form">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search..."
              className="header-search-input"
            />
          </form>
        </div>
      </header>

      <main className="results-main">
        <div className="results-container">
          <div className="search-query">
            Results for: <strong>{query}</strong>
          </div>

          {isLoadingSummary && <p>Generating AI summary...</p>}

          {!isLoadingSummary && summary?.summary && (
            <div className="ai-summary">
              <h4>AI Summary</h4>
              <p>{summary.summary}</p>
            </div>
          )}

          {!results && <p>Searching...</p>}

          {/* 🌍 Results listing */}
          {results?.results?.map((r, i) => (
            <div
              key={i}
              className="result-card"
              onClick={() => handleOpenLink(r.link)}
            >
              <div className="result-display-link">
                {r.displayLink || r.link}
              </div>
              <h3 className="result-title">{r.title}</h3>
              <p className="result-snippet">{r.snippet}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
