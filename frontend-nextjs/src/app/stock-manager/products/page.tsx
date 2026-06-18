'use client';

import { FormEvent, Fragment, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Boxes,
  CheckCircle2,
  Download,
  Edit3,
  Filter,
  ImageIcon,
  Package,
  PackageCheck,
  Plus,
  Printer,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Tag,
  Undo2,
  X,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StockManagerLayout } from '@/components/layout/StockManagerLayout';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { useAuthContext } from '@/context/AuthContext';
import { productService } from '@/services/productService';
import { inventoryService } from '@/services/inventoryService';
import {
  Category,
  CreateProductRequest,
  Product,
  ProductVariantRequest,
  ProductVariant,
  ProductStatus,
  UpdateProductRequest,
} from '@/types/product';

type ProductFormMode = 'create' | 'edit';
type ProductListView = 'ACTIVE' | 'DEACTIVATED';

interface ProductFormState {
  name: string;
  description: string;
  categoryId: string;
  basePrice: string;
  material: string;
  fitType: string;
  targetGender: string;
  careInstructions: string;
  status: ProductStatus;
  imageUrl: string;
  imageAltText: string;
  variantSizes: string;
  variantColors: string;
  variantPrice: string;
  availableQuantity: string;
  lowStockThreshold: string;
  skuSalt: string;
}

interface CategoryFormState {
  name: string;
  description: string;
}

interface QuantityFormState {
  variantId: string;
  availableQuantity: string;
  damagedQuantity: string;
  reservedQuantity: string;
  lowStockThreshold: string;
  reason: string;
}

const emptyProductForm: ProductFormState = {
  name: '',
  description: '',
  categoryId: '',
  basePrice: '',
  material: '',
  fitType: '',
  targetGender: '',
  careInstructions: '',
  status: 'ACTIVE',
  imageUrl: '',
  imageAltText: '',
  variantSizes: 'S, M, L',
  variantColors: '',
  variantPrice: '',
  availableQuantity: '0',
  lowStockThreshold: '2',
  skuSalt: '',
};

const emptyCategoryForm: CategoryFormState = {
  name: '',
  description: '',
};

const emptyQuantityForm: QuantityFormState = {
  variantId: '',
  availableQuantity: '',
  damagedQuantity: '',
  reservedQuantity: '',
  lowStockThreshold: '',
  reason: '',
};

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
const numberFormatter = new Intl.NumberFormat('en-US');

export default function StockProductsPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER', 'STOCK_MANAGER']}>
      <RoleAwareLayout>
        <ProductManagementContent />
      </RoleAwareLayout>
    </ProtectedRoute>
  );
}

function RoleAwareLayout({ children }: { children: ReactNode }) {
  const { role } = useAuthContext();

  if (role === 'OWNER') {
    return <AdminLayout>{children}</AdminLayout>;
  }

  return <StockManagerLayout>{children}</StockManagerLayout>;
}

function ProductManagementContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [listView, setListView] = useState<ProductListView>('ACTIVE');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<ProductFormMode | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductFormState>(emptyProductForm);
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>(emptyCategoryForm);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionProductId, setActionProductId] = useState<string | null>(null);
  const [pendingDeactivate, setPendingDeactivate] = useState<Product | null>(null);
  const [pendingReactivate, setPendingReactivate] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantityForm, setQuantityForm] = useState<QuantityFormState>(emptyQuantityForm);
  const [isAdjustingStock, setIsAdjustingStock] = useState(false);

  const loadProducts = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const [productResponse, categoryResponse] = await Promise.all([
        productService.getAdminProducts({
          categoryId: categoryId || undefined,
          status: listView,
          page: 0,
          size: 100,
          sort: 'createdAt,desc',
        }),
        productService.getCategories(),
      ]);

      setProducts(productResponse.data.content);
      setTotalElements(productResponse.data.totalElements);
      setCategories(categoryResponse.data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load products.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [categoryId, listView]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadProducts();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    if (!term) {
      return products;
    }

    return products.filter((product) => {
      const nameMatch = product.name.toLowerCase().includes(term);
      const skuMatch = product.variants.some((variant) => variant.sku.toLowerCase().includes(term));
      return nameMatch || skuMatch;
    });
  }, [products, searchTerm]);

  const stats = useMemo(() => {
    const variants = products.flatMap((product) => product.variants);
    const lowStockCount = variants.filter((variant) => isLowStock(variant.availableQuantity, variant.lowStockThreshold)).length;
    const activeVariantCount = variants.filter((variant) => variant.isActive).length;

    return {
      listedProducts: totalElements,
      visibleProducts: products.length,
      activeVariants: activeVariantCount,
      lowStockCount,
      categoryCount: categories.length,
    };
  }, [categories.length, products, totalElements]);

  const selectedCategoryName = categories.find((category) => category.id === categoryId)?.name;
  const listViewLabel = listView === 'ACTIVE' ? 'active products' : 'deactivated products';

  const openCreateModal = () => {
    setEditingProduct(null);
    setProductForm({
      ...emptyProductForm,
      categoryId: categoryId || categories[0]?.id || '',
      skuSalt: generateSkuSalt(),
    });
    setFormMode('create');
    setError(null);
    setSuccessMessage(null);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm(productToFormState(product));
    setFormMode('edit');
    setError(null);
    setSuccessMessage(null);
  };

  const closeProductModal = () => {
    if (isSubmitting) {
      return;
    }

    setFormMode(null);
    setEditingProduct(null);
    setProductForm(emptyProductForm);
  };

  const handleProductSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (formMode === 'create') {
        const selectedCategory = categories.find((category) => category.id === productForm.categoryId);
        const payload = buildCreatePayload(productForm, selectedCategory?.name);
        if (!payload.variants || payload.variants.length === 0) {
          throw new Error('Add at least one size and one color before creating a product.');
        }
        const response = await productService.createProduct(payload);
        setSuccessMessage(`${response.data.name} was created.`);
      } else if (formMode === 'edit' && editingProduct) {
        const payload = buildUpdatePayload(productForm);
        const response = await productService.updateProduct(editingProduct.id, payload);
        setSuccessMessage(`${response.data.name} was updated.`);
      }

      setFormMode(null);
      setEditingProduct(null);
      setProductForm(emptyProductForm);
      await loadProducts(true);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategorySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const payload = {
        name: categoryForm.name.trim(),
        description: normalizeOptionalString(categoryForm.description),
      };
      const response = await productService.createCategory(payload);
      setCategories((current) => [...current, response.data].sort((a, b) => a.name.localeCompare(b.name)));
      setCategoryId(response.data.id);
      setProductForm((current) => ({ ...current, categoryId: response.data.id }));
      setCategoryForm(emptyCategoryForm);
      setIsCategoryModalOpen(false);
      setSuccessMessage(`${response.data.name} category was created.`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to create category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeactivate = async () => {
    if (!pendingDeactivate) {
      return;
    }

    setActionProductId(pendingDeactivate.id);
    setError(null);
    setSuccessMessage(null);

    try {
      await productService.deactivateProduct(pendingDeactivate.id);
      setSuccessMessage(`${pendingDeactivate.name} was deactivated.`);
      setPendingDeactivate(null);
      await loadProducts(true);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to deactivate product.');
    } finally {
      setActionProductId(null);
    }
  };

  const confirmReactivate = async () => {
    if (!pendingReactivate) {
      return;
    }

    setActionProductId(pendingReactivate.id);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await productService.reactivateProduct(pendingReactivate.id);
      setSuccessMessage(`${response.data.name} was reactivated.`);
      setPendingReactivate(null);
      await loadProducts(true);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to reactivate product.');
    } finally {
      setActionProductId(null);
    }
  };

  const openVariantPanel = (product: Product) => {
    setSelectedProduct(product);
    setQuantityForm(emptyQuantityForm);
    setError(null);
    setSuccessMessage(null);
  };

  const closeVariantPanel = () => {
    if (isAdjustingStock) {
      return;
    }

    setSelectedProduct(null);
    setQuantityForm(emptyQuantityForm);
  };

  const startQuantityEdit = (variant: ProductVariant) => {
    setQuantityForm({
      variantId: variant.id,
      availableQuantity: String(variant.availableQuantity),
      damagedQuantity: String(variant.damagedQuantity ?? 0),
      reservedQuantity: String(variant.reservedQuantity ?? 0),
      lowStockThreshold: String(variant.lowStockThreshold ?? 2),
      reason: 'Manual correction after stock count',
    });
  };

  const handleQuantitySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedProduct || !quantityForm.variantId) {
      return;
    }

    setIsAdjustingStock(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const nextQuantities = {
        availableQuantity: parseWholeNumber(quantityForm.availableQuantity),
        damagedQuantity: parseWholeNumber(quantityForm.damagedQuantity),
        reservedQuantity: parseWholeNumber(quantityForm.reservedQuantity),
        lowStockThreshold: parseWholeNumber(quantityForm.lowStockThreshold),
      };
      await inventoryService.updateVariantQuantities({
        variantId: quantityForm.variantId,
        ...nextQuantities,
        reason: quantityForm.reason.trim(),
      });

      const updatedProducts = products.map((product) =>
        product.id === selectedProduct.id
          ? {
              ...product,
              variants: product.variants.map((variant) =>
                variant.id === quantityForm.variantId
                  ? { ...variant, ...nextQuantities }
                  : variant
              ),
            }
          : product
      );
      const updatedSelectedProduct = updatedProducts.find((product) => product.id === selectedProduct.id) || null;

      setProducts(updatedProducts);
      setSelectedProduct(updatedSelectedProduct);
      setQuantityForm(emptyQuantityForm);
      setSuccessMessage('Variant quantity was updated.');
      await loadProducts(true);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to update variant quantity.');
    } finally {
      setIsAdjustingStock(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading product management..." />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">Product Management</h1>
          <p className="mt-2 text-sm font-medium text-[#6b7367]">
            {selectedCategoryName ? `${selectedCategoryName} ${listViewLabel}` : `Catalogue view for ${listViewLabel}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <IconButton
            label="Create category"
            icon={Tag}
            onClick={() => setIsCategoryModalOpen(true)}
            variant="secondary"
          />
          <IconButton label="Add product" icon={Plus} onClick={openCreateModal} />
        </div>
      </div>

      {error && <ErrorMessage title="Product action failed" message={error} />}
      {successMessage && (
        <div className="alert border border-[#c9dfbd] bg-[#edf6e8] text-[#36552d] shadow-sm">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-sm font-semibold">{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Listed Products"
          value={stats.listedProducts}
          detail={`${formatNumber(stats.visibleProducts)} loaded in this view`}
          icon={Package}
          tone="green"
        />
        <MetricCard
          label="Active Variants"
          value={stats.activeVariants}
          detail="Across loaded products"
          icon={PackageCheck}
          tone="blue"
        />
        <MetricCard
          label="Low Stock Alerts"
          value={stats.lowStockCount}
          detail="Variants at or below threshold"
          icon={AlertTriangle}
          tone="rose"
        />
        <MetricCard
          label="Categories"
          value={stats.categoryCount}
          detail="Active category options"
          icon={Boxes}
          tone="amber"
        />
      </div>

      <section className="rounded-lg border border-[#d9ddd1] bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[#edf0e8] p-4">
          <div className="flex flex-wrap gap-2">
            <StatusTab
              label="Active"
              count={listView === 'ACTIVE' ? totalElements : undefined}
              isActive={listView === 'ACTIVE'}
              onClick={() => setListView('ACTIVE')}
            />
            <StatusTab
              label="Deactivated"
              count={listView === 'DEACTIVATED' ? totalElements : undefined}
              isActive={listView === 'DEACTIVATED'}
              onClick={() => setListView('DEACTIVATED')}
            />
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <label className="relative flex-1 sm:max-w-md">
              <span className="sr-only">Filter products</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e9687]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Filter by product name or SKU..."
                className="h-11 w-full rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] pl-11 pr-4 text-sm font-medium text-[#30352e] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              />
            </label>

            <label className="relative sm:w-64">
              <span className="sr-only">Filter by category</span>
              <Filter className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e9687]" />
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="h-11 w-full appearance-none rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] pl-11 pr-9 text-sm font-bold text-[#596052] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadProducts(true)}
              disabled={isRefreshing}
              title="Refresh products"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#596052] transition hover:bg-[#f1f3ed] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              title="Download"
              className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg text-[#9ca194]"
              disabled
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Print"
              className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg text-[#9ca194]"
              disabled
            >
              <Printer className="h-4 w-4" />
            </button>
          </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e4dc] text-xs uppercase text-[#7b8275]">
                <th className="px-5 py-4 font-bold">Product</th>
                <th className="px-5 py-4 font-bold">SKU</th>
                <th className="px-5 py-4 font-bold">Category</th>
                <th className="px-5 py-4 font-bold">Price</th>
                <th className="px-5 py-4 font-bold">Stock</th>
                <th className="px-5 py-4 font-bold">Status</th>
                <th className="px-5 py-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0e8]">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    onOpen={openVariantPanel}
                    onEdit={openEditModal}
                    onDeactivate={setPendingDeactivate}
                    onReactivate={setPendingReactivate}
                    isDeactivating={actionProductId === product.id}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#edf2e8] text-[var(--spring-olive)]">
                        <Package className="h-5 w-5" />
                      </span>
                      <p className="mt-4 text-base font-bold text-[#2f352d]">No products found</p>
                      <p className="mt-1 text-sm text-[#7b8275]">
                        Adjust the filters or add a product to this catalogue view.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {formMode && (
        <ProductModal
          mode={formMode}
          form={productForm}
          categories={categories}
          isSubmitting={isSubmitting}
          onClose={closeProductModal}
          onChange={setProductForm}
          onSubmit={handleProductSubmit}
        />
      )}

      {pendingReactivate && (
        <ConfirmReactivateModal
          product={pendingReactivate}
          isSubmitting={actionProductId === pendingReactivate.id}
          onCancel={() => setPendingReactivate(null)}
          onConfirm={() => void confirmReactivate()}
        />
      )}

      {isCategoryModalOpen && (
        <CategoryModal
          form={categoryForm}
          isSubmitting={isSubmitting}
          onClose={() => setIsCategoryModalOpen(false)}
          onChange={setCategoryForm}
          onSubmit={handleCategorySubmit}
        />
      )}

      {pendingDeactivate && (
        <ConfirmModal
          product={pendingDeactivate}
          isSubmitting={actionProductId === pendingDeactivate.id}
          onCancel={() => setPendingDeactivate(null)}
          onConfirm={() => void confirmDeactivate()}
        />
      )}

      {selectedProduct && (
        <VariantPanel
          product={selectedProduct}
          quantityForm={quantityForm}
          isSubmitting={isAdjustingStock}
          onClose={closeVariantPanel}
          onEditQuantity={startQuantityEdit}
          onQuantityFormChange={setQuantityForm}
          onQuantitySubmit={handleQuantitySubmit}
        />
      )}
    </div>
  );
}

interface ProductRowProps {
  product: Product;
  onOpen: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDeactivate: (product: Product) => void;
  onReactivate: (product: Product) => void;
  isDeactivating: boolean;
}

function ProductRow({ product, onOpen, onEdit, onDeactivate, onReactivate, isDeactivating }: ProductRowProps) {
  const primaryVariant = getPrimaryVariant(product);
  const primaryImage = getPrimaryImage(product);
  const stock = getTotalAvailableStock(product);
  const lowStock = product.variants.some((variant) => isLowStock(variant.availableQuantity, variant.lowStockThreshold));
  const statusClasses = product.status === 'DEACTIVATED'
    ? 'bg-[#edf0e8] text-[#596052]'
    : lowStock
      ? 'bg-[#f8e9e6] text-[#8f4037]'
      : product.status === 'ACTIVE'
      ? 'bg-[#e5f4dc] text-[#3e7a35]'
      : 'bg-[#edf0e8] text-[#596052]';
  const statusLabel = product.status === 'DEACTIVATED' ? 'Deactivated' : lowStock ? 'Low Stock' : formatStatus(product.status);

  return (
    <tr
      onClick={() => onOpen(product)}
      className="cursor-pointer transition hover:bg-[#fbfbf8]"
      title="View product variants"
    >
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#edf0e8]">
            {primaryImage ? (
              <span
                role="img"
                aria-label={primaryImage.altText || product.name}
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url("${primaryImage.imageUrl}")` }}
              />
            ) : (
              <ImageIcon className="h-5 w-5 text-[#8e9687]" />
            )}
          </div>
          <div className="min-w-0">
            <p className="max-w-[180px] truncate font-bold text-[#2f352d]">{product.name}</p>
            <p className="mt-1 max-w-[180px] truncate text-xs font-medium text-[#7b8275]">
              {[product.material, product.fitType].filter(Boolean).join(' · ') || product.targetGender || 'Catalogue item'}
            </p>
          </div>
        </div>
      </td>
      <td className="px-5 py-4 text-xs font-semibold text-[#596052]">{primaryVariant?.sku || '--'}</td>
      <td className="px-5 py-4">
        <span className="rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-bold text-[var(--spring-olive)]">
          {product.category?.name || 'Unassigned'}
        </span>
      </td>
      <td className="px-5 py-4 font-bold text-[#2f352d]">{formatCurrency(primaryVariant?.price ?? product.basePrice)}</td>
      <td className="px-5 py-4 font-semibold text-[#596052]">{formatNumber(stock)}</td>
      <td className="px-5 py-4">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${statusClasses}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusLabel}
        </span>
      </td>
      <td className="px-5 py-4">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            title="Edit product"
            onClick={(event) => {
              event.stopPropagation();
              onEdit(product);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#596052] transition hover:bg-[#edf2e8] hover:text-[var(--spring-olive)]"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          {product.status === 'DEACTIVATED' ? (
            <button
              type="button"
              title="Reactivate product"
              onClick={(event) => {
                event.stopPropagation();
                onReactivate(product);
              }}
              disabled={isDeactivating}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--spring-olive)] transition hover:bg-[#edf2e8] disabled:opacity-60"
            >
              {isDeactivating ? <span className="loading loading-spinner loading-xs" /> : <Undo2 className="h-4 w-4" />}
            </button>
          ) : (
            <button
              type="button"
              title="Deactivate product"
              onClick={(event) => {
                event.stopPropagation();
                onDeactivate(product);
              }}
              disabled={isDeactivating}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8a4039] transition hover:bg-[#f8e9e6] disabled:opacity-60"
            >
              {isDeactivating ? <span className="loading loading-spinner loading-xs" /> : <Archive className="h-4 w-4" />}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

interface ProductModalProps {
  mode: ProductFormMode;
  form: ProductFormState;
  categories: Category[];
  isSubmitting: boolean;
  onClose: () => void;
  onChange: (form: ProductFormState) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function ProductModal({ mode, form, categories, isSubmitting, onClose, onChange, onSubmit }: ProductModalProps) {
  const isCreate = mode === 'create';
  const selectedCategory = categories.find((category) => category.id === form.categoryId);
  const variantDrafts = isCreate ? buildVariantDrafts(form, selectedCategory?.name) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/45 p-4">
      <form onSubmit={onSubmit} className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-2xl">
        <ModalHeader title={isCreate ? 'Add New Product' : 'Edit Product'} onClose={onClose} />

        <div className="grid gap-5 p-5 lg:grid-cols-2">
          <FormField label="Product name">
            <input
              required
              value={form.name}
              onChange={(event) => onChange({ ...form, name: event.target.value })}
              className="admin-input"
            />
          </FormField>

          <FormField label="Category">
            <select
              required
              value={form.categoryId}
              onChange={(event) => onChange({ ...form, categoryId: event.target.value })}
              className="admin-input"
            >
              <option value="">Choose category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Base price">
            <input
              required
              min="0.01"
              step="0.01"
              type="number"
              value={form.basePrice}
              onChange={(event) => onChange({ ...form, basePrice: event.target.value })}
              className="admin-input"
            />
          </FormField>

          <FormField label="Status">
            <select
              value={form.status}
              onChange={(event) => onChange({ ...form, status: event.target.value as ProductStatus })}
              className="admin-input"
            >
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="OUT_OF_STOCK">Out of stock</option>
              <option value="DEACTIVATED">Deactivated</option>
            </select>
          </FormField>

          <FormField label="Material">
            <input
              value={form.material}
              onChange={(event) => onChange({ ...form, material: event.target.value })}
              className="admin-input"
            />
          </FormField>

          <FormField label="Fit type">
            <input
              value={form.fitType}
              onChange={(event) => onChange({ ...form, fitType: event.target.value })}
              className="admin-input"
            />
          </FormField>

          <FormField label="Target gender">
            <input
              value={form.targetGender}
              onChange={(event) => onChange({ ...form, targetGender: event.target.value })}
              className="admin-input"
            />
          </FormField>

          <FormField label="Image URL">
            <input
              type="url"
              value={form.imageUrl}
              onChange={(event) => onChange({ ...form, imageUrl: event.target.value })}
              className="admin-input"
              disabled={!isCreate}
            />
          </FormField>

          <FormField label="Description" className="lg:col-span-2">
            <textarea
              value={form.description}
              onChange={(event) => onChange({ ...form, description: event.target.value })}
              className="admin-input min-h-24 resize-y"
            />
          </FormField>

          <FormField label="Care instructions" className="lg:col-span-2">
            <textarea
              value={form.careInstructions}
              onChange={(event) => onChange({ ...form, careInstructions: event.target.value })}
              className="admin-input min-h-20 resize-y"
            />
          </FormField>

          {isCreate && (
            <div className="space-y-5 rounded-lg border border-[#e1e4dc] bg-[#fafaf7] p-4 lg:col-span-2">
              <div className="grid gap-5 lg:grid-cols-3">
                <FormField label="Sizes">
                  <input
                    required
                    value={form.variantSizes}
                    onChange={(event) => onChange({ ...form, variantSizes: event.target.value })}
                    placeholder="S, M, L, XL"
                    className="admin-input bg-white"
                  />
                </FormField>
                <FormField label="Colors">
                  <input
                    required
                    value={form.variantColors}
                    onChange={(event) => onChange({ ...form, variantColors: event.target.value })}
                    placeholder="Black, Ivory, Sage"
                    className="admin-input bg-white"
                  />
                </FormField>
                <FormField label="SKU salt">
                  <div className="flex gap-2">
                    <input
                      required
                      value={form.skuSalt}
                      onChange={(event) => onChange({ ...form, skuSalt: normalizeSkuSalt(event.target.value) })}
                      className="admin-input bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => onChange({ ...form, skuSalt: generateSkuSalt() })}
                      title="Regenerate SKU salt"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#dfe3d8] bg-white text-[#596052] transition hover:bg-[#edf2e8]"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </FormField>
                <FormField label="Variant price">
                  <input
                    required
                    min="0.01"
                    step="0.01"
                    type="number"
                    value={form.variantPrice}
                    onChange={(event) => onChange({ ...form, variantPrice: event.target.value })}
                    className="admin-input bg-white"
                  />
                </FormField>
                <FormField label="Available quantity">
                  <input
                    min="0"
                    step="1"
                    type="number"
                    value={form.availableQuantity}
                    onChange={(event) => onChange({ ...form, availableQuantity: event.target.value })}
                    className="admin-input bg-white"
                  />
                </FormField>
                <FormField label="Low stock threshold">
                  <input
                    min="0"
                    step="1"
                    type="number"
                    value={form.lowStockThreshold}
                    onChange={(event) => onChange({ ...form, lowStockThreshold: event.target.value })}
                    className="admin-input bg-white"
                  />
                </FormField>
              </div>

              <div className="rounded-lg border border-[#e1e4dc] bg-white">
                <div className="flex items-center justify-between border-b border-[#edf0e8] px-4 py-3">
                  <p className="text-sm font-bold text-[#2f352d]">Generated variants</p>
                  <span className="rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-bold text-[var(--spring-olive)]">
                    {variantDrafts.length} SKUs
                  </span>
                </div>
                {variantDrafts.length > 0 ? (
                  <div className="max-h-56 overflow-auto">
                    <table className="w-full min-w-[620px] text-left text-xs">
                      <thead className="sticky top-0 bg-white text-[#7b8275]">
                        <tr className="border-b border-[#edf0e8]">
                          <th className="px-4 py-3 font-bold uppercase">Size</th>
                          <th className="px-4 py-3 font-bold uppercase">Color</th>
                          <th className="px-4 py-3 font-bold uppercase">SKU</th>
                          <th className="px-4 py-3 text-right font-bold uppercase">Price</th>
                          <th className="px-4 py-3 text-right font-bold uppercase">Stock</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#edf0e8]">
                        {variantDrafts.map((variant) => (
                          <tr key={variant.sku}>
                            <td className="px-4 py-3 font-semibold text-[#2f352d]">{variant.size}</td>
                            <td className="px-4 py-3 font-semibold text-[#2f352d]">{variant.color}</td>
                            <td className="px-4 py-3 font-mono text-[#596052]">{variant.sku}</td>
                            <td className="px-4 py-3 text-right font-semibold text-[#2f352d]">
                              {formatCurrency(variant.price)}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-[#596052]">
                              {formatNumber(variant.availableQuantity ?? 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="px-4 py-6 text-sm font-medium text-[#7b8275]">
                    Add at least one size and one color to preview generated SKUs.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <ModalFooter
          submitLabel={isCreate ? 'Create Product' : 'Save Changes'}
          isSubmitting={isSubmitting}
          onCancel={onClose}
        />
      </form>
    </div>
  );
}

interface CategoryModalProps {
  form: CategoryFormState;
  isSubmitting: boolean;
  onClose: () => void;
  onChange: (form: CategoryFormState) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function CategoryModal({ form, isSubmitting, onClose, onChange, onSubmit }: CategoryModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/45 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-lg rounded-lg bg-white shadow-2xl">
        <ModalHeader title="Create Category" onClose={onClose} />
        <div className="space-y-5 p-5">
          <FormField label="Category name">
            <input
              required
              value={form.name}
              onChange={(event) => onChange({ ...form, name: event.target.value })}
              className="admin-input"
            />
          </FormField>
          <FormField label="Description">
            <textarea
              value={form.description}
              onChange={(event) => onChange({ ...form, description: event.target.value })}
              className="admin-input min-h-24 resize-y"
            />
          </FormField>
        </div>
        <ModalFooter submitLabel="Create Category" isSubmitting={isSubmitting} onCancel={onClose} />
      </form>
    </div>
  );
}

function ConfirmModal({
  product,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  product: Product;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/45 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f8e9e6] text-[#8a4039]">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#20251f]">Deactivate product?</h2>
            <p className="mt-2 text-sm text-[#6b7367]">
              {product.name} will be removed from the active storefront catalogue.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn h-11 min-h-11 rounded-lg bg-white">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="btn h-11 min-h-11 rounded-lg border-0 bg-[#8a4039] text-white hover:bg-[#71332e]"
          >
            {isSubmitting && <span className="loading loading-spinner loading-xs" />}
            Deactivate
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmReactivateModal({
  product,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  product: Product;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/45 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#edf2e8] text-[var(--spring-olive)]">
            <Undo2 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[#20251f]">Reactivate product?</h2>
            <p className="mt-2 text-sm text-[#6b7367]">
              {product.name} and its variants will return to the active storefront catalogue.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="btn h-11 min-h-11 rounded-lg bg-white">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="btn h-11 min-h-11 rounded-lg border-0 bg-[var(--spring-olive)] text-white hover:bg-[var(--spring-green-dark)]"
          >
            {isSubmitting && <span className="loading loading-spinner loading-xs" />}
            Reactivate
          </button>
        </div>
      </div>
    </div>
  );
}

interface VariantPanelProps {
  product: Product;
  quantityForm: QuantityFormState;
  isSubmitting: boolean;
  onClose: () => void;
  onEditQuantity: (variant: ProductVariant) => void;
  onQuantityFormChange: (form: QuantityFormState) => void;
  onQuantitySubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function VariantPanel({
  product,
  quantityForm,
  isSubmitting,
  onClose,
  onEditQuantity,
  onQuantityFormChange,
  onQuantitySubmit,
}: VariantPanelProps) {
  const totalStock = getTotalAvailableStock(product);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/45 p-4">
      <section className="max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-lg bg-white shadow-2xl">
        <ModalHeader title="Product Variants" onClose={onClose} />

        <div className="max-h-[calc(92vh-73px)] overflow-y-auto">
          <div className="border-b border-[#edf0e8] p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-2xl font-bold text-[#20251f]">{product.name}</p>
                <p className="mt-1 text-sm font-medium text-[#6b7367]">
                  {product.category?.name || 'Unassigned'} · {product.variants.length} variants
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <CompactInventoryStat label="Available" value={totalStock} />
                <CompactInventoryStat label="Damaged" value={getTotalDamagedStock(product)} />
                <CompactInventoryStat label="Reserved" value={getTotalReservedStock(product)} />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e1e4dc] text-xs uppercase text-[#7b8275]">
                  <th className="px-4 py-3 font-bold">SKU</th>
                  <th className="px-4 py-3 font-bold">Size</th>
                  <th className="px-4 py-3 font-bold">Color</th>
                  <th className="px-4 py-3 text-right font-bold">Price</th>
                  <th className="px-4 py-3 text-right font-bold">Available</th>
                  <th className="px-4 py-3 text-right font-bold">Damaged</th>
                  <th className="px-4 py-3 text-right font-bold">Reserved</th>
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0e8]">
                {product.variants.map((variant) => {
                  const isEditing = quantityForm.variantId === variant.id;

                  return (
                    <Fragment key={variant.id}>
                      <tr>
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-[#596052]">{variant.sku}</td>
                        <td className="px-4 py-4 font-semibold text-[#2f352d]">{variant.size || '--'}</td>
                        <td className="px-4 py-4 font-semibold text-[#2f352d]">{variant.color || '--'}</td>
                        <td className="px-4 py-4 text-right font-bold text-[#2f352d]">
                          {formatCurrency(variant.price)}
                        </td>
                        <td className="px-4 py-4 text-right font-bold text-[#2f352d]">
                          {formatNumber(variant.availableQuantity)}
                        </td>
                        <td className="px-4 py-4 text-right text-[#596052]">
                          {formatNumber(variant.damagedQuantity ?? 0)}
                        </td>
                        <td className="px-4 py-4 text-right text-[#596052]">
                          {formatNumber(variant.reservedQuantity ?? 0)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => onEditQuantity(variant)}
                            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#edf2e8] px-3 text-xs font-bold text-[var(--spring-olive)] transition hover:bg-[#e1ead8]"
                          >
                            <SlidersHorizontal className="h-4 w-4" />
                            Quantity
                          </button>
                        </td>
                      </tr>
                      {isEditing && (
                        <tr>
                          <td colSpan={8} className="bg-[#fafaf7] px-4 py-4">
                            <form onSubmit={onQuantitySubmit} className="grid gap-3 lg:grid-cols-4">
                              <FormField label="Available">
                                <input
                                  required
                                  min="0"
                                  step="1"
                                  type="number"
                                  value={quantityForm.availableQuantity}
                                  onChange={(event) => onQuantityFormChange({ ...quantityForm, availableQuantity: event.target.value })}
                                  className="admin-input bg-white"
                                />
                              </FormField>
                              <FormField label="Damaged">
                                <input
                                  required
                                  min="0"
                                  step="1"
                                  type="number"
                                  value={quantityForm.damagedQuantity}
                                  onChange={(event) => onQuantityFormChange({ ...quantityForm, damagedQuantity: event.target.value })}
                                  className="admin-input bg-white"
                                />
                              </FormField>
                              <FormField label="Reserved">
                                <input
                                  required
                                  min="0"
                                  step="1"
                                  type="number"
                                  value={quantityForm.reservedQuantity}
                                  onChange={(event) => onQuantityFormChange({ ...quantityForm, reservedQuantity: event.target.value })}
                                  className="admin-input bg-white"
                                />
                              </FormField>
                              <FormField label="Low stock threshold">
                                <input
                                  required
                                  min="0"
                                  step="1"
                                  type="number"
                                  value={quantityForm.lowStockThreshold}
                                  onChange={(event) => onQuantityFormChange({ ...quantityForm, lowStockThreshold: event.target.value })}
                                  className="admin-input bg-white"
                                />
                              </FormField>
                              <FormField label="Reason" className="lg:col-span-3">
                                <input
                                  required
                                  maxLength={500}
                                  value={quantityForm.reason}
                                  onChange={(event) => onQuantityFormChange({ ...quantityForm, reason: event.target.value })}
                                  className="admin-input bg-white"
                                />
                              </FormField>
                              <div className="flex items-end gap-2">
                                <button
                                  type="submit"
                                  disabled={isSubmitting}
                                  className="btn h-11 min-h-11 rounded-lg border-0 bg-[var(--spring-olive)] px-4 text-white hover:bg-[var(--spring-green-dark)]"
                                >
                                  {isSubmitting && <span className="loading loading-spinner loading-xs" />}
                                  Save
                                </button>
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={() => onQuantityFormChange(emptyQuantityForm)}
                                  className="btn h-11 min-h-11 rounded-lg bg-white px-4"
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

function CompactInventoryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-[#f6f7f3] px-4 py-3">
      <p className="text-xs font-bold uppercase text-[#7b8275]">{label}</p>
      <p className="mt-1 text-lg font-bold text-[#20251f]">{formatNumber(value)}</p>
    </div>
  );
}

function StatusTab({
  label,
  count,
  isActive,
  onClick,
}: {
  label: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
        isActive
          ? 'bg-[var(--spring-olive)] text-white shadow-sm'
          : 'bg-[#f6f7f3] text-[#596052] hover:bg-[#edf2e8] hover:text-[var(--spring-olive)]'
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`rounded-full px-2 py-0.5 text-xs ${isActive ? 'bg-white/20' : 'bg-white'}`}>
          {formatNumber(count)}
        </span>
      )}
    </button>
  );
}

interface MetricCardProps {
  label: string;
  value: number;
  detail: string;
  icon: typeof Package;
  tone: 'green' | 'blue' | 'rose' | 'amber';
}

function MetricCard({ label, value, detail, icon: Icon, tone }: MetricCardProps) {
  const toneClasses = {
    green: 'bg-[#edf2e8] text-[var(--spring-olive)]',
    blue: 'bg-[#e8f0f3] text-[#406579]',
    rose: 'bg-[#f8e9e6] text-[#8f4037]',
    amber: 'bg-[#f6eedf] text-[#8a6335]',
  };

  return (
    <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneClasses[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="text-sm font-bold text-[#6b7367]">{label}</p>
      <p className="mt-1 text-3xl font-bold text-[#20251f]">{formatNumber(value)}</p>
      <p className="mt-2 text-sm text-[#7b8275]">{detail}</p>
    </section>
  );
}

function IconButton({
  label,
  icon: Icon,
  onClick,
  variant = 'primary',
}: {
  label: string;
  icon: typeof Plus;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}) {
  const classes = variant === 'primary'
    ? 'bg-[var(--spring-olive)] text-white hover:bg-[var(--spring-green-dark)]'
    : 'bg-white text-[#4c5c44] hover:bg-[#edf2e8] border border-[#d9ddd1]';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold shadow-sm transition ${classes}`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-[#edf0e8] px-5 py-4">
      <h2 className="text-lg font-bold text-[#20251f]">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        title="Close"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#596052] transition hover:bg-[#f1f3ed]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function ModalFooter({
  submitLabel,
  isSubmitting,
  onCancel,
}: {
  submitLabel: string;
  isSubmitting: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex justify-end gap-3 border-t border-[#edf0e8] px-5 py-4">
      <button type="button" onClick={onCancel} className="btn h-11 min-h-11 rounded-lg bg-white">
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSubmitting}
        className="btn h-11 min-h-11 rounded-lg border-0 bg-[var(--spring-olive)] text-white hover:bg-[var(--spring-green-dark)]"
      >
        {isSubmitting && <span className="loading loading-spinner loading-xs" />}
        {submitLabel}
      </button>
    </div>
  );
}

function FormField({
  label,
  children,
  className = '',
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-xs font-bold uppercase text-[#6b7367]">{label}</span>
      {children}
    </label>
  );
}

function productToFormState(product: Product): ProductFormState {
  const primaryImage = getPrimaryImage(product);

  return {
    ...emptyProductForm,
    name: product.name,
    description: product.description || '',
    categoryId: product.category?.id || product.categoryId || '',
    basePrice: String(product.basePrice),
    material: product.material || '',
    fitType: product.fitType || '',
    targetGender: product.targetGender || '',
    careInstructions: product.careInstructions || '',
    status: product.status,
    imageUrl: primaryImage?.imageUrl || '',
    imageAltText: primaryImage?.altText || '',
  };
}

function buildCreatePayload(form: ProductFormState, categoryName?: string): CreateProductRequest {
  const imageUrl = normalizeOptionalString(form.imageUrl);
  const variants = buildVariantDrafts(form, categoryName);

  return {
    categoryId: form.categoryId,
    name: form.name.trim(),
    description: normalizeOptionalString(form.description),
    basePrice: parseMoney(form.basePrice),
    material: normalizeOptionalString(form.material),
    fitType: normalizeOptionalString(form.fitType),
    targetGender: normalizeOptionalString(form.targetGender),
    careInstructions: normalizeOptionalString(form.careInstructions),
    status: form.status,
    variants,
    images: imageUrl
      ? [
          {
            imageUrl,
            altText: normalizeOptionalString(form.imageAltText) || form.name.trim(),
            sortOrder: 0,
            isPrimary: true,
          },
        ]
      : [],
  };
}

function buildUpdatePayload(form: ProductFormState): UpdateProductRequest {
  return {
    categoryId: form.categoryId,
    name: form.name.trim(),
    description: normalizeOptionalString(form.description),
    basePrice: parseMoney(form.basePrice),
    material: normalizeOptionalString(form.material),
    fitType: normalizeOptionalString(form.fitType),
    targetGender: normalizeOptionalString(form.targetGender),
    careInstructions: normalizeOptionalString(form.careInstructions),
    status: form.status,
    isActive: form.status !== 'DEACTIVATED',
  };
}

function buildVariantDrafts(form: ProductFormState, categoryName?: string): ProductVariantRequest[] {
  const sizes = parseOptionList(form.variantSizes);
  const colors = parseOptionList(form.variantColors);
  const price = parseMoney(form.variantPrice || form.basePrice);
  const availableQuantity = parseWholeNumber(form.availableQuantity);
  const lowStockThreshold = parseWholeNumber(form.lowStockThreshold);
  const salt = normalizeSkuSalt(form.skuSalt) || generateSkuSalt();

  if (sizes.length === 0 || colors.length === 0) {
    return [];
  }

  return colors.flatMap((color) =>
    sizes.map((size) => ({
      sku: generateVariantSku({
        categoryName,
        gender: form.targetGender,
        color,
        size,
        salt,
      }),
      size,
      color,
      price,
      availableQuantity,
      lowStockThreshold,
    }))
  );
}

function generateVariantSku({
  categoryName,
  gender,
  color,
  size,
  salt,
}: {
  categoryName?: string;
  gender?: string;
  color: string;
  size: string;
  salt: string;
}): string {
  return [
    'HS',
    toSkuPart(categoryName, 'CAT', 8),
    toSkuPart(gender, 'GEN', 6),
    toSkuPart(color, 'CLR', 8),
    toSkuPart(size, 'SZ', 6),
    toSkuPart(salt, '0000', 8),
  ].join('-');
}

function toSkuPart(value: string | undefined, fallback: string, maxLength: number): string {
  const normalized = (value || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim();

  if (!normalized) {
    return fallback;
  }

  const compact = normalized
    .split(/\s+/)
    .map((part) => part.slice(0, 3))
    .join('');

  return compact.slice(0, maxLength) || fallback;
}

function parseOptionList(value: string): string[] {
  const seen = new Set<string>();

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}

function generateSkuSalt(): string {
  return Math.random().toString(36).slice(2, 6).toUpperCase();
}

function normalizeSkuSalt(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8);
}

function getPrimaryVariant(product: Product) {
  return product.variants.find((variant) => variant.isActive) || product.variants[0];
}

function getPrimaryImage(product: Product) {
  return product.images.find((image) => image.isPrimary) || product.images[0];
}

function getTotalAvailableStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + variant.availableQuantity, 0);
}

function getTotalDamagedStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + (variant.damagedQuantity ?? 0), 0);
}

function getTotalReservedStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + (variant.reservedQuantity ?? 0), 0);
}

function isLowStock(availableQuantity: number, lowStockThreshold = 2): boolean {
  return availableQuantity <= lowStockThreshold;
}

function parseMoney(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseWholeNumber(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

function normalizeOptionalString(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

function formatStatus(status: ProductStatus): string {
  return status
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
}
