import React, { ReactNode } from 'react';
/* eslint-disable @next/next/no-img-element */

export interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  actions?: ReactNode;
  image?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, actions, image }) => {
  return (
    <div className={`card bg-base-100 shadow-xl ${className}`}>
      {image && (
        <figure>
          <img src={image} alt={title || 'Card image'} />
        </figure>
      )}
      <div className="card-body">
        {title && <h2 className="card-title">{title}</h2>}
        {children}
        {actions && <div className="card-actions justify-end">{actions}</div>}
      </div>
    </div>
  );
};
