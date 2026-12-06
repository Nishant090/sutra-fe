
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, RefreshCw, AlertTriangle, X } from "lucide-react";

import Button from "../../components/ui/Button";

import CategoryTable from "../../features/categories/components/CategoryTable";
import CategoryModal from "../../features/categories/components/CategoryModal";

import {
  getCategories,
  deleteCategory,
} from "../../features/categories/api/category.api";

import type { Category } from "../../features/categories/types/category.type";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function fetchCategories() {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      setError("Unable to load categories. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query),
    );
  }, [categories, search]);

  function handleEdit(category: Category) {
    setEditingCategory(category);
    setIsModalOpen(true);
  }

  function handleAdd() {
    setEditingCategory(null);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingCategory(null);
  }

  function handleDeleteClick(category: Category) {
    setDeleteError("");
    setDeletingCategory(category);
  }

  function handleCloseDeleteDialog() {
    if (deleting) return;

    setDeletingCategory(null);
    setDeleteError("");
  }

  async function handleConfirmDelete() {
    if (!deletingCategory) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteCategory(deletingCategory._id);

      setCategories((currentCategories) =>
        currentCategories.filter(
          (category) => category._id !== deletingCategory._id,
        ),
      );

      setDeletingCategory(null);
    } catch (error) {
      console.error("Failed to delete category:", error);
      setDeleteError("Unable to delete category. Please try again.");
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
            Categories
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Manage your store's product categories.
          </p>
        </div>

        <Button leftIcon={<Plus size={18} />} onClick={handleAdd}>
          Add Category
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
            placeholder="Search categories..."
            aria-label="Search categories"
            className="h-10 w-full rounded-lg border border-border bg-white pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <div className="text-sm text-text-secondary">
          Showing{" "}
          <span className="font-semibold text-text-primary">
            {filteredCategories.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-text-primary">
            {categories.length}
          </span>{" "}
          categories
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
            onClick={fetchCategories}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Category table */}
      {loading ? (
        <div className="rounded-xl border border-border bg-white p-10 text-center text-sm text-text-secondary">
          Loading categories...
        </div>
      ) : !error ? (
        <CategoryTable
          categories={filteredCategories}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      ) : null}

      {/* Create / Edit modal */}
      {isModalOpen && (
        <CategoryModal
          mode={editingCategory ? "edit" : "create"}
          category={editingCategory ?? undefined}
          onClose={handleCloseModal}
          onSaved={fetchCategories}
        />
      )}

      {/* Delete confirmation dialog */}
      {deletingCategory && (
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
            aria-labelledby="delete-category-title"
            aria-describedby="delete-category-description"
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
              id="delete-category-title"
              className="mt-4 text-lg font-semibold text-text-primary"
            >
              Delete Category?
            </h2>

            <p
              id="delete-category-description"
              className="mt-2 text-sm text-text-secondary"
            >
              Are you sure you want to delete{" "}
              <span className="font-semibold text-text-primary">
                {deletingCategory.name}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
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
                Delete Category
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
