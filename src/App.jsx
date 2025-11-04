// src/App.jsx
import { useState } from 'react';
import SearchPage from './components/SearchPage';
import ResultsPage from './components/ResultsPage';
import './App.css';
import { searchClient, generateSummaryClient } from './apiClient';

function App() {
  const [currentView, setCurrentView] = useState('search');
  const [searchResults, setSearchResults] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = async (searchQuery) => {
    setQuery(searchQuery);
    setCurrentView('results');
    setSearchResults(null);
    setAiSummary(null);
    setIsLoadingSummary(true);

    try {
      const results = await searchClient(searchQuery);
      setSearchResults(results);

      // pass results.results (array) or results depending on your service shape
      const summary = await generateSummaryClient(results.results || results);
      setAiSummary(summary);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults({ query: searchQuery, results: [] });
      setAiSummary({ summary: 'Error generating summary.' });
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const handleBackToSearch = () => {
    setCurrentView('search');
    setSearchResults(null);
    setAiSummary(null);
  };

  return (
    <div className="app">
      {currentView === 'search' && <SearchPage onSearch={handleSearch} />}
      {currentView === 'results' && (
        <ResultsPage
          query={query}
          results={searchResults}
          summary={aiSummary}
          isLoadingSummary={isLoadingSummary}
          onBackToSearch={handleBackToSearch}
          onNewSearch={handleSearch}
        />
      )}
    </div>
  );
}

export default App;
