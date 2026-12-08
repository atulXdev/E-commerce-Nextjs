"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema } from "@/lib/validations/product";
import {
  createProductAction,
  updateProductAction,
  type ProductFormValues,
} from "@/actions/product.actions";
import type { ProductDTO } from "@/types";

export function ProductForm({
  initialProduct,
}: {
  initialProduct?: ProductDTO;
}) {
  const [serverError, setServerError] = useState("");
  const [imageText, setImageText] = useState(
    initialProduct?.images.join("\n") ?? ""
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          description: initialProduct.description,
          price: initialProduct.price,
          stock: initialProduct.stock,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          brand: initialProduct.brand,
          images: initialProduct.images,
          variants: initialProduct.variants,
          isActive: initialProduct.isActive,
        }
      : {
          name: "",
          description: "",
          price: 0,
          stock: 0,
          category: "",
          subCategory: "",
          brand: "",
          images: [],
          variants: [],
          isActive: true,
        },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  function syncImages(raw: string) {
    setImageText(raw);
    const urls = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    setValue("images", urls, { shouldValidate: true });
  }

  async function onSubmit(values: ProductFormValues) {
    setServerError("");
    const action = initialProduct
      ? updateProductAction.bind(null, initialProduct._id)
      : createProductAction;

    const result = await action(values);
    if (result && !result.success) {
      setServerError(result.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-6"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prod-name"
            className="block text-sm font-medium text-slate-800"
          >
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            {...register("name")}
            aria-describedby={errors.name ? "prod-name-err" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.name && (
            <p id="prod-name-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-800"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "prod-brand-err" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.brand && (
            <p id="prod-brand-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-desc"
          className="block text-sm font-medium text-slate-800"
        >
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={3}
          {...register("description")}
          aria-describedby={errors.description ? "prod-desc-err" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.description && (
          <p id="prod-desc-err" role="alert" className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-800"
          >
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            {...register("price", { valueAsNumber: true })}
            aria-describedby={errors.price ? "prod-price-err" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.price && (
            <p id="prod-price-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-800"
          >
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            {...register("stock", { valueAsNumber: true })}
            aria-describedby={errors.stock ? "prod-stock-err" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.stock && (
            <p id="prod-stock-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-cat"
            className="block text-sm font-medium text-slate-800"
          >
            Category
          </label>
          <input
            id="prod-cat"
            type="text"
            {...register("category")}
            aria-describedby={errors.category ? "prod-cat-err" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.category && (
            <p id="prod-cat-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subcat"
            className="block text-sm font-medium text-slate-800"
          >
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            {...register("subCategory")}
            aria-describedby={
              errors.subCategory ? "prod-subcat-err" : undefined
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.subCategory && (
            <p id="prod-subcat-err" role="alert" className="mt-1 text-xs text-red-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-images"
          className="block text-sm font-medium text-slate-800"
        >
          Image URLs (one per line)
        </label>
        <textarea
          id="prod-images"
          rows={3}
          value={imageText}
          onChange={(e) => syncImages(e.target.value)}
          placeholder="https://picsum.photos/seed/example/600/600"
          aria-describedby={errors.images ? "prod-images-err" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.images && (
          <p id="prod-images-err" role="alert" className="mt-1 text-xs text-red-600">
            {errors.images.message ?? "At least one valid image URL is required"}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-800">Variants</span>
          <button
            type="button"
            onClick={() => append({ name: "Color", value: "" })}
            className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            + Add Variant
          </button>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Name (e.g. Size)"
              aria-label={`Variant ${index + 1} name`}
              {...register(`variants.${index}.name`)}
              className="w-1/3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              placeholder="Value (e.g. Medium)"
              aria-label={`Variant ${index + 1} value`}
              {...register(`variants.${index}.value`)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={() => remove(index)}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="prod-active"
          type="checkbox"
          {...register("isActive")}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="prod-active" className="text-sm text-slate-800">
          Active (visible on storefront)
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {isSubmitting
          ? "Saving..."
          : initialProduct
            ? "Update Product"
            : "Create Product"}
      </button>
    </form>
  );
}
