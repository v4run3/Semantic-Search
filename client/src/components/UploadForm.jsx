import React, { useState } from 'react';
import axios from 'axios';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';

const UploadForm = ({ onUploadSuccess }) => {
  const [formData, setFormData] = useState({ title: '', language: 'javascript', code: '' });
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('uploading');
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787/api';
    try {
      await axios.post(`${API_BASE_URL}/upload`, formData);
      setStatus('success');
      setFormData({ title: '', language: 'javascript', code: '' });
      
      // Delay navigation so user sees the success message
      setTimeout(() => {
        if (onUploadSuccess) onUploadSuccess();
        setStatus('idle');
      }, 2000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="glass-panel p-6 rounded-xl animate-fade-in">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Upload size={20} className="text-blue-400" />
        Upload Snippet
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Title</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., Array Deduplication"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Language</label>
          <select
            className="input-field"
            value={formData.language}
            onChange={(e) => setFormData({...formData, language: e.target.value})}
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Code</label>
          <textarea
            className="input-field font-mono text-sm h-32"
            placeholder="Paste your code here..."
            value={formData.code}
            onChange={(e) => setFormData({...formData, code: e.target.value})}
            required
          />
        </div>

        <button 
          type="submit" 
          className="btn-primary w-full flex justify-center items-center gap-2"
          disabled={status === 'uploading'}
        >
          {status === 'uploading' ? 'Indexing...' : 'Upload Snippet'}
        </button>

        {status === 'success' && (
          <div className="text-green-400 text-sm flex items-center gap-1 mt-2">
            <CheckCircle size={16} /> Indexed successfully!
          </div>
        )}
        {status === 'error' && (
          <div className="text-red-400 text-sm flex items-center gap-1 mt-2">
            <AlertCircle size={16} /> Error uploading. Check server.
          </div>
        )}
      </form>
    </div>
  );
};

export default UploadForm;
