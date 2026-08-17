import React, { useState } from 'react';
import { Flame } from 'lucide-react';

interface HeaderProps {
  onAdminTrigger: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onAdminTrigger }) => {
  const [clickCount, setClickCount] = useState(0);
  const [clickTimer, setClickTimer] = useState<number | null>(null);

  const handleSecretTitleClick = () => {
    if (clickTimer) clearTimeout(clickTimer);
    
    const newCount = clickCount + 1;
    setClickCount(newCount);
    
    const timer = window.setTimeout(() => {
      setClickCount(0);
    }, 1200);
    setClickTimer(timer);

    if (newCount >= 5) {
      setClickCount(0);
      onAdminTrigger();
    }
  };

  return (
    <header className="text-center mb-6 flex flex-col items-center select-none pt-2 relative">
      {/* Die-Cut Round Sticker Logo (No Admin Trigger) */}
      <div className="relative group cursor-pointer">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-3 border-[#161311] shadow-[4px_4px_0px_#161311] bg-white p-1 overflow-hidden transform transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#161311]">
          <img
            src="/gomifire.jpg"
            alt="Logo GomiFire"
            className="w-full h-full rounded-full object-cover"
          />
        </div>
        {/* Decorative Chili Stamp Badge */}
        <span className="absolute -bottom-1 -right-1 bg-[#E8291D] text-white p-1.5 rounded-full border-2 border-[#161311] shadow-[2px_2px_0px_#161311]">
          <Flame className="w-4 h-4 fill-white" />
        </span>
      </div>
      
      {/* Secret Stamped Brand Title (Secret Admin Trigger - No click animation) */}
      <div
        className="mt-4 flex items-center justify-center gap-2 cursor-default select-none"
        onClick={handleSecretTitleClick}
      >
        <h1 className="text-4xl sm:text-5xl font-black font-baloo tracking-tight text-[#E8291D] drop-shadow-[2px_2px_0px_#161311] stroke-black">
          GOMIFIRE
        </h1>
      </div>

      {/* Street Label Stamp Subtitle */}
      <div className="mt-2 inline-flex items-center gap-1.5 bg-[#FFC72C] text-[#161311] font-bold text-[11px] sm:text-xs py-1 px-3.5 rounded-full border-2 border-[#161311] shadow-[2px_2px_0px_#161311] uppercase tracking-wider">
        <span>GOMITAS ENCHILADAS Y FRUTAS</span>
      </div>
    </header>
  );
};
