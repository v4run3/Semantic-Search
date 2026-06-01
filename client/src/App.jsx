import React, { useState } from 'react';
import axios from 'axios';
import { Layout, Box, Github } from 'lucide-react';
import UploadForm from './components/UploadForm';
import SearchBar from './components/SearchBar';
import ResultCard from './components/ResultCard';

function App() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('search'); // 'search' or 'upload'
  const [error, setError] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';

  const handleSearch = async (query) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API_BASE_URL}/search`, { query });
      setResults(res.data);
    } catch (err) {
      console.error(err);
      setError(`Failed to connect to the search endpoint. Please verify your Cloudflare Worker is running locally at ${API_BASE_URL}`);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white">
      {/* Navbar */}
      <nav className="border-b border-white/5 backdrop-blur-md sticky top-0 z-50 bg-slate-900/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Box className="text-blue-500" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
              Code Search
            </span>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => { setView('search'); setError(null); }}
              className={`px-4 py-2 rounded-lg transition-all ${view === 'search' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Search
            </button>
            <button 
              onClick={() => { setView('upload'); setError(null); }}
              className={`px-4 py-2 rounded-lg transition-all ${view === 'upload' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Upload
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        
        {view === 'upload' ? (
          <div className="max-w-xl mx-auto">
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-bold mb-2">Index New Code</h1>
              <p className="text-slate-400">Add snippets to your semantic search engine.</p>
            </div>
            <UploadForm onUploadSuccess={() => setView('search')} />
          </div>
        ) : (
          <div>
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 pb-2">
                What are you looking for?
              </h1>
              <p className="text-lg text-slate-400">
                Search your codebase using natural language.
              </p>
            </div>

            <SearchBar onSearch={handleSearch} />

            {error && (
              <div className="glass-panel border-red-500/30 p-4 rounded-xl mb-6 text-red-300 flex items-center gap-3">
                <span className="text-xl">⚠️</span>
                <div>
                  <h4 className="font-semibold text-white">Connection Error</h4>
                  <p className="text-sm text-slate-400">{error}</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex justify-center my-12">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}

            <div className="space-y-4">
              {!loading && results.map((result) => (
                <ResultCard key={result._id} result={result} />
              ))}
              
              {!loading && !error && results.length === 0 && (
                <div className="text-center text-slate-500 py-12">
                  No results found. Try a different query or upload some code.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
