import React, { useState } from 'react';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
}

const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
      <div
          className="relative inline-block"
          onMouseEnter={() => setIsVisible(true)}
          onMouseLeave={() => setIsVisible(false)}
      >
        {children}
        {isVisible && (
            <div className="absolute z-50 top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-[#1e1e1e] border border-[#454545] text-[#d4d4d4] text-xs rounded shadow-xl min-w-[200px] max-w-[300px] md:max-w-[400px]">
              {content}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-b-[#454545]" />
            </div>
        )}
      </div>
  );
};

export default Tooltip;