import { cn } from "@/lib/utils";

export function Seal({ className }: { className?: string }) {
  return (
    <div className={cn("relative inline-flex aspect-square select-none", className)}>
      <svg
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-lg"
        aria-label="III Accredited Seal"
      >
        {/* Background & Border */}
        <circle cx="100" cy="100" r="98" fill="#0a192f" />
        <circle cx="100" cy="100" r="92" fill="#ffd700" stroke="#0a192f" strokeWidth="4" />
        
        {/* Inner Border */}
        <circle cx="100" cy="100" r="75" fill="none" stroke="#0a192f" strokeWidth="2" strokeDasharray="4 4" />

        {/* Text Paths */}
        <defs>
          <path id="top-curve" d="M 40,100 A 60,60 0 1,1 160,100" />
          <path id="bottom-curve" d="M 40,100 A 60,60 0 1,0 160,100" />
        </defs>

        {/* Top Text */}
        <text fontSize="18" fontWeight="bold" fill="#0a192f" letterSpacing="2" style={{ fontFamily: 'var(--font-merriweather)' }}>
          <textPath href="#top-curve" startOffset="50%" textAnchor="middle">
            OFFICIAL SEAL
          </textPath>
        </text>

        {/* Bottom Text */}
        <text fontSize="18" fontWeight="bold" fill="#0a192f" letterSpacing="2" style={{ fontFamily: 'var(--font-merriweather)' }}>
          <textPath href="#bottom-curve" startOffset="50%" textAnchor="middle" dominantBaseline="hanging">
            VERIFIED
          </textPath>
        </text>

        {/* Center Content */}
        <text 
            x="100" 
            y="115" 
            fontSize="48" 
            fontWeight="900" 
            textAnchor="middle" 
            fill="#0a192f" 
            style={{ fontFamily: 'var(--font-merriweather)' }}
        >
          III
        </text>
        
        <text 
            x="100" 
            y="135" 
            fontSize="10" 
            fontWeight="bold" 
            textAnchor="middle" 
            fill="#0a192f" 
            style={{ fontFamily: 'var(--font-inter)' }}
        >
          ACCREDITED
        </text>
      </svg>
    </div>
  );
}

