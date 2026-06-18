'use client';

import React, { useState } from 'react';
import { ProductImage } from '@/types/product';

interface ProductImageGalleryProps {
  images?: ProductImage[];
  productName: string;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({ images = [], productName }) => {
  const sortedImages = [...images].sort((a, b) => {
    if (a.isPrimary) return -1;
    if (b.isPrimary) return 1;
    return (a.sortOrder || 0) - (b.sortOrder || 0);
  });

  const [activeImage, setActiveImage] = useState<ProductImage | null>(sortedImages[0] || null);

  if (!sortedImages.length) {
    return (
      <div className="aspect-[3/4] w-full bg-base-200 rounded-lg flex items-center justify-center text-base-content/40">
        No image available
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      {/* Thumbnails */}
      {sortedImages.length > 1 && (
        <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto md:max-h-[800px] scrollbar-hide py-1 px-1">
          {sortedImages.map((img) => (
            <button
              key={img.id}
              onClick={() => setActiveImage(img)}
              className={`relative flex-shrink-0 w-20 h-24 rounded-md overflow-hidden border-2 transition-all ${
                activeImage?.id === img.id ? 'border-primary' : 'border-transparent hover:border-base-300'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.imageUrl}
                alt={img.altText || `${productName} thumbnail`}
                className="object-cover w-full h-full"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Image */}
      <div className="relative aspect-[3/4] w-full flex-grow bg-base-200 rounded-lg overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeImage?.imageUrl || sortedImages[0].imageUrl}
          alt={activeImage?.altText || productName}
          className="object-cover w-full h-full"
        />
        
        <button 
          className="btn btn-circle bg-white border-none shadow-md hover:bg-gray-100 absolute top-4 right-4 z-10"
          onClick={(e) => {
            e.preventDefault();
            // To be implemented: favorite logic
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-base-content">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
        </button>
      </div>
    </div>
  );
};
