import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Code, Copy, Check } from 'lucide-react';

const ResultCard = ({ result }) => {
  const [copied, setCopied] = useState(false);
  const scorePercent = Math.round(result.score * 100);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code: ', err);
    }
  };
  
  return (
    <div className="glass-panel p-4 rounded-xl mb-4 hover:border-blue-500/50 transition-colors">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-semibold text-lg text-white">{result.title}</h3>
          <span className="text-xs text-blue-400 uppercase tracking-wider">{result.language}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-mono px-2 py-1 rounded ${
            scorePercent > 80 ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'
          }`}>
            {scorePercent}% Match
          </span>
        </div>
      </div>

      <div className="relative group">
        <button 
          onClick={handleCopy}
          className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-900/80 hover:bg-slate-900 border border-white/10 text-slate-400 hover:text-white md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200 z-10 flex items-center gap-1 text-xs shadow-md"
          title="Copy to clipboard"
        >
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>

        <SyntaxHighlighter 
          language={result.language} 
          style={dracula}
          customStyle={{
            background: 'rgba(15, 23, 42, 0.5)', 
            borderRadius: '0.5rem',
            margin: 0,
            fontSize: '0.85rem'
          }}
        >
          {result.code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

export default ResultCard;
