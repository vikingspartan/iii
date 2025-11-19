'use client'

import { useState } from 'react';
import { Search, Upload, ShieldCheck, AlertOctagon, ArrowRight, Loader2 } from 'lucide-react';
import { verifyEvidence, VerificationResult } from '@/actions/verify-tool';
import { MediaViewer } from '@/components/record/media-viewer';

export default function VerifyPage() {
  const [mode, setMode] = useState<'url' | 'image'>('url');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setFile(f);
      setPreviewUrl(URL.createObjectURL(f));
      setResult(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setResult(null);

    const formData = new FormData();
    formData.append('inputType', mode);
    
    if (mode === 'url') {
        formData.append('url', url);
    } else if (file) {
        formData.append('image', file);
    }

    // Artificial delay for dramatic effect (Forensic scan feel)
    await new Promise(r => setTimeout(r, 1500));

    const res = await verifyEvidence(formData);
    setResult(res);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
       {/* Header */}
       <header className="bg-primary text-white py-12 text-center">
           <h1 className="text-4xl font-serif font-bold tracking-tighter mb-2">The Truth Engine</h1>
           <p className="text-primary-foreground/60 font-mono text-sm uppercase tracking-widest">Institute Public Verification Tool v2.0</p>
       </header>

       <main className="flex-1 container mx-auto px-4 -mt-8 max-w-3xl">
           {/* Input Card */}
           <div className="bg-white rounded-xl shadow-2xl p-6 md:p-10 border border-slate-200">
               {/* Tabs */}
               <div className="flex border-b border-slate-100 mb-8">
                   <button 
                     onClick={() => { setMode('url'); setResult(null); }}
                     className={`flex-1 pb-4 font-bold text-sm tracking-wide transition-colors ${mode === 'url' ? 'text-primary border-b-2 border-primary' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                     SOCIAL LINK
                   </button>
                   <button 
                     onClick={() => { setMode('image'); setResult(null); }}
                     className={`flex-1 pb-4 font-bold text-sm tracking-wide transition-colors ${mode === 'image' ? 'text-primary border-b-2 border-primary' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                     MEDIA UPLOAD
                   </button>
               </div>

               <form onSubmit={handleSubmit} className="space-y-6">
                   {mode === 'url' ? (
                       <div className="relative">
                           <Search className="absolute left-4 top-4 text-slate-400 w-5 h-5" />
                           <input 
                             type="url" 
                             placeholder="Paste a Tweet, TikTok, or Article URL..."
                             className="w-full h-14 pl-12 pr-4 bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                             value={url}
                             onChange={(e) => setUrl(e.target.value)}
                             required
                           />
                       </div>
                   ) : (
                       <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => document.getElementById('verify-upload')?.click()}>
                           <input type="file" id="verify-upload" className="hidden" accept="image/*" onChange={handleFileChange} />
                           {file ? (
                               <div className="text-primary font-medium flex flex-col items-center">
                                   <div className="w-20 h-20 bg-slate-200 mb-2 rounded overflow-hidden relative">
                                       {previewUrl && <img src={previewUrl} className="object-cover w-full h-full" alt="Preview" />}
                                   </div>
                                   {file.name}
                               </div>
                           ) : (
                               <div className="flex flex-col items-center text-slate-400">
                                   <Upload className="w-8 h-8 mb-2" />
                                   <span className="text-sm font-bold">CLICK TO UPLOAD EVIDENCE</span>
                               </div>
                           )}
                       </div>
                   )}

                   <button 
                     type="submit" 
                     disabled={isAnalyzing || (mode === 'url' && !url) || (mode === 'image' && !file)}
                     className="w-full h-14 bg-primary text-white font-bold tracking-widest rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                   >
                       {isAnalyzing ? (
                           <>
                             <Loader2 className="w-5 h-5 animate-spin" />
                             ANALYZING...
                           </>
                       ) : (
                           <>
                             RUN FORENSIC SCAN <ArrowRight className="w-5 h-5" />
                           </>
                       )}
                   </button>
               </form>
           </div>

           {/* Results Section */}
           {result && (
               <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   <div className={`relative overflow-hidden rounded-xl shadow-lg border-2 ${result.status === 'real' ? 'border-emerald-500 bg-emerald-50' : result.status === 'synthetic' ? 'border-destructive bg-red-50' : 'border-slate-300 bg-slate-50'}`}>
                       
                       {/* Background Watermark */}
                       <div className="absolute -right-10 -top-10 opacity-5 pointer-events-none">
                           <ShieldCheck className="w-64 h-64" />
                       </div>

                       <div className="p-8 relative z-10">
                           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                               <div>
                                   <h2 className="text-sm font-mono text-slate-500 uppercase tracking-widest mb-1">INSTITUTE FORENSIC REPORT</h2>
                                   <div className="flex items-center gap-2">
                                       <span className="text-xs font-bold bg-white px-2 py-1 rounded border border-slate-200 shadow-sm">
                                           ID: {Math.random().toString(36).substring(7).toUpperCase()}
                                       </span>
                                       <span className="text-xs font-bold bg-white px-2 py-1 rounded border border-slate-200 shadow-sm">
                                           {new Date().toLocaleDateString()}
                                       </span>
                                   </div>
                               </div>

                               {/* THE STAMP */}
                               <div className={`
                                   px-8 py-2 border-4 border-double transform -rotate-6 text-4xl font-serif font-black tracking-tighter
                                   ${result.status === 'real' ? 'border-emerald-600 text-emerald-700' : result.status === 'synthetic' ? 'border-destructive text-destructive' : 'border-slate-500 text-slate-600'}
                               `}>
                                   {result.status === 'real' ? 'AUTHENTIC' : result.status === 'synthetic' ? 'SYNTHETIC' : 'INCONCLUSIVE'}
                               </div>
                           </div>

                           {/* Details */}
                           <div className="grid md:grid-cols-2 gap-8">
                               <div className="space-y-4">
                                   <h3 className="font-bold text-lg flex items-center gap-2">
                                       <AlertOctagon className="w-5 h-5" />
                                       Findings
                                   </h3>
                                   <ul className="space-y-2">
                                       {result.details.map((detail, i) => (
                                           <li key={i} className="flex items-start gap-3 text-sm font-medium opacity-80">
                                               <span className={`mt-1.5 w-1.5 h-1.5 rounded-full ${result.status === 'real' ? 'bg-emerald-500' : 'bg-destructive'}`} />
                                               {detail}
                                           </li>
                                       ))}
                                   </ul>
                               </div>

                               {mode === 'image' && previewUrl && (
                                   <div>
                                       <h3 className="font-bold text-lg mb-2">Visual Analysis</h3>
                                       <MediaViewer 
                                           src={previewUrl} 
                                           type="image" 
                                           forensicScore={result.score / 100} 
                                           c2paMetadata={result.metadata}
                                       />
                                   </div>
                               )}
                           </div>
                       </div>
                   </div>
               </div>
           )}
       </main>
    </div>
  );
}

