import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Code, Copy } from 'lucide-react';

const ResultCard = ({ result }) => {
  const scorePercent = Math.round(result.score * 100);
  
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
