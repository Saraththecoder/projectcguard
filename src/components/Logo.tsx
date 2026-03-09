export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative flex items-center justify-center w-24 h-24 mb-2">
        {/* Shield outline */}
        <svg viewBox="0 0 100 110" fill="none" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full text-white">
          <path d="M50 5L10 25V55C10 75 25 95 50 105C75 95 90 75 90 55V25L50 5Z" stroke="currentColor" strokeWidth="6" strokeLinejoin="round"/>
          {/* Inner C */}
          <path d="M65 40C65 30 55 25 45 25C30 25 25 40 25 55C25 70 30 85 45 85C55 85 65 80 65 70" stroke="currentColor" strokeWidth="12" strokeLinecap="round"/>
        </svg>
        {/* Teal line */}
        <div className="absolute top-[20%] right-[10%] w-16 h-1 bg-[#00E5FF] rotate-[-35deg] origin-right rounded-full z-10 shadow-sm" />
      </div>
      <h1 className="text-3xl font-black tracking-wider text-white uppercase" style={{ fontFamily: 'Georgia, serif' }}>
        CGUARD
      </h1>
      <p className="text-xs font-bold tracking-wide text-white mt-1">
        Detect. Prevent. Stay Secure.
      </p>
    </div>
  );
}
