import React, { ReactNode } from 'react';
import Image from 'next/image';

interface AuthLayoutProps {
  children: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, imageSrc, imageAlt = 'Authentication' }) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left — Full-bleed hero image */}
      <div className="hidden lg:block lg:w-[52%] relative">
        {imageSrc && (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover object-top"
            priority
            sizes="52vw"
          />
        )}
        {/* Subtle gradient overlay at bottom */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
      </div>

      {/* Right — Form content */}
      <div className="w-full lg:w-[48%] flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16 bg-white">
        <div className="w-full max-w-[420px]">
          {children}
        </div>
      </div>
    </div>
  );
};
