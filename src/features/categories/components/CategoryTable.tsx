
import { Pencil, Trash2 } from "lucide-react";

import type { Category } from "../types/category.type";

interface CategoryTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export default function CategoryTable({
  categories,
  onEdit,
  onDelete,
}: CategoryTableProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white p-10 text-center">
        <h3 className="font-semibold text-text-primary">
          No categories found
        </h3>

        <p className="mt-1 text-sm text-text-secondary">
          Create your first category to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-border bg-slate-50">
            <tr>
              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Category
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Description
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Created
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-text-secondary">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {categories.map((category) => (
              <tr
                key={category._id}
                className="transition-colors hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="size-12 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-12 items-center justify-center rounded-lg bg-slate-100 text-xs text-text-secondary">
                        No image
                      </div>
                    )}

                    <span className="font-medium text-text-primary">
                      {category.name}
                    </span>
                  </div>
                </td>

                <td className="max-w-xs px-5 py-4 text-sm text-text-secondary">
                  <p className="truncate">
                    {category.description || "—"}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
                  {new Date(category.createdAt).toLocaleDateString()}
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(category)}
                      aria-label={`Edit ${category.name}`}
                      className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-primary-light hover:text-primary"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      aria-label={`Delete ${category.name}`}
                      className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-red-50 hover:text-danger"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
