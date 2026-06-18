'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';

interface ProductFiltersProps {
  categories?: { id: string; name: string }[];
  onFilterChange: (filters: Record<string, string | boolean>) => void;
  currentFilters: Record<string, string | boolean>;
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const PRICE_OPTIONS = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under $50', min: '0', max: '50' },
  { label: '$50 – $100', min: '50', max: '100' },
  { label: '$100 – $200', min: '100', max: '200' },
  { label: 'Over $200', min: '200', max: '' },
];

const SORT_OPTIONS = [
  { label: 'Recommended', value: '' },
  { label: 'New Arrivals', value: 'created_at,desc' },
  { label: 'Price: Low to High', value: 'price,asc' },
  { label: 'Price: High to Low', value: 'price,desc' },
];

interface DropdownProps {
  label: string;
  children: React.ReactNode;
  active?: boolean;
}

const FilterDropdown: React.FC<DropdownProps> = ({ label, children, active }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 h-9 px-4 rounded-full border text-[12px] font-semibold uppercase tracking-[0.07em] transition-all duration-150 ${
          active
            ? 'bg-[var(--spring-green-dark)] text-white border-[var(--spring-green-dark)] shadow-sm'
            : 'bg-white border-base-200 text-base-content/70 hover:border-base-300 hover:text-base-content'
        }`}
      >
        {label}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          strokeWidth={2}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 z-30 min-w-[170px] bg-white border border-base-200 rounded-xl shadow-lg shadow-base-content/5 py-1.5 overflow-hidden">
          {children}
        </div>
      )}
    </div>
  );
};

interface DropdownItemProps {
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}

const DropdownItem: React.FC<DropdownItemProps> = ({ onClick, active, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full text-left px-4 py-2 text-sm transition-colors ${
      active
        ? 'text-[var(--spring-olive)] font-semibold bg-[var(--spring-green)]/8'
        : 'text-base-content/75 hover:bg-base-200/50 hover:text-base-content'
    }`}
  >
    {children}
  </button>
);

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories = [],
  onFilterChange,
  currentFilters,
}) => {
  const set = (key: string, value: string | boolean) =>
    onFilterChange({ ...currentFilters, [key]: value });

  const clearAll = () => onFilterChange({});

  const currentPriceLabel =
    currentFilters.minPrice || currentFilters.maxPrice
      ? PRICE_OPTIONS.find(
          (o) => o.min === currentFilters.minPrice && o.max === currentFilters.maxPrice
        )?.label ?? 'Price'
      : null;

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === currentFilters.sort)?.label ?? null;

  const currentCategoryName = categories.find(
    (c) => c.id === currentFilters.category
  )?.name ?? null;

  const activeFilterCount = [
    currentFilters.category,
    currentFilters.size,
    currentFilters.minPrice || currentFilters.maxPrice,
    currentFilters.inStock,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-4 py-5 mb-8">
      {/* Filter + Sort bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Filter icon label */}
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-base-content/40 mr-1 select-none">
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2} />
            Filter
          </div>

          {/* Category */}
          <FilterDropdown
            label={currentCategoryName ?? 'Category'}
            active={!!currentFilters.category}
          >
            <DropdownItem
              onClick={() => set('category', '')}
              active={!currentFilters.category}
            >
              All Categories
            </DropdownItem>
            {categories.map((cat) => (
              <DropdownItem
                key={cat.id}
                onClick={() => set('category', cat.id)}
                active={currentFilters.category === cat.id}
              >
                {cat.name}
              </DropdownItem>
            ))}
          </FilterDropdown>

          {/* Size */}
          <FilterDropdown label={String(currentFilters.size || 'Size')} active={!!currentFilters.size}>
            <DropdownItem onClick={() => set('size', '')} active={!currentFilters.size}>
              All Sizes
            </DropdownItem>
            {SIZES.map((size) => (
              <DropdownItem
                key={size}
                onClick={() => set('size', size)}
                active={currentFilters.size === size}
              >
                {size}
              </DropdownItem>
            ))}
          </FilterDropdown>

          {/* Price */}
          <FilterDropdown
            label={currentPriceLabel ?? 'Price'}
            active={!!(currentFilters.minPrice || currentFilters.maxPrice)}
          >
            {PRICE_OPTIONS.map((opt) => (
              <DropdownItem
                key={opt.label}
                onClick={() => {
                  onFilterChange({
                    ...currentFilters,
                    minPrice: opt.min,
                    maxPrice: opt.max,
                  });
                }}
                active={
                  currentFilters.minPrice === opt.min &&
                  currentFilters.maxPrice === opt.max
                }
              >
                {opt.label}
              </DropdownItem>
            ))}
          </FilterDropdown>

          {/* In stock toggle */}
          <button
            type="button"
            onClick={() => set('inStock', !currentFilters.inStock)}
            className={`flex items-center gap-1.5 h-9 px-4 rounded-full border text-[12px] font-semibold uppercase tracking-[0.07em] transition-all duration-150 ${
              currentFilters.inStock
                ? 'bg-[var(--spring-green-dark)] text-white border-[var(--spring-green-dark)] shadow-sm'
                : 'bg-white border-base-200 text-base-content/70 hover:border-base-300 hover:text-base-content'
            }`}
          >
            In Stock
          </button>

          {/* Clear all */}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="flex items-center gap-1 h-9 px-3 rounded-full text-[11px] font-semibold text-base-content/50 hover:text-base-content transition-colors"
            >
              <X className="w-3 h-3" strokeWidth={2.5} />
              Clear ({activeFilterCount})
            </button>
          )}
        </div>

        {/* Right: sort */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-base-content/40 select-none">
            Sort
          </span>
          <FilterDropdown
            label={currentSortLabel ?? 'Recommended'}
            active={!!currentFilters.sort}
          >
            {SORT_OPTIONS.map((opt) => (
              <DropdownItem
                key={opt.value}
                onClick={() => set('sort', opt.value)}
                active={currentFilters.sort === opt.value}
              >
                {opt.label}
              </DropdownItem>
            ))}
          </FilterDropdown>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-base-200/70" />
    </div>
  );
};
