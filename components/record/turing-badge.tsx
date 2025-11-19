import { ShieldCheck, Bot, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TuringBadgeProps {
  score: number; // 0.0 to 1.0
  className?: string;
}

export function TuringBadge({ score, className }: TuringBadgeProps) {
  // Green Shield: Verified Human Pattern (Score < 20%)
  if (score < 0.20) {
    return (
      <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-sm", className)} title="Verified Human Pattern">
        <ShieldCheck className="w-3.5 h-3.5" />
        <span className="text-[10px] font-bold tracking-wide uppercase font-mono">Verified Human</span>
      </div>
    );
  }

  // Red Robot: Synthetic Signature (Score > 80%)
  if (score > 0.80) {
    return (
      <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shadow-sm", className)} title="High Probability of AI Generation">
        <Bot className="w-3.5 h-3.5" />
        <span className="text-[10px] font-bold tracking-wide uppercase font-mono">Synthetic</span>
      </div>
    );
  }

  // Gray Question: Unverified / Uncertain
  return (
    <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200", className)} title="Unverified Source">
      <HelpCircle className="w-3.5 h-3.5" />
      <span className="text-[10px] font-bold tracking-wide uppercase font-mono">Unverified</span>
    </div>
  );
}

