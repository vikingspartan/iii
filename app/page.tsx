import { Search } from "lucide-react";
import { Seal } from "@/components/ui/seal";

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center bg-primary text-primary-foreground px-4 py-20 relative overflow-hidden">
        
        {/* Decorative Seal */}
        <div className="absolute top-10 right-10 opacity-10 pointer-events-none animate-pulse">
           <Seal className="w-48 h-48" />
        </div>

        <div className="max-w-4xl w-full text-center space-y-10 z-10">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tighter text-white">
              The Standard for <br className="hidden md:block" />
              <span className="text-accent relative inline-block">
                Digital Reality.
                {/* Underline decoration */}
                <svg className="absolute w-full h-3 -bottom-2 left-0 text-accent" viewBox="0 0 100 10" preserveAspectRatio="none">
                   <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="2" fill="none" />
                </svg>
              </span>
            </h1>
            
            <p className="text-lg md:text-2xl text-slate-300 max-w-2xl mx-auto font-sans font-light leading-relaxed">
              The Institute of Internet Integrity verifies the identity, humanity, and grade of every digital entity.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto w-full">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent to-secondary rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex items-center w-full bg-white rounded-lg shadow-2xl">
                <div className="pl-6 pr-4 text-muted-foreground">
                   <Search className="w-6 h-6" />
                </div>
                <input 
                  type="text" 
                  placeholder="Enter a Domain to Verify Status (e.g., acme.com)" 
                  className="w-full h-16 bg-transparent text-foreground text-lg focus:outline-none placeholder:text-muted-foreground/60 font-sans"
                />
                <div className="p-2">
                  <button className="bg-primary hover:bg-primary/90 text-white px-8 h-12 rounded-md font-serif font-bold tracking-wide transition-all shadow-lg transform hover:-translate-y-0.5">
                    VERIFY
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-center gap-6 text-xs font-mono text-slate-400 uppercase tracking-widest">
               <span><span className="text-accent">●</span> Secure Audit</span>
               <span><span className="text-accent">●</span> Federal Grade</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="bg-secondary text-secondary-foreground py-6 border-t-4 border-primary-foreground/10 shadow-[inset_0_10px_20px_rgba(0,0,0,0.2)]">
        <div className="container mx-auto px-4">
           <div className="flex flex-col md:flex-row justify-center items-center gap-4 md:gap-12 text-sm md:text-base font-mono font-bold tracking-widest opacity-90">
            <div className="flex items-center gap-3">
              <span className="text-accent text-xl">1,240,092</span>
              <span>ENTITIES TRACKED</span>
            </div>
            <span className="hidden md:block h-6 w-px bg-white/20"></span>
            <div className="flex items-center gap-3">
              <span className="text-destructive text-xl">0.00%</span>
              <span>SYNTHETIC TOLERANCE</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
