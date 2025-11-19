import Link from "next/link";
import { FileText, ShieldAlert, Database, UploadCloud } from "lucide-react";
import { Seal } from "@/components/ui/seal";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-primary text-primary-foreground flex flex-col shadow-2xl z-10">
        <div className="p-6 flex flex-col items-center border-b border-primary-foreground/10">
          <Seal className="w-24 h-24 mb-4" />
          <h2 className="text-xl font-serif font-bold tracking-widest text-center">THE INSTITUTE</h2>
          <p className="text-xs text-slate-400 font-mono mt-1">ENFORCEMENT WING</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link 
            href="/admin" 
            className="flex items-center gap-3 px-4 py-3 rounded-md hover:bg-white/10 transition-colors font-mono text-sm uppercase tracking-wide"
          >
            <Database className="w-4 h-4" /> Registry
          </Link>
          
          <Link 
            href="/admin/ingest" 
            className="flex items-center gap-3 px-4 py-3 rounded-md hover:bg-white/10 transition-colors font-mono text-sm uppercase tracking-wide"
          >
            <UploadCloud className="w-4 h-4" /> Ingest
          </Link>

          <Link 
            href="/admin/quarantine" 
            className="flex items-center gap-3 px-4 py-3 rounded-md hover:bg-white/10 transition-colors font-mono text-sm uppercase tracking-wide"
          >
            <ShieldAlert className="w-4 h-4" /> Quarantine
          </Link>
          
          <Link 
            href="/admin/disputes" 
            className="flex items-center gap-3 px-4 py-3 rounded-md hover:bg-white/10 transition-colors font-mono text-sm uppercase tracking-wide"
          >
            <FileText className="w-4 h-4" /> Disputes
          </Link>
        </nav>

        <div className="p-4 border-t border-primary-foreground/10">
           <div className="text-xs text-slate-500 font-mono text-center">
             SYSTEM ACCESS: LEVEL 5
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
}

