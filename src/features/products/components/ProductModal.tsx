import { useEffect, useState } from "react";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/form/Input";
import FormField from "../../../components/ui/form/FormField";
import { productSchema, type ProductFormInput, type ProductFormValues } from "../schemas/product.schema";
import { createProduct, updateProduct } from "../api/product.api";
import { getCategories } from "../../categories/api/category.api";
import type { Product, ProductVariant } from "../types/product.type";
import type { Category } from "../../categories/types/category.type";

interface ProductModalProps { mode: "create" | "edit"; product?: Product; onClose: () => void; onSaved: () => Promise<void>; }
const blankVariant = (): ProductVariant => ({ sku: "", attributes: { Color: "", Size: "" }, price: 0, quantity: 0 });

export default function ProductModal({ mode, product, onClose, onSaved }: ProductModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const { register, control, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "", description: product?.description ?? "",
      categoryId: typeof product?.categoryId === "string" ? product.categoryId : product?.categoryId?._id ?? "",
      brand: product?.brand ?? "", variants: product?.variants?.length ? product.variants.map((v) => ({ ...v, attributes: { ...v.attributes } })) : [blankVariant()],
      status: product?.status ?? "active",
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  const selectedImages = watch("images");
  const variants = watch("variants");

  useEffect(() => {
    let active = true;
    getCategories().then((data) => { if (active) setCategories(data); }).catch((error) => {
      console.error("Failed to load categories:", error);
      if (active) setCategoryError("Unable to load categories. Please try again.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedImages?.length) { setImagePreviews([]); return; }
    const urls = Array.from(selectedImages).map((file) => URL.createObjectURL(file));
    setImagePreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [selectedImages]);

  async function onSubmit(values: ProductFormValues) {
    try {
      setSubmitting(true); setServerError("");
      const data = {
        name: values.name, description: values.description, categoryId: values.categoryId,
        brand: values.brand, variants: values.variants.map((variant) => ({
          sku: variant.sku.trim().toUpperCase(),
          attributes: Object.fromEntries(Object.entries(variant.attributes).map(([key, value]) => [key.trim(), value.trim()])),
          price: Number(variant.price), quantity: Number(variant.quantity),
        })), status: values.status,
        images: values.images ? Array.from(values.images) : [],
      };
      if (mode === "edit" && product) await updateProduct(product._id, data);
      else await createProduct(data);
      await onSaved(); reset(); onClose();
    } catch (error) {
      console.error("Failed to save product:", error);
      const message = (error as { response?: { data?: { message?: string; errors?: { message?: string }[] } } })?.response?.data;
      setServerError(message?.errors?.map((item) => item.message).filter(Boolean).join("; ") || message?.message || `Unable to ${mode === "edit" ? "update" : "create"} product. Check the variant SKUs and try again.`);
    } finally { setSubmitting(false); }
  }

  function updateAttribute(index: number, oldKey: string, newKey: string, value: string) {
    const current = { ...(variants[index]?.attributes ?? {}) };
    delete current[oldKey];
    if (newKey.trim()) current[newKey] = value;
    setValue(`variants.${index}.attributes`, current, { shouldDirty: true, shouldValidate: true });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="product-modal-title" className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div><h2 id="product-modal-title" className="text-lg font-semibold text-text-primary">{mode === "edit" ? "Edit Product" : "Add Product"}</h2><p className="mt-1 text-sm text-text-secondary">Manage product information and SKU variants.</p></div>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="Close modal" className="rounded-lg p-2 text-text-secondary hover:bg-slate-100"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Product Name" name="name" placeholder="e.g. Classic Cotton T-Shirt" required {...register("name")} error={errors.name?.message} />
            <Input label="Brand" name="brand" placeholder="e.g. Sutra" {...register("brand")} error={errors.brand?.message} />
          </div>
          <FormField label="Description" htmlFor="description" error={errors.description?.message} hint="Maximum 500 characters."><textarea id="description" rows={3} placeholder="Describe this product..." {...register("description")} className="w-full resize-none rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></FormField>
          <FormField label="Category" htmlFor="categoryId" error={errors.categoryId?.message || categoryError}>
            <select id="categoryId" {...register("categoryId")} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"><option value="">Select a category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select>
          </FormField>

          <section className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold text-text-primary">Product variants</h3><p className="text-xs text-text-secondary">Each sellable option needs its own unique SKU, price and stock.</p></div><Button type="button" size="sm" variant="secondary" leftIcon={<Plus size={15} />} onClick={() => append(blankVariant())}>Add variant</Button></div>
            {errors.variants?.root?.message && <p className="text-sm text-danger">{errors.variants.root.message}</p>}
            {fields.map((field, index) => {
              const attributes = variants?.[index]?.attributes ?? {};
              return <div key={field.id} className="space-y-3 rounded-lg border border-border bg-slate-50 p-3">
                <div className="flex items-center justify-between"><p className="text-sm font-semibold text-text-primary">Variant {index + 1}</p><button type="button" onClick={() => remove(index)} disabled={fields.length === 1} aria-label={`Remove variant ${index + 1}`} className="rounded-md p-1.5 text-danger hover:bg-red-50 disabled:opacity-40"><Trash2 size={16} /></button></div>
                <Input label="SKU" name={`variants.${index}.sku`} placeholder="e.g. TSHIRT-BLK-M" required {...register(`variants.${index}.sku`)} error={errors.variants?.[index]?.sku?.message} />
                <div className="space-y-2"><div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Attributes</span><button type="button" onClick={() => setValue(`variants.${index}.attributes`, { ...attributes, [`Option${Object.keys(attributes).length + 1}`]: "" }, { shouldDirty: true })} className="text-xs font-semibold text-primary">+ Add attribute</button></div>
                  {Object.entries(attributes).map(([key, value], attrIndex) => <div key={`${field.id}-${attrIndex}`} className="grid grid-cols-[1fr_1fr_auto] gap-2"><input aria-label="Attribute name" value={key} onChange={(event) => updateAttribute(index, key, event.target.value, value)} placeholder="Attribute (e.g. Color)" className="min-w-0 rounded-lg border border-border bg-white px-2.5 py-2 text-sm" /><input aria-label={`${key} value`} value={value} onChange={(event) => setValue(`variants.${index}.attributes`, { ...attributes, [key]: event.target.value }, { shouldDirty: true, shouldValidate: true })} placeholder="Value (e.g. Black)" className="min-w-0 rounded-lg border border-border bg-white px-2.5 py-2 text-sm" /><button type="button" aria-label={`Remove ${key} attribute`} onClick={() => { const next = { ...attributes }; delete next[key]; setValue(`variants.${index}.attributes`, next, { shouldDirty: true, shouldValidate: true }); }} className="rounded-md px-2 text-danger hover:bg-red-50"><X size={16} /></button></div>)}
                  {errors.variants?.[index]?.attributes?.message && <p className="text-xs text-danger">{errors.variants[index]?.attributes?.message}</p>}
                </div>
                <div className="grid gap-3 sm:grid-cols-2"><Input label="Price" name={`variants.${index}.price`} type="number" min="0" step="0.01" required {...register(`variants.${index}.price`, { valueAsNumber: true })} error={errors.variants?.[index]?.price?.message} /><Input label="Stock quantity" name={`variants.${index}.quantity`} type="number" min="0" step="1" required {...register(`variants.${index}.quantity`, { valueAsNumber: true })} error={errors.variants?.[index]?.quantity?.message} /></div>
              </div>;
            })}
            {errors.variants?.message && <p className="text-sm text-danger">{errors.variants.message}</p>}
          </section>

          <FormField label="Status" htmlFor="status" error={errors.status?.message}><select id="status" {...register("status")} className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary"><option value="active">Active</option><option value="inactive">Inactive</option></select></FormField>
          {mode === "edit" && product?.images?.length ? <FormField label="Current product images" hint="Selecting new images replaces this gallery on the server."><div className="flex flex-wrap gap-3">{product.images.map((image, index) => <img key={image.imagePublicId || index} src={image.imageUrl} alt={`Product ${index + 1}`} className="size-20 rounded-xl border border-border object-cover" />)}</div></FormField> : null}
          <FormField label="Product images" htmlFor="images" error={errors.images?.message} hint="JPEG, PNG or WebP. Maximum 10 images, 5 MB each."><label htmlFor="images" className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-5 text-center hover:border-primary hover:bg-primary-light/30"><ImagePlus size={25} className="text-primary" /><span className="mt-2 text-sm font-medium text-text-primary">Click to upload product images</span><span className="mt-1 text-xs text-text-secondary">Select multiple images</span></label><input id="images" type="file" accept="image/jpeg,image/png,image/webp" multiple {...register("images")} className="hidden" />{imagePreviews.length > 0 && <div className="mt-3 flex flex-wrap gap-3">{imagePreviews.map((url, index) => <img key={url} src={url} alt={`New preview ${index + 1}`} className="size-20 rounded-lg border border-border object-cover" />)}</div>}</FormField>
          {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-danger">{serverError}</p>}
          <div className="flex justify-end gap-3 border-t border-border pt-4"><Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button><Button type="submit" loading={submitting}>{mode === "edit" ? "Save changes" : "Create product"}</Button></div>
        </form>
      </div>
    </div>
  );
}
