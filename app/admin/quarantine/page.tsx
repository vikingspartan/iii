import { supabaseAdmin } from '@/lib/supabase';
import { Shield, Check, X, Gavel, AlertTriangle } from 'lucide-react';
import { approveRecord, rejectRecord, overrideRecord } from '@/actions/quarantine';

// This is a Server Component
export default async function QuarantinePage() {
  // Fetch Quarantined Records
  const { data: records, error } = await supabaseAdmin
    .from('records')
    .select(`
      id,
      title,
      body,
      rating,
      status,
      ai_probability_score,
      created_at,
      company:companies(id, name, domain)
    `)
    .eq('status', 'Quarantined')
    .order('created_at', { ascending: false })
    .limit(50); // Pagination would be next

  if (error) {
      return <div className="p-8 text-red-600">Error loading quarantine: {error.message}</div>
  }

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary mb-1">The Resolution Room</h1>
          <p className="text-slate-500 font-mono text-sm">PENDING ADJUDICATION: {records?.length || 0} CASES</p>
        </div>
        <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-full flex items-center gap-2 font-bold text-sm border border-destructive/20">
           <AlertTriangle className="w-4 h-4" />
           <span>HIGH PRIORITY QUEUE</span>
        </div>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-mono text-slate-500 uppercase tracking-wider">
              <th className="p-4 font-medium">Entity / Date</th>
              <th className="p-4 font-medium w-1/3">Content Evidence</th>
              <th className="p-4 font-medium">Risk Signals</th>
              <th className="p-4 font-medium text-right">Verdict</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records?.length === 0 ? (
                <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400 font-mono">
                        NO QUARANTINED RECORDS FOUND. SYSTEM SECURE.
                    </td>
                </tr>
            ) : (
                records?.map((record: any) => (
                <Row key={record.id} record={record} />
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Client Component for Actions
import QuarantineActions from '@/components/admin/quarantine-actions';

function Row({ record }: { record: any }) {
  return (
    <tr className="hover:bg-slate-50/50 transition-colors group">
      <td className="p-4 align-top">
        <div className="font-bold text-primary">{record.company?.name}</div>
        <div className="text-xs text-slate-400 font-mono mt-1">{record.company?.domain}</div>
        <div className="text-xs text-slate-400 mt-2">
            {new Date(record.created_at).toLocaleDateString()}
        </div>
      </td>
      
      <td className="p-4 align-top">
        <div className="font-bold text-slate-700 text-sm mb-1">{record.title}</div>
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
            {record.body}
        </p>
        <div className="mt-2 flex gap-2">
             <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-mono">
                RATING: {record.rating}/100
             </span>
        </div>
      </td>

      <td className="p-4 align-top">
        <div className="space-y-2">
           {record.ai_probability_score > 0.8 && (
               <div className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded border border-orange-200 flex items-center gap-1 w-fit">
                   <span>🤖 AI PROB: {(record.ai_probability_score * 100).toFixed(0)}%</span>
               </div>
           )}
           {(record.body.toLowerCase().includes('crypto') || record.body.toLowerCase().includes('whatsapp')) && (
               <div className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded border border-red-200 flex items-center gap-1 w-fit">
                   <span>🚩 KEYWORD FLAGGED</span>
               </div>
           )}
           <div className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200 w-fit">
               UNVERIFIED SOURCE
           </div>
        </div>
      </td>

      <td className="p-4 align-top text-right">
        <QuarantineActions record={record} />
      </td>
    </tr>
  );
}

