'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { InventoryStatsCards } from './InventoryStatsCards';
import { InventoryStockTable } from './InventoryStockTable';
import { StockMovementTable } from './StockMovementTable';
import { StockActionModal, StockActionType } from './StockActionModal';
import { productService } from '@/services/productService';
import { inventoryService } from '@/services/inventoryService';
import { Product } from '@/types/product';
import { StockMovement, VariantStockRow } from '@/types/inventory';
import { Search } from 'lucide-react';

export const InventoryManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingMovements, setIsLoadingMovements] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState<string>('ALL'); // ALL, IN_STOCK, LOW_STOCK, OUT_OF_STOCK

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalActionType, setModalActionType] = useState<StockActionType>('STOCK_IN');
  const [selectedVariant, setSelectedVariant] = useState<VariantStockRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const response = await productService.getAdminProducts({ size: 1000 }); // Assuming high size to get most products for client side search/filter
      if (response.success && response.data) {
        setProducts(response.data.content || []);
      } else {
        setError(response.message || 'Failed to fetch products');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching products');
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  const fetchMovements = useCallback(async () => {
    setIsLoadingMovements(true);
    try {
      const response = await inventoryService.getStockMovements({ size: 20 });
      if (response.success && response.data) {
        setMovements(response.data.content || []);
      }
    } catch (err) {
      console.error('Failed to fetch stock movements:', err);
    } finally {
      setIsLoadingMovements(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchProducts();
    void fetchMovements();
  }, [fetchProducts, fetchMovements]);

  const variantsList = useMemo(() => {
    const list: VariantStockRow[] = [];
    products.forEach((product) => {
      if (product.variants) {
        product.variants.forEach((variant) => {
          list.push({
            productId: product.id,
            productName: product.name,
            variantId: variant.id,
            sku: variant.sku,
            size: variant.size,
            color: variant.color,
            price: variant.price,
            availableQuantity: variant.availableQuantity,
            damagedQuantity: variant.damagedQuantity || 0,
            active: variant.isActive,
          });
        });
      }
    });
    return list;
  }, [products]);

  const filteredVariants = useMemo(() => {
    return variantsList.filter((v) => {
      const matchesSearch =
        v.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.size && v.size.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (v.color && v.color.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (stockStatusFilter === 'IN_STOCK') return v.availableQuantity > 5;
      if (stockStatusFilter === 'LOW_STOCK') return v.availableQuantity > 0 && v.availableQuantity <= 5;
      if (stockStatusFilter === 'OUT_OF_STOCK') return v.availableQuantity === 0;

      return true;
    });
  }, [variantsList, searchQuery, stockStatusFilter]);

  const stats = useMemo(() => {
    let totalAvailable = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let damagedCount = 0;

    variantsList.forEach((v) => {
      totalAvailable += v.availableQuantity;
      damagedCount += v.damagedQuantity || 0;
      if (v.availableQuantity === 0) {
        outOfStockCount++;
      } else if (v.availableQuantity <= 5) {
        lowStockCount++;
      }
    });

    return { totalAvailable, lowStockCount, outOfStockCount, damagedCount };
  }, [variantsList]);

  const openModal = (variant: VariantStockRow, type: StockActionType) => {
    setSelectedVariant(variant);
    setModalActionType(type);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (quantity: number, reason: string) => {
    if (!selectedVariant) return;

    setIsSubmitting(true);
    try {
      if (modalActionType === 'STOCK_IN') {
        await inventoryService.stockIn({
          variantId: selectedVariant.variantId,
          quantity,
          reason,
        });
      } else if (modalActionType === 'MARK_DAMAGED') {
        await inventoryService.markDamaged({
          variantId: selectedVariant.variantId,
          quantity,
          reason,
        });
      } else if (modalActionType === 'ADJUST') {
        await inventoryService.adjustStock({
          variantId: selectedVariant.variantId,
          newAvailableQuantity: quantity,
          reason,
        });
      }

      setIsModalOpen(false);
      // Refresh data
      fetchProducts();
      fetchMovements();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">Inventory Management</h1>
          <p className="mt-2 text-sm font-medium text-[#6b7367]">Manage stock quantities and view movement history</p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-5 py-3.5 shadow-sm">
          <span className="mt-0.5 text-[#dc2626]">⚠</span>
          <p className="text-sm font-medium text-[#991b1b]">{error}</p>
        </div>
      )}

      {/* Stats */}
      <InventoryStatsCards {...stats} />

      {/* Search & Filter */}
      <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[#edf0e8] p-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative flex-1 lg:max-w-md">
            <span className="sr-only">Search variants</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e9687]" />
            <input
              type="search"
              placeholder="Search by product, SKU, size, or color…"
              className="h-11 w-full rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] pl-11 pr-4 text-sm font-medium text-[#30352e] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>
          <label className="relative w-full sm:w-56">
            <span className="sr-only">Filter by stock status</span>
            <select
              className="h-11 w-full appearance-none rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] pl-4 pr-9 text-sm font-bold text-[#596052] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              value={stockStatusFilter}
              onChange={(e) => setStockStatusFilter(e.target.value)}
            >
              <option value="ALL">All Stock Status</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
          </label>
        </div>

        {/* Stock Table */}
        <div className="p-4">
          {isLoadingProducts ? (
            <div className="flex items-center justify-center py-16">
              <span className="loading loading-spinner loading-lg text-[var(--spring-olive)]"></span>
            </div>
          ) : (
            <InventoryStockTable
              variants={filteredVariants}
              onStockIn={(v) => openModal(v, 'STOCK_IN')}
              onMarkDamaged={(v) => openModal(v, 'MARK_DAMAGED')}
              onAdjust={(v) => openModal(v, 'ADJUST')}
            />
          )}
        </div>
      </section>

      {/* Recent Movements — full width below stock table */}
      <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#edf0e8] px-5 py-4">
          <h2 className="text-lg font-bold text-[#20251f]">Recent Movements</h2>
          <span className="text-xs font-medium text-[#9ca194]">Latest {movements.length} entries</span>
        </div>
        <div className="p-5">
          <StockMovementTable movements={movements} isLoading={isLoadingMovements} />
        </div>
      </section>

      {/* Stock Action Modal */}
      <StockActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        actionType={modalActionType}
        variant={selectedVariant}
        onSubmit={handleModalSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};
