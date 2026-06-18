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
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-[#20251f]">Inventory Management</h1>
          <p className="text-sm text-[#6e7569] mt-1">Manage stock quantities and view movement history</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <InventoryStatsCards {...stats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-[#deded5]">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8e9687]" />
              <input
                type="text"
                placeholder="Search by product, SKU, size, or color..."
                className="input input-sm input-bordered w-full pl-9 focus:outline-none focus:ring-2 focus:ring-[var(--spring-green)] bg-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-auto">
              <select
                className="select select-sm select-bordered w-full sm:w-48 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--spring-green)]"
                value={stockStatusFilter}
                onChange={(e) => setStockStatusFilter(e.target.value)}
              >
                <option value="ALL">All Stock Status</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>
          </div>

          {isLoadingProducts ? (
            <div className="bg-white p-8 rounded-xl shadow-sm border border-[#deded5] flex justify-center">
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

        <div className="xl:col-span-1 space-y-4">
          <h2 className="text-lg font-bold text-[#20251f]">Recent Movements</h2>
          <StockMovementTable movements={movements} isLoading={isLoadingMovements} />
        </div>
      </div>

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
