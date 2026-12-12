import React from "react";

export function NvidiaLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9.6 6.7V4.9c.15-.01.3-.02.46-.02 4.24-.13 7.02 3.64 7.02 3.64s-3 4.17-6.21 4.17c-.45 0-.86-.08-1.27-.21V8.4c1.66.2 2 .93 3 2.59l2.22-1.87s-1.62-2.13-4.37-2.13c-.3 0-.58.02-.85.05v-.34zm0-3.27v1.47c.15-.01.3-.02.46-.02 5.9-.2 9.75 4.86 9.75 4.86s-4.42 5.4-9.03 5.4c-.41 0-.8-.04-1.18-.11v1.18c.32.04.65.07.99.07 4.28 0 7.38-2.19 10.38-4.78.5.4 2.53 1.37 2.95 1.8-2.85 2.38-9.49 4.3-13.25 4.3-.36 0-.72-.02-1.07-.06v1.69H24V3.43H9.6zm0 9.05v1.34c-2.55-.45-3.26-3.09-3.26-3.09s1.22-1.36 3.26-1.58v1.22h-.01c-1.07-.13-1.91.87-1.91.87s.47 1.68 1.92 1.24zM2.62 11.1s1.5-2.21 4.5-2.44V7.85c-3.32.27-6.2 3.09-6.2 3.09s1.63 4.71 6.2 5.14v-.86c-3.36-.42-4.5-4.12-4.5-4.12z" />
    </svg>
  );
}

export function GeminiLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2c.4 5.2 4.8 9.6 10 10-5.2.4-9.6 4.8-10 10-.4-5.2-4.8-9.6-10-10 5.2-.4 9.6-4.8 10-10Z" />
    </svg>
  );
}

export function NihLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M7 12h2.5l1.8-3.5L13.5 15l1.5-3H17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OpenFdaLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M12 3 4 6.5v5.2c0 4.6 3.4 8.7 8 9.8 4.6-1.1 8-5.2 8-9.8V6.5L12 3Z" />
      <path d="M9.5 12h5M12 9.5v5" strokeLinecap="round" />
    </svg>
  );
}

export function RxNormLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M6 19V5h5a3.5 3.5 0 0 1 0 7H6m5 0 7 7m0-7-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UsdaLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="M19 5c-6 0-11 3.5-13 9.5 3.5 1 7.5 0 10-2.5 2.2-2.2 3-4.8 3-7Z" strokeLinejoin="round" />
      <path d="M5 19c1.5-3 4-5.5 7.5-7.5" strokeLinecap="round" />
    </svg>
  );
}

export function SourceLogoStrip() {
  const sources = [
    {
      name: "NVIDIA Nemotron",
      role: "Vision & Lab Parsing",
      color: "text-[#76b900]",
      icon: <NvidiaLogo className="h-5 w-5 text-[#76b900]" />,
    },
    {
      name: "Google Gemini",
      role: "Local Translation",
      color: "text-[#4285f4]",
      icon: <GeminiLogo className="h-5 w-5 text-[#6b5ce7]" />,
    },
    {
      name: "NIH MedlinePlus",
      role: "Verified Guides",
      color: "text-[#1d5bbf]",
      icon: <NihLogo className="h-5 w-5 text-[#1d5bbf]" />,
    },
    {
      name: "openFDA",
      role: "Drug Labels",
      color: "text-[#0f766e]",
      icon: <OpenFdaLogo className="h-5 w-5 text-[#0f766e]" />,
    },
    {
      name: "NIH RxNorm",
      role: "RxCUI Mapping",
      color: "text-[#7031a2]",
      icon: <RxNormLogo className="h-5 w-5 text-[#7031a2]" />,
    },
    {
      name: "USDA FoodData",
      role: "Nutrition Facts",
      color: "text-[#39873d]",
      icon: <UsdaLogo className="h-5 w-5 text-[#39873d]" />,
    },
  ];

  return (
    <div className="mx-auto mt-6 grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 lg:grid-cols-6 sm:px-6">
      {sources.map((s, idx) => (
        <div
          key={s.name}
          style={{ animationDelay: `${idx * 60}ms` }}
          className="animate-fade-up group flex items-center gap-2.5 rounded-lg border border-[#eeedeb] bg-white/85 px-3 py-2.5 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d8d5d0] hover:bg-white span-card-shadow"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#f7f6f5] transition-transform duration-200 group-hover:scale-110">
            {s.icon}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-[-0.01em] text-[#1d1916]">
              {s.name}
            </p>
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.04em] text-[#706a64]">
              {s.role}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
