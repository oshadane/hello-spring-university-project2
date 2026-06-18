import React from 'react';
import { Spinner } from '../ui/Spinner';

export interface LoadingStateProps {
  message?: string;
  className?: string;
  fullScreen?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Loading...', className = '', fullScreen = false }) => {
  const containerClasses = fullScreen 
    ? 'fixed inset-0 flex flex-col items-center justify-center bg-base-100 bg-opacity-80 z-50' 
    : `flex flex-col items-center justify-center p-8 ${className}`;

  return (
    <div className={containerClasses}>
      <Spinner size="lg" className="text-primary" />
      {message && <p className="mt-4 text-base-content/70 font-medium">{message}</p>}
    </div>
  );
};
