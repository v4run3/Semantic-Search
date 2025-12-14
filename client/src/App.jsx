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

  const handleSearch = async (query) => {
    setLoading(true);
    try {
      // Assuming Backend runs on port 5000
      const res = await axios.post('http://localhost:5000/api/search', { query });
      setResults(res.data);
    } catch (err) {
      console.error(err);
      alert('Search failed. Is the backend running?');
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
              Antigravity Search
            </span>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setView('search')}
              className={`px-4 py-2 rounded-lg transition-all ${view === 'search' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Search
            </button>
            <button 
              onClick={() => setView('upload')}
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

            {loading && (
              <div className="flex justify-center my-12">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}

            <div className="space-y-4">
              {results.map((result) => (
                <ResultCard key={result._id} result={result} />
              ))}
              
              {!loading && results.length === 0 && (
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
