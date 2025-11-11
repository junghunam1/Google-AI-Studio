
import React from 'react';

const LoadingSpinner: React.FC<{ text: string }> = ({ text }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div className="w-8 h-8 border-4 border-brand-secondary border-t-transparent rounded-full animate-spin"></div>
      <p className="text-content-200 text-sm">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
