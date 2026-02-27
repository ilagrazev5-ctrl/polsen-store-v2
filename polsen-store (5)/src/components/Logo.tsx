import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => {
  return (
    <div className={`flex flex-col gap-0.5 ${className}`}>
      <div className="w-full h-[1.5px] bg-black" />
      <div className="w-2/3 h-[1.5px] bg-black" />
      <div className="w-full h-[1.5px] bg-black" />
    </div>
  );
};
