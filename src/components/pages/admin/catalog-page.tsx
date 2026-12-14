"use client";

import { useRef, useState } from "react";
import {
  CheckCircle,
  Download,
  FileSpreadsheet,
  ImagePlus,
  Package,
  PackagePlus,
  Pencil,
  Plus,
  Power,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  DataCard,
  DataCardHeader,
  FilterTabs,
  Input,
  PageHeader,
  Pagination,
  SearchToolbar,
  StatusBadge,
  TableRowSkeleton,
} from "@/components/common";
import {
  useAddCatalogStock,
  useCreateProduct,
  useDeleteProduct,
  useImportCatalogExcel,
  useProducts,
  useStores,
  useToggleProductStatus,
  useUpdateProduct,
} from "@/hooks/use-admin";
import { useListPage } from "@/hooks/use-list-page";
import { readFileAsDataUrl } from "@/lib/download";
import { adminService } from "@/services/admin.service";
import { formatCurrency, resolveAssetUrl } from "@/lib/utils";
import type { Product } from "@/types";

const TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Out of Stock", value: "out_of_stock" },
];

const INITIAL_FORM = {
  name: "",
  category: "General Medicine",
  brandName: "",
  compositionName: "",
  form: "Tablet",
  packingSize: "10 Tablets",
  sku: "",
  quantity: "100",
  mrp: "",
  salePrice: "",
  storeId: "ALL",
  imageUrl: "",
  storageCondition: "",
  description: "",
  isPrescriptionRequired: false,
  isColdChainRequired: false,
  status: "ACTIVE",
};

interface ImportSummary {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; reason: string }[];
}

export function AdminCatalogPage() {
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useProducts(params);
  const { data: storesData } = useStores({ page: 1, pageSize: 100 });
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const addStockMutation = useAddCatalogStock();
  const toggleStatusMutation = useToggleProductStatus();
  const deleteProductMutation = useDeleteProduct();
  const importExcelMutation = useImportCatalogExcel();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [stockForm, setStockForm] = useState({
    addQuantity: "50",
    storeId: "ALL",
    mrp: "",
    salePrice: "",
  });

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const approvedStores = (storesData?.data || []).filter((s) =>
    ["approved", "active", "verified"].includes((s.storeStatus || s.status || "").toLowerCase()),
  );

  const activeCount = data?.data.filter((p) => p.isActive !== false && p.status !== "inactive").length ?? 0;
  const inactiveCount = data?.data.filter((p) => p.isActive === false || p.status === "inactive").length ?? 0;
  const outOfStockCount = data?.data.filter((p) => p.stock === 0).length ?? 0;

  const openAddModal = () => {
    setEditingProductId(null);
    setForm(INITIAL_FORM);
    setModalMode("add");
  };

  const openEditModal = (product: Product) => {
    setEditingProductId(product.id);
    setForm({
      name: product.name || "",
      category: product.category || "General Medicine",
      brandName: product.brandName || product.manufacturer || "",
      compositionName: product.compositionName || product.composition || "",
      form: product.form || product.category || "Tablet",
      packingSize: product.packingSize || "10 Tablets",
      sku: product.sku || "",
      quantity: "",
      mrp: product.mrp ? String(product.mrp) : product.price ? String(product.price) : "",
      salePrice: product.price ? String(product.price) : "",
      storeId: "ALL",
      imageUrl: product.imageUrl || "",
      storageCondition: product.storageCondition || "",
      description: product.description || "",
      isPrescriptionRequired: Boolean(product.isPrescriptionRequired),
      isColdChainRequired: Boolean(product.isColdChainRequired),
      status: product.isActive === false || product.status === "inactive" ? "INACTIVE" : "ACTIVE",
    });
    setModalMode("edit");
  };

  const handleDownloadTemplate = async () => {
    try {
      setDownloadingTemplate(true);
      await adminService.downloadCatalogExcelTemplate();
      toast.success("Excel template downloaded");
    } catch {
      toast.error("Failed to download Excel template");
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleExcelSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const summary = await importExcelMutation.mutateAsync(file);
    setImportSummary(summary);
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((f) => ({ ...f, imageUrl: dataUrl }));
    } catch {
      toast.error("Failed to read image file");
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    const qtyNum = form.quantity.trim() !== "" ? Math.max(0, Number(form.quantity)) : undefined;
    const mrpNum = form.mrp.trim() !== "" ? Number(form.mrp) : undefined;
    const saleNum = form.salePrice.trim() !== "" ? Number(form.salePrice) : mrpNum;

    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || undefined,
      brandName: form.brandName.trim() || undefined,
      compositionName: form.compositionName.trim() || undefined,
      form: form.form,
      packingSize: form.packingSize.trim() || "1 Strip / Unit",
      sku: form.sku.trim() || undefined,
      quantity: qtyNum,
      mrp: mrpNum,
      salePrice: saleNum,
      storeId: qtyNum !== undefined || mrpNum !== undefined || saleNum !== undefined ? form.storeId || undefined : undefined,
      imageUrl: form.imageUrl.trim() || undefined,
      storageCondition: form.storageCondition.trim() || undefined,
      description: form.description.trim() || undefined,
      isPrescriptionRequired: form.isPrescriptionRequired,
      isColdChainRequired: form.isColdChainRequired,
      status: form.status,
    };

    if (modalMode === "edit" && editingProductId) {
      await updateProductMutation.mutateAsync({ id: editingProductId, payload });
    } else {
      await createProductMutation.mutateAsync(payload);
    }
    setForm(INITIAL_FORM);
    setEditingProductId(null);
    setModalMode(null);
  };

  const handleAddStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    const qty = Math.round(Number(stockForm.addQuantity || 0));
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("Enter a positive quantity to add");
      return;
    }
    await addStockMutation.mutateAsync({
      id: stockModalProduct.id,
      payload: {
        addQuantity: qty,
        storeId: stockForm.storeId || "ALL",
        mrp: stockForm.mrp ? Number(stockForm.mrp) : undefined,
        salePrice: stockForm.salePrice ? Number(stockForm.salePrice) : undefined,
      },
    });
    setStockModalProduct(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteProductMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalog"
        description="Platform-wide product catalog management, stock additions, images & Active/Inactive controls"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleDownloadTemplate}
              loading={downloadingTemplate}
            >
              <Download className="h-4 w-4" />
              Download Excel Format
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              loading={importExcelMutation.isPending}
            >
              <Upload className="h-4 w-4" />
              Upload Excel
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={handleExcelSelect}
            />
            <Button type="button" onClick={openAddModal}>
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
        }
      />

      {importSummary && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              <div>
                <p className="font-semibold text-foreground">
                  Excel Import Completed ({importSummary.totalRows} rows)
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Created: <strong>{importSummary.created}</strong> • Updated:{" "}
                  <strong>{importSummary.updated}</strong> • Skipped:{" "}
                  <strong>{importSummary.skipped}</strong>
                </p>
                {importSummary.errors.length > 0 && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-danger">
                    {importSummary.errors.map((err, idx) => (
                      <li key={idx}>
                        Row {err.row}: {err.reason}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setImportSummary(null)}
              className="text-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Package className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Total Products</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{data?.meta.total ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <CheckCircle className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Active</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-500">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-amber-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
              <XCircle className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Inactive</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-500">{inactiveCount}</p>
        </div>
        <div className="rounded-2xl border border-red-500/30 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-red-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/15 text-red-500">
              <Package className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Out of Stock</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-500">{outOfStockCount}</p>
        </div>
      </div>

      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader
          title="Products"
          description={`${data?.meta.total ?? 0} products in catalog`}
          icon={<Package className="h-4 w-4" />}
        />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search products, form, manufacturer..."
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Stores</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading &&
                Array.from({ length: pageSize }).map((_, i) => (
                  <TableRowSkeleton key={i} columns={8} />
                ))}
              {!isLoading &&
                data?.data.map((product) => {
                  const resolvedImg = resolveAssetUrl(product.imageUrl);
                  const isActive = product.isActive !== false && product.status !== "inactive";
                  return (
                    <tr key={product.id} className="hover:bg-surface/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {resolvedImg ? (
                            <img
                              src={resolvedImg}
                              alt={product.name}
                              className="h-10 w-10 shrink-0 rounded-lg border border-border bg-surface object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted">
                              <Package className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-foreground">{product.name}</p>
                            <p className="text-xs text-muted">
                              {product.manufacturer}
                              {product.form ? ` • ${product.form}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-muted">{product.sku}</td>
                      <td className="px-4 py-4 text-muted">{product.category}</td>
                      <td className="px-4 py-4 font-medium">{formatCurrency(product.price, "INR")}</td>
                      <td className="px-4 py-4 font-semibold text-foreground">{product.stock}</td>
                      <td className="px-4 py-4 text-muted">{product.storeCount}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              toggleStatusMutation.mutate({ id: product.id, isActive: !isActive })
                            }
                            title="Click to toggle Active / Inactive"
                            className="cursor-pointer transition hover:opacity-80"
                          >
                            <StatusBadge status={isActive ? "active" : "inactive"} />
                          </button>
                          {isActive && product.stock === 0 && (
                            <span className="text-[10px] font-semibold text-red-500">Out of stock</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setStockModalProduct(product);
                              setStockForm({
                                addQuantity: "50",
                                storeId: "ALL",
                                mrp: product.mrp ? String(product.mrp) : "",
                                salePrice: product.price ? String(product.price) : "",
                              });
                            }}
                            title="Add Stock"
                          >
                            <PackagePlus className="h-3.5 w-3.5" />
                            Stock
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(product)}
                            title="Edit Product"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              toggleStatusMutation.mutate({ id: product.id, isActive: !isActive })
                            }
                            title={isActive ? "Mark Inactive" : "Mark Active"}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-red-500/40 text-red-500 hover:bg-red-500/10"
                            onClick={() => setDeleteTarget(product)}
                            title="Delete Product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              {!isLoading && (data?.data?.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted">
                    No products found. Click &ldquo;Add Product&rdquo; or &ldquo;Upload Excel&rdquo; to add products.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {data && (
          <div className="border-t border-border px-5 py-4">
            <Pagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              total={data.meta.total}
              pageSize={data.meta.pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </DataCard>

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {modalMode === "edit" ? "Edit Catalog Product" : "Add Catalog Product"}
                </h3>
                <p className="text-xs text-muted">
                  {modalMode === "edit"
                    ? "Update medicine details, status, image, or store inventory."
                    : "Add a medicine/product with quantity, pricing, and image to the platform catalog."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-muted">Product / Medicine Name *</label>
                  <Input
                    required
                    placeholder="e.g. Dolo 650mg Tablet"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Category (Therapeutic Class)</label>
                  <Input
                    list="admin-medicine-categories"
                    placeholder="e.g. Pain & Fever, Antibiotics..."
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  />
                  <datalist id="admin-medicine-categories">
                    <option value="Pain & Fever" />
                    <option value="Antibiotics" />
                    <option value="Cardiac Care" />
                    <option value="Digestive Care" />
                    <option value="Allergy & Respiratory" />
                    <option value="Diabetes Care" />
                    <option value="Vitamins & Supplements" />
                    <option value="Dermatology" />
                    <option value="Eye & Ear Care" />
                    <option value="General Medicine" />
                  </datalist>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Dosage Form *</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={form.form}
                    onChange={(e) => setForm((f) => ({ ...f, form: e.target.value }))}
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection">Injection</option>
                    <option value="Ointment">Ointment</option>
                    <option value="Drops">Drops</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Brand / Manufacturer</label>
                  <Input
                    placeholder="e.g. Micro Labs Ltd"
                    value={form.brandName}
                    onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Composition / Salt</label>
                  <Input
                    placeholder="e.g. Paracetamol (650mg)"
                    value={form.compositionName}
                    onChange={(e) => setForm((f) => ({ ...f, compositionName: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Packing Size *</label>
                  <Input
                    required
                    placeholder="e.g. 15 Tablets / 100 ml"
                    value={form.packingSize}
                    onChange={(e) => setForm((f) => ({ ...f, packingSize: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    {modalMode === "edit" ? "Set Stock Qty (Optional)" : "Stock Quantity"}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    placeholder={modalMode === "edit" ? "Leave blank to keep existing" : "e.g. 100"}
                    value={form.quantity}
                    onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Assign Stock to Store</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={form.storeId}
                    onChange={(e) => setForm((f) => ({ ...f, storeId: e.target.value }))}
                  >
                    <option value="ALL">All Approved Pharmacies</option>
                    <option value="">First Approved Pharmacy / Catalog</option>
                    {approvedStores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">MRP (₹)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="e.g. 35.00"
                    value={form.mrp}
                    onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Sale Price (₹)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="Defaults to MRP"
                    value={form.salePrice}
                    onChange={(e) => setForm((f) => ({ ...f, salePrice: e.target.value }))}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-muted">Product Image (URL or File Upload)</label>
                  <div className="flex items-center gap-2">
                    {form.imageUrl && (
                      <img
                        src={resolveAssetUrl(form.imageUrl)}
                        alt="Preview"
                        className="h-10 w-10 shrink-0 rounded-lg border border-border bg-surface object-cover"
                      />
                    )}
                    <Input
                      className="flex-1"
                      placeholder="https://... or upload image file"
                      value={form.imageUrl}
                      onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    />
                    <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover">
                      <ImagePlus className="h-4 w-4" /> Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageFileSelect}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">SKU / Item Code</label>
                  <Input
                    placeholder="Auto-generated if blank"
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Status</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Storage Condition</label>
                  <Input
                    placeholder="e.g. Store below 30°C"
                    value={form.storageCondition}
                    onChange={(e) => setForm((f) => ({ ...f, storageCondition: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Description</label>
                  <Input
                    placeholder="Optional product description"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
                <div className="flex flex-wrap gap-6 pt-1 text-xs font-medium text-foreground sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.isPrescriptionRequired}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, isPrescriptionRequired: e.target.checked }))
                      }
                    />
                    Prescription Required (Rx)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.isColdChainRequired}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, isColdChainRequired: e.target.checked }))
                      }
                    />
                    Cold Chain Required
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setModalMode(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={createProductMutation.isPending || updateProductMutation.isPending}
                >
                  {modalMode === "edit" ? "Update Product" : "Save Product"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {stockModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">Add Catalog Stock</h3>
              <button type="button" onClick={() => setStockModalProduct(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddStockSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-muted">
                Product: <strong className="text-foreground">{stockModalProduct.name}</strong> (Total Stock:{" "}
                <strong>{stockModalProduct.stock}</strong>)
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Quantity to Add *</label>
                <Input
                  required
                  type="number"
                  min={1}
                  value={stockForm.addQuantity}
                  onChange={(e) => setStockForm((s) => ({ ...s, addQuantity: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Target Store(s)</label>
                <select
                  className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                  value={stockForm.storeId}
                  onChange={(e) => setStockForm((s) => ({ ...s, storeId: e.target.value }))}
                >
                  <option value="ALL">All Approved Pharmacies</option>
                  {approvedStores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">MRP (₹ Optional)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min={0}
                    value={stockForm.mrp}
                    onChange={(e) => setStockForm((s) => ({ ...s, mrp: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Sale Price (₹ Optional)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min={0}
                    value={stockForm.salePrice}
                    onChange={(e) => setStockForm((s) => ({ ...s, salePrice: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setStockModalProduct(null)}>
                  Cancel
                </Button>
                <Button type="submit" loading={addStockMutation.isPending}>
                  <PackagePlus className="h-4 w-4" />
                  Add Stock
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold text-foreground">Delete Catalog Product</h3>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to delete <strong className="text-foreground">{deleteTarget.name}</strong> from the
              catalog? Products linked to historical orders can be marked Inactive instead.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={handleConfirmDelete}
                loading={deleteProductMutation.isPending}
              >
                <Trash2 className="h-4 w-4" />
                Delete Product
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
