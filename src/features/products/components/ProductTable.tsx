
import { Pencil, Trash2 } from "lucide-react";

import { getProductMaxPrice, getProductMinPrice, getProductStock, type Product } from "../types/product.type";

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export default function ProductTable({
  products,
  onEdit,
  onDelete,
}: ProductTableProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white p-10 text-center">
        <h3 className="font-semibold text-text-primary">
          No products found
        </h3>

        <p className="mt-1 text-sm text-text-secondary">
          Add your first product to get started.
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
                Product
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Category
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Price
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Stock
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase text-text-secondary">
                Status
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
            {products.map((product) => {
              const categoryName =
                typeof product.categoryId === "string"
                  ? "—"
                  : product.categoryId?.name ?? "—";

              const firstImage = product.images?.[0]?.imageUrl;
              const stock = getProductStock(product);
              const minPrice = getProductMinPrice(product);
              const maxPrice = getProductMaxPrice(product);

              return (
                <tr
                  key={product._id}
                  className="transition-colors hover:bg-slate-50"
                >
                  {/* Product information */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {firstImage ? (
                        <img
                          src={firstImage}
                          alt={product.name}
                          className="size-12 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-lg bg-slate-100 text-xs text-text-secondary">
                          No image
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="font-medium text-text-primary">
                          {product.name}
                        </p>

                        <p className="mt-1 text-xs text-text-secondary">
                          {product.brand || "No brand"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
                    {categoryName}
                  </td>

                  {/* Price */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-text-primary">
                    {minPrice === maxPrice ? minPrice.toLocaleString() : `${minPrice.toLocaleString()} – ${maxPrice.toLocaleString()}`}<span className="ml-1 text-xs text-text-secondary">({product.variants.length} SKUs)</span>
                  </td>

                  {/* Stock */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
                    {stock}
                  </td>

                  {/* Status */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={[
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                        product.status === "active"
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600",
                      ].join(" ")}
                    >
                      {product.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {/* Created date */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-text-secondary">
                    {new Date(product.createdAt).toLocaleDateString()}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        aria-label={`Edit ${product.name}`}
                        className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-primary-light hover:text-primary"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-red-50 hover:text-danger"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
