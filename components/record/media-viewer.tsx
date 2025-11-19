import { Camera, AlertTriangle, CheckCircle, Shield } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface MediaViewerProps {
    src: string;
    type: 'image' | 'video';
    forensicScore: number;
    c2paMetadata?: any;
    className?: string;
}

export function MediaViewer({ src, type, forensicScore, c2paMetadata, className }: MediaViewerProps) {
    const isSynthetic = forensicScore > 0.8;
    const isVerified = c2paMetadata ? true : false;

    return (
        <div className={cn("relative rounded-lg overflow-hidden border border-slate-200 bg-slate-900 group", className)}>
            {/* Media Content */}
            {type === 'image' ? (
                <div className="relative aspect-video w-full">
                     {/* Using a placeholder if src is not a valid Next.js image source for this example, 
                         but assuming src is valid or handling simple img tag */}
                     <img 
                        src={src} 
                        alt="Evidence" 
                        className="w-full h-full object-contain opacity-90 group-hover:opacity-50 transition-opacity duration-500" 
                     />
                </div>
            ) : (
                <div className="relative aspect-video w-full flex items-center justify-center bg-black text-slate-500">
                    [VIDEO PLAYBACK PLACEHOLDER]
                </div>
            )}

            {/* Forensic Overlay (Always visible on hover or if flagged) */}
            <div className="absolute inset-0 p-6 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none">
                
                {/* Top Badge */}
                <div className="flex justify-end">
                    {isSynthetic ? (
                         <div className="bg-destructive/90 text-white px-3 py-1 rounded-full flex items-center gap-2 shadow-lg backdrop-blur-sm">
                            <AlertTriangle className="w-4 h-4" />
                            <span className="font-bold text-xs tracking-wider">HIGH LIKELIHOOD OF MANIPULATION</span>
                         </div>
                    ) : isVerified ? (
                        <div className="bg-emerald-600/90 text-white px-3 py-1 rounded-full flex items-center gap-2 shadow-lg backdrop-blur-sm">
                            <Shield className="w-4 h-4" />
                            <span className="font-bold text-xs tracking-wider">DIGITALLY SIGNED</span>
                         </div>
                    ) : null}
                </div>

                {/* Bottom Details */}
                <div className="space-y-2">
                    <h4 className="text-white font-serif font-bold text-lg flex items-center gap-2">
                        <Camera className="w-5 h-5 text-accent" />
                        Forensic Analysis
                    </h4>
                    
                    <div className="space-y-1 text-sm font-mono">
                        {isSynthetic && (
                            <div className="flex items-center gap-2 text-destructive-foreground bg-destructive/20 p-2 rounded w-fit">
                                <span className="w-2 h-2 rounded-full bg-destructive animate-pulse"></span>
                                Face Swapping Artifacts Detected ({(forensicScore * 100).toFixed(0)}%)
                            </div>
                        )}
                        
                        {isVerified && (
                             <div className="flex items-center gap-2 text-emerald-100 bg-emerald-900/50 p-2 rounded w-fit">
                                <CheckCircle className="w-4 h-4 text-emerald-400" />
                                Source: {c2paMetadata?.camera || "Unknown Camera"}
                            </div>
                        )}
                        
                        {!isVerified && !isSynthetic && (
                             <div className="text-slate-300">
                                No significant manipulation detected.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

