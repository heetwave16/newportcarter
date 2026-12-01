import React, { useEffect, useState } from 'react';

function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return root.classList.contains('dark') || root.classList.contains('dark-theme');
}

export const OrigamiFoldDemo: React.FC = () => {
  const [fold, setFold] = useState(34);
  const [isDark, setIsDark] = useState<boolean>(isDarkModeActive);

  useEffect(() => {
    const syncDark = () => setIsDark(isDarkModeActive());
    syncDark();
    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full h-full bg-[#EAE9E4] [:is(.dark,.dark-theme)_&]:bg-[#18181B] border border-black/5 [:is(.dark,.dark-theme)_&]:border-white/10 rounded-[20px] flex flex-col items-center justify-center p-4 sm:p-6 gap-6 sm:gap-8 overflow-hidden transition-colors">
      <div className="perspective-1200 flex items-center">
        {[0, 1, 2, 3].map((idx) => {
          const sign = idx % 2 === 0 ? 1 : -1;
          const shade = isDark
            ? Math.round(sign > 0 ? 44 - fold * 0.14 : 30 - fold * 0.14)
            : Math.round(sign > 0 ? 252 - fold * 0.35 : 235 - fold * 0.85);
          return (
            <div
              key={idx}
              className="w-16 sm:w-28 h-40 sm:h-48 border border-black/10 [:is(.dark,.dark-theme)_&]:border-white/10 flex flex-col justify-between p-2.5 sm:p-3 font-mono-tech text-[9.5px] sm:text-[10px] text-neutral-700 [:is(.dark,.dark-theme)_&]:text-neutral-300 shadow-md"
              style={{
                backgroundColor: isDark
                  ? `rgb(${shade}, ${shade}, ${shade + 4})`
                  : `rgb(${shade}, ${shade}, ${shade - 4})`,
                transform: `rotateY(${sign * fold}deg)`,
              }}
            >
              <span>PANEL 0{idx + 1}</span>
              <span>{fold}°</span>
            </div>
          );
        })}
      </div>
      <input
        type="range"
        min={0}
        max={68}
        value={fold}
        onChange={(e) => setFold(Number(e.target.value))}
        className="w-48 sm:w-56 accent-neutral-900 [:is(.dark,.dark-theme)_&]:accent-white cursor-pointer"
        aria-label="Fold angle"
      />
    </div>
  );
};

export default OrigamiFoldDemo;
