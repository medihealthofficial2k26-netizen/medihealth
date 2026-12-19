"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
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
  useAddInventoryItem,
  useAddInventoryStock,
  useDeleteInventoryItem,
  useImportInventoryExcel,
  useInventory,
  useToggleInventoryStatus,
  useUpdateInventoryItem,
} from "@/hooks/use-merchant";
import { useListPage } from "@/hooks/use-list-page";
import { readFileAsDataUrl } from "@/lib/download";
import { merchantService } from "@/services/merchant.service";
import { formatCurrency, resolveAssetUrl } from "@/lib/utils";
import type { InventoryItem } from "@/types";

const TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "In Stock", value: "in_stock" },
  { label: "Low Stock", value: "low_stock" },
  { label: "Out of Stock", value: "out_of_stock" },
];

const MEDICINE_CATEGORIES = [
  "General Medicine (Schedule- G, C & C1, K)",
  "Schedule H / H1",
  "Schedule X",
] as const;

const calcSalePriceFromDiscount = (mrp: number, discountPercent: number) => {
  const clamped = Math.min(100, Math.max(0, discountPercent));
  return Number((mrp * (1 - clamped / 100)).toFixed(2));
};

const calcDiscountPercentFromPrices = (mrp: number, salePrice: number) => {
  if (!mrp || mrp <= 0 || salePrice >= mrp) return 0;
  return Number((((mrp - salePrice) / mrp) * 100).toFixed(2));
};

const INITIAL_ITEM_FORM = {
  name: "",
  category: "",
  brandName: "",
  compositionName: "",
  form: "Tablet",
  packingSize: "10 Tablets",
  sku: "",
  quantity: "",
  mrp: "",
  discountPercent: "",
  rackLocation: "",
  batchNumber: "",
  expiryDate: "",
  imageUrl: "",
  isPrescriptionRequired: false,
  isActive: true,
};

interface ImportSummary {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; reason: string }[];
}

export function MerchantInventoryPage() {
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useInventory(params);
  const addItemMutation = useAddInventoryItem();
  const updateItemMutation = useUpdateInventoryItem();
  const addStockMutation = useAddInventoryStock();
  const toggleStatusMutation = useToggleInventoryStatus();
  const deleteItemMutation = useDeleteInventoryItem();
  const importExcelMutation = useImportInventoryExcel();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  const [form, setForm] = useState(INITIAL_ITEM_FORM);

  const [stockModalItem, setStockModalItem] = useState<InventoryItem | null>(null);
  const [addStockQty, setAddStockQty] = useState("20");
  const [addStockBatch, setAddStockBatch] = useState("");
  const [addStockExpiry, setAddStockExpiry] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);

  const lowStockCount = data?.data.filter((i) => i.status === "low_stock").length ?? 0;
  const outOfStockCount = data?.data.filter((i) => i.status === "out_of_stock").length ?? 0;

  const openAddModal = () => {
    setEditingId(null);
    setForm(INITIAL_ITEM_FORM);
    setModalMode("add");
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingId(item.id);
    const itemMrp = Number(item.mrp ?? item.price ?? 0);
    const itemSale = Number(item.price ?? itemMrp);
    const itemDiscount = calcDiscountPercentFromPrices(itemMrp, itemSale);
    setForm({
      name: item.name || "",
      category: MEDICINE_CATEGORIES.includes(item.category as (typeof MEDICINE_CATEGORIES)[number])
        ? item.category
        : "",
      brandName: item.brandName || item.manufacturer || "",
      compositionName: item.compositionName || "",
      form: item.form || "Tablet",
      packingSize: item.packingSize || "10 Tablets",
      sku: item.sku || "",
      quantity: String(item.quantity ?? 0),
      mrp: itemMrp > 0 ? String(itemMrp) : "",
      discountPercent: itemDiscount > 0 ? String(itemDiscount) : "",
      rackLocation: item.rackLocation || "",
      batchNumber: "",
      expiryDate: item.expiryDate && item.expiryDate !== "—" ? item.expiryDate : "",
      imageUrl: item.imageUrl || "",
      isPrescriptionRequired: Boolean(item.isPrescriptionRequired),
      isActive: item.isActive !== false,
    });
    setModalMode("edit");
  };

  const handleDownloadTemplate = async () => {
    try {
      setDownloadingTemplate(true);
      await merchantService.downloadInventoryExcelTemplate();
      toast.success("Inventory Excel template downloaded");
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
      toast.error("Medicine / Item name is required");
      return;
    }
    if (!form.category.trim()) {
      toast.error("Medicine category is required");
      return;
    }
    const mrpVal = Number(form.mrp || 0);
    if (!Number.isFinite(mrpVal) || mrpVal <= 0) {
      toast.error("Enter a valid MRP greater than 0");
      return;
    }
    const discountVal = form.discountPercent.trim() === "" ? 0 : Number(form.discountPercent);
    if (!Number.isFinite(discountVal) || discountVal < 0 || discountVal > 100) {
      toast.error("Discount must be between 0% and 100%");
      return;
    }
    const salePriceVal = calcSalePriceFromDiscount(mrpVal, discountVal);
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      brandName: form.brandName.trim() || undefined,
      compositionName: form.compositionName.trim() || undefined,
      form: form.form,
      packingSize: form.packingSize.trim() || "1 Strip / Unit",
      sku: form.sku.trim() || undefined,
      quantity: Math.max(0, Math.round(Number(form.quantity || 0))),
      mrp: mrpVal,
      salePrice: salePriceVal,
      rackLocation: form.rackLocation.trim() || undefined,
      batchNumber: form.batchNumber.trim() || undefined,
      expiryDate: form.expiryDate || undefined,
      imageUrl: form.imageUrl.trim() || undefined,
      isPrescriptionRequired: form.isPrescriptionRequired,
      isActive: form.isActive,
    };

    if (modalMode === "edit" && editingId) {
      await updateItemMutation.mutateAsync({ id: editingId, payload });
    } else {
      await addItemMutation.mutateAsync(payload);
    }
    setForm(INITIAL_ITEM_FORM);
    setEditingId(null);
    setModalMode(null);
  };

  const handleAddStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalItem) return;
    const qty = Math.round(Number(addStockQty || 0));
    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("Enter a positive quantity to add");
      return;
    }
    await addStockMutation.mutateAsync({
      id: stockModalItem.id,
      payload: {
        addQuantity: qty,
        batchNumber: addStockBatch.trim() || undefined,
        expiryDate: addStockExpiry || undefined,
      },
    });
    setStockModalItem(null);
    setAddStockQty("20");
    setAddStockBatch("");
    setAddStockExpiry("");
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteItemMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Stock levels, product images, quick restock, edit/delete & Active/Inactive visibility"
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
            <Button
              type="button"
              className="bg-emerald-700 hover:bg-emerald-800"
              onClick={openAddModal}
            >
              <Plus className="h-4 w-4" />
              Add Item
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

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-muted">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Package className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Total SKUs</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{data?.meta.total ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-amber-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Low Stock</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-500">{lowStockCount}</p>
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
        <DataCardHeader title="Stock List" description="Current inventory levels" icon={<Package className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search medicines, SKU..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">SKU</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Qty</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Expiry</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={9} />)}
              {!isLoading && data?.data.map((item) => {
                const resolvedImg = resolveAssetUrl(item.imageUrl);
                const isActive = item.isActive !== false;
                return (
                  <tr key={item.id} className="hover:bg-surface/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {resolvedImg ? (
                          <img
                            src={resolvedImg}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-border bg-surface object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted">
                            <Package className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{item.name}</p>
                          {(item.manufacturer || item.form) && (
                            <p className="text-xs text-muted">
                              {item.manufacturer}
                              {item.form ? ` • ${item.form}` : ""}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-muted">{item.sku}</td>
                    <td className="px-4 py-4 text-muted">{item.category}</td>
                    <td className="px-4 py-4 font-semibold text-foreground">{item.quantity}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="font-semibold text-foreground">{formatCurrency(item.price, "INR")}</span>
                        {item.mrp !== undefined && item.mrp > item.price && (
                          <>
                            <span className="text-xs text-muted line-through">{formatCurrency(item.mrp, "INR")}</span>
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              {Math.round(((item.mrp - item.price) / item.mrp) * 100)}% off
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted">{item.expiryDate}</td>
                    <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          toggleStatusMutation.mutate({ id: item.id, isActive: !isActive })
                        }
                        title="Toggle Active / Inactive"
                        className="cursor-pointer transition hover:opacity-80"
                      >
                        <StatusBadge status={isActive ? "active" : "inactive"} />
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setStockModalItem(item);
                            setAddStockQty("20");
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
                          onClick={() => openEditModal(item)}
                          title="Edit Item"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            toggleStatusMutation.mutate({ id: item.id, isActive: !isActive })
                          }
                          title={isActive ? "Set Inactive" : "Set Active"}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-red-500/40 text-red-500 hover:bg-red-500/10"
                          onClick={() => setDeleteTarget(item)}
                          title="Delete Item"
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
                  <td colSpan={9} className="px-5 py-8 text-center text-sm text-muted">
                    No inventory items found. Click &ldquo;Add Item&rdquo; or download the Excel template to upload stock.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {data && (
          <div className="border-t border-border px-5 py-4">
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} total={data.meta.total} pageSize={data.meta.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
          </div>
        )}
      </DataCard>

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {modalMode === "edit" ? "Edit Inventory Item" : "Add Pharmacy Inventory Item"}
                </h3>
                <p className="text-xs text-muted">
                  {modalMode === "edit"
                    ? "Update item details, pricing, stock, image, or storefront visibility."
                    : "Add a medicine with stock quantity, price, and product image to your store."}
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
                  <label className="mb-1 block text-xs font-semibold text-muted">Medicine / Product Name *</label>
                  <Input
                    required
                    placeholder="e.g. Dolo 650mg Tablet"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Category (Therapeutic Class) *</label>
                  <select
                    required
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    <option value="">Select Category...</option>
                    {MEDICINE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Dosage Form</label>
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
                  <label className="mb-1 block text-xs font-semibold text-muted">Packing Size</label>
                  <Input
                    placeholder="e.g. 15 Tablets"
                    value={form.packingSize}
                    onChange={(e) => setForm((f) => ({ ...f, packingSize: e.target.value }))}
                  />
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
                  <label className="mb-1 block text-xs font-semibold text-muted">MRP (₹) *</label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="e.g. 100.00"
                    value={form.mrp}
                    onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Discount (%)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min={0}
                    max={100}
                    placeholder="e.g. 20 (Optional)"
                    value={form.discountPercent}
                    onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Stock Quantity (Optional)</label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Defaults to 0"
                    value={form.quantity}
                    onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Customer Price Preview</label>
                  {(() => {
                    const mrpNum = Number(form.mrp);
                    const rawDiscount = form.discountPercent.trim() === "" ? 0 : Number(form.discountPercent);
                    const validMrp = Number.isFinite(mrpNum) && mrpNum > 0;
                    const validDiscount = Number.isFinite(rawDiscount) && rawDiscount >= 0 && rawDiscount <= 100;
                    if (!validMrp) {
                      return (
                        <div className="flex h-10 items-center rounded-xl border border-border bg-surface/60 px-3 text-xs text-muted">
                          Enter MRP to preview discounted price
                        </div>
                      );
                    }
                    const effectiveDiscount = validDiscount ? rawDiscount : 0;
                    const finalPrice = calcSalePriceFromDiscount(mrpNum, effectiveDiscount);
                    return (
                      <div className="flex h-10 items-center gap-2 rounded-xl border border-border bg-surface/60 px-3 text-sm">
                        <span className="font-bold text-foreground">{formatCurrency(finalPrice, "INR")}</span>
                        {effectiveDiscount > 0 && (
                          <>
                            <span className="text-xs text-muted line-through">{formatCurrency(mrpNum, "INR")}</span>
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              {effectiveDiscount}% off
                            </span>
                          </>
                        )}
                      </div>
                    );
                  })()}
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
                  <label className="mb-1 block text-xs font-semibold text-muted">Rack Location</label>
                  <Input
                    placeholder="e.g. A-12"
                    value={form.rackLocation}
                    onChange={(e) => setForm((f) => ({ ...f, rackLocation: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Batch Number</label>
                  <Input
                    placeholder="e.g. B-2026-01"
                    value={form.batchNumber}
                    onChange={(e) => setForm((f) => ({ ...f, batchNumber: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Expiry Date</label>
                  <Input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
                  />
                </div>
                <div className="flex flex-wrap items-end gap-4 pb-2 text-xs font-medium text-foreground">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.isPrescriptionRequired}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, isPrescriptionRequired: e.target.checked }))
                      }
                    />
                    Rx Required
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, isActive: e.target.checked }))
                      }
                    />
                    Active on Storefront
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setModalMode(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800"
                  loading={addItemMutation.isPending || updateItemMutation.isPending}
                >
                  {modalMode === "edit" ? "Update Item" : "Save Item"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {stockModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">Add Stock</h3>
              <button type="button" onClick={() => setStockModalItem(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddStockSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-muted">
                Product: <strong className="text-foreground">{stockModalItem.name}</strong> (Current Qty:{" "}
                <strong>{stockModalItem.quantity}</strong>)
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Quantity to Add *</label>
                <Input
                  required
                  type="number"
                  min={1}
                  value={addStockQty}
                  onChange={(e) => setAddStockQty(e.target.value)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Batch # (Optional)</label>
                  <Input
                    placeholder="e.g. BATCH-01"
                    value={addStockBatch}
                    onChange={(e) => setAddStockBatch(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Expiry Date (Optional)</label>
                  <Input
                    type="date"
                    value={addStockExpiry}
                    onChange={(e) => setAddStockExpiry(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setStockModalItem(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800"
                  loading={addStockMutation.isPending}
                >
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
            <h3 className="text-lg font-bold text-foreground">Delete Inventory Item</h3>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to remove <strong className="text-foreground">{deleteTarget.name}</strong> from
              your store inventory?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={handleConfirmDelete}
                loading={deleteItemMutation.isPending}
              >
                <Trash2 className="h-4 w-4" />
                Delete Item
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
