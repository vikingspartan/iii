'use client'

import { useState } from 'react';
import { Check, X, Gavel } from 'lucide-react';
import { approveRecord, rejectRecord, overrideRecord } from '@/actions/quarantine';

export default function QuarantineActions({ record }: { record: any }) {
    const [status, setStatus] = useState<'idle' | 'loading'>('idle');

    const handleApprove = async () => {
        if (!confirm('Approve this record for publication?')) return;
        setStatus('loading');
        await approveRecord(record.id, record.company?.id);
        setStatus('idle');
    };

    const handleReject = async () => {
        if (!confirm('Permanently delete this record?')) return;
        setStatus('loading');
        await rejectRecord(record.id, record.company?.id);
        setStatus('idle');
    };

    const handleOverride = async () => {
        if (!confirm('Apply Administrative Override? This will redact the content.')) return;
        setStatus('loading');
        await overrideRecord(record.id, record.company?.id, record.body);
        setStatus('idle');
    };

    if (status === 'loading') {
        return <div className="text-xs text-slate-400 font-mono">PROCESSING...</div>
    }

    return (
        <div className="flex flex-col gap-2 items-end">
            <button 
                onClick={handleApprove}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 text-xs font-bold rounded hover:bg-green-100 border border-green-200 transition-colors"
            >
                <Check className="w-3 h-3" /> APPROVE
            </button>
            
            <button 
                onClick={handleOverride}
                className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded hover:bg-amber-100 border border-amber-200 transition-colors"
            >
                <Gavel className="w-3 h-3" /> OVERRIDE
            </button>

            <button 
                onClick={handleReject}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-700 text-xs font-bold rounded hover:bg-red-100 border border-red-200 transition-colors"
            >
                <X className="w-3 h-3" /> REJECT
            </button>
        </div>
    );
}

