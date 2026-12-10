
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  AlertTriangle,
  X,
} from "lucide-react";

import Button from "../../components/ui/Button";

import ProductTable from "../../features/products/components/ProductTable";
import ProductModal from "../../features/products/components/ProductModal";

import {
  getAdminProducts,
  deleteProduct,
} from "../../features/products/api/product.api";

import type { Product } from "../../features/products/types/product.type";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch products
  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProducts();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // Search products
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter((product) => {
      const categoryName =
        typeof product.categoryId === "string"
          ? ""
          : product.categoryId?.name ?? "";

      return (
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        categoryName.toLowerCase().includes(query)
      );
    });
  }, [products, search]);

  // Open edit modal
  function handleEdit(product: Product) {
    setEditingProduct(product);
    setIsModalOpen(true);
  }

  // Open create modal
  function handleAdd() {
    setEditingProduct(null);
    setIsModalOpen(true);
  }

  // Close create/edit modal
  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingProduct(null);
  }

  // Open delete confirmation
  function handleDeleteClick(product: Product) {
    setDeleteError("");
    setDeletingProduct(product);
  }

  // Close delete confirmation
  function handleCloseDeleteDialog() {
    if (deleting) return;

    setDeletingProduct(null);
    setDeleteError("");
  }

  // Confirm product deletion
  async function handleConfirmDelete() {
    if (!deletingProduct) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteProduct(deletingProduct._id);

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product._id !== deletingProduct._id,
        ),
      );

      setDeletingProduct(null);
    } catch (error) {
      console.error("Failed to delete product:", error);
      setDeleteError("Unable to delete product. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Products
          </h1>

          <p className="mt-1 text-sm text-text-secondary">
            Manage your store's products and inventory.
          </p>
        </div>

        <Button leftIcon={<Plus size={18} />} onClick={handleAdd}>
          Add Product
        </Button>
      </div>

      {/* Search and count */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="h-10 w-full rounded-lg border border-border bg-white pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <div className="text-sm text-text-secondary">
          Showing{" "}
          <span className="font-semibold text-text-primary">
            {filteredProducts.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-text-primary">
            {products.length}
          </span>{" "}
          products
        </div>
      </div>

      {/* Fetch error */}
      {error && (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw size={15} />}
            onClick={fetchProducts}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Product table */}
      {loading ? (
        <div className="rounded-xl border border-border bg-white p-10 text-center text-sm text-text-secondary">
          Loading products...
        </div>
      ) : !error ? (
        <ProductTable
          products={filteredProducts}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      ) : null}

      {/* Create / Edit modal */}
      {isModalOpen && (
        <ProductModal
          mode={editingProduct ? "edit" : "create"}
          product={editingProduct ?? undefined}
          onClose={handleCloseModal}
          onSaved={fetchProducts}
        />
      )}

      {/* Delete confirmation dialog */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseDeleteDialog();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            aria-describedby="delete-product-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex size-12 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="text-red-600" size={24} />
              </div>

              <button
                type="button"
                onClick={handleCloseDeleteDialog}
                disabled={deleting}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-text-secondary hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="delete-product-title"
              className="mt-4 text-lg font-semibold text-text-primary"
            >
              Delete Product?
            </h2>

            <p
              id="delete-product-description"
              className="mt-2 text-sm text-text-secondary"
            >
              Are you sure you want to delete{" "}
              <span className="font-semibold text-text-primary">
                {deletingProduct.name}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDeleteDialog}
                disabled={deleting}
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant="danger"
                onClick={handleConfirmDelete}
                loading={deleting}
              >
                Delete Product
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
