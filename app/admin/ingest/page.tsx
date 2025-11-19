'use client'

import { useState } from 'react';
import { UploadCloud, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { ingestCSV } from '@/actions/ingest-csv';

export default function IngestPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setStatus('uploading');
    setMessage('');

    const formData = new FormData();
    formData.append('csvFile', file);

    try {
      const result = await ingestCSV(formData);
      if (result.success) {
        setStatus('success');
        setMessage(result.message);
        setFile(null);
      } else {
        setStatus('error');
        setMessage(result.message);
      }
    } catch (error) {
      setStatus('error');
      setMessage("An unexpected error occurred.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-serif font-bold mb-2 text-primary">Bulk Ingest</h1>
      <p className="text-slate-500 mb-8 font-mono text-sm">TRUSTPILOT MIGRATION PROTOCOL v1.0</p>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <form onSubmit={handleSubmit}>
          <div
            className={`
              border-4 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer
              ${isDragging ? 'border-accent bg-accent/5' : 'border-slate-200 hover:border-slate-300'}
              ${file ? 'bg-slate-50' : ''}
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload')?.click()}
          >
            <input
              type="file"
              id="file-upload"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
            
            {file ? (
              <div className="flex flex-col items-center">
                <FileText className="w-16 h-16 text-primary mb-4" />
                <p className="text-xl font-bold text-primary">{file.name}</p>
                <p className="text-sm text-slate-500 mt-2">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <UploadCloud className="w-16 h-16 text-slate-300 mb-4" />
                <p className="text-xl font-bold text-slate-600">Drop CSV File Here</p>
                <p className="text-sm text-slate-400 mt-2">or click to browse</p>
                <p className="text-xs text-slate-300 mt-6 font-mono">REQUIRED COLS: domain, date, rating, text</p>
              </div>
            )}
          </div>

          {status === 'uploading' && (
            <div className="mt-6 flex items-center justify-center gap-3 text-primary animate-pulse">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-75" />
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-150" />
              <span className="font-mono text-sm font-bold uppercase">Ingesting Data...</span>
            </div>
          )}

          {status === 'success' && (
            <div className="mt-6 p-4 bg-green-50 border border-green-100 rounded-lg flex items-center gap-3 text-green-800">
               <CheckCircle className="w-5 h-5" />
               <span className="font-medium">{message}</span>
            </div>
          )}

          {status === 'error' && (
            <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-800">
               <AlertCircle className="w-5 h-5" />
               <span className="font-medium">{message}</span>
            </div>
          )}

          <div className="mt-8 flex justify-end">
             <button 
               type="submit" 
               disabled={!file || status === 'uploading'}
               className="bg-primary text-white px-8 py-3 rounded-md font-bold tracking-wide hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
             >
               {status === 'uploading' ? 'PROCESSING...' : 'START INGEST'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}

