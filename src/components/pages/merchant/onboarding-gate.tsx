"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, FileCheck2, Upload, XCircle, RefreshCw, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Input, StatusBadge } from "@/components/common";
import { httpClient } from "@/lib/http-client";

const DOCUMENT_TYPE_OPTIONS = [
  { value: "DRUG_LICENSE", label: "Drug License (Form 20/21)" },
  { value: "GST_CERTIFICATE", label: "GST Registration Certificate" },
  { value: "OWNER_ID", label: "Owner Identity Proof (Aadhaar/PAN)" },
  { value: "SHOP_PHOTO", label: "Pharmacy Storefront Photo" },
  { value: "OTHER", label: "Other Supporting Document" },
] as const;

const DOCUMENT_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  DOCUMENT_TYPE_OPTIONS.map((opt) => [opt.value, opt.label]),
);

interface DraftDocument {
  id: string;
  documentType: string;
  documentUrl: string;
  notes: string;
  fileName?: string;
}

const createDraftRow = (documentType = "DRUG_LICENSE"): DraftDocument => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  documentType,
  documentUrl: "",
  notes: "",
});

const getNextDocType = (usedTypes: string[]) => {
  const next = DOCUMENT_TYPE_OPTIONS.find((opt) => !usedTypes.includes(opt.value));
  return next ? next.value : "OTHER";
};

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read file"));
    };
    reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });

interface OnboardingStatusResponse {
  isApproved: boolean;
  store: {
    id: string;
    name: string;
    licenseNumber: string;
    gstNumber?: string;
    city: string;
    state: string;
    status: string;
    softwareType: string;
  };
  documents: {
    id: string;
    documentType: string;
    documentUrl: string;
    verificationStatus: string;
    notes?: string;
    createdAt: string;
  }[];
}

export function MerchantOnboardingGate({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [draftDocs, setDraftDocs] = useState<DraftDocument[]>(() => [createDraftRow("DRUG_LICENSE")]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["merchant", "onboarding-status"],
    queryFn: async () => {
      const res = await httpClient.get<OnboardingStatusResponse>("/merchant/onboarding/status");
      return res.data;
    },
    refetchInterval: 20_000,
  });

  const validDrafts = draftDocs.filter((doc) => doc.documentUrl.trim().length > 0);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      const payload = validDrafts.map(({ documentType, documentUrl, notes }) => ({
        documentType,
        documentUrl: documentUrl.trim(),
        notes: notes.trim() || undefined,
      }));
      if (payload.length === 1) {
        const res = await httpClient.post("/merchant/documents", payload[0]);
        return [res.data];
      }
      const res = await httpClient.post("/merchant/documents/batch", { documents: payload });
      return res.data;
    },
    onSuccess: (uploaded) => {
      const count = Array.isArray(uploaded) ? uploaded.length : validDrafts.length;
      toast.success(`${count} document${count > 1 ? "s" : ""} uploaded! Admin has been notified for review.`);
      const submittedTypes = [
        ...(data?.documents || []).map((d) => d.documentType),
        ...validDrafts.map((d) => d.documentType),
      ];
      setDraftDocs([createDraftRow(getNextDocType(submittedTypes))]);
      queryClient.invalidateQueries({ queryKey: ["merchant", "onboarding-status"] });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || "Failed to upload document";
      toast.error(Array.isArray(msg) ? msg.join(", ") : msg);
    },
  });

  const updateDraft = (id: string, patch: Partial<DraftDocument>) => {
    setDraftDocs((prev) => prev.map((doc) => (doc.id === id ? { ...doc, ...patch } : doc)));
  };

  const addDraftRow = () => {
    setDraftDocs((prev) => {
      const usedTypes = [
        ...(data?.documents || []).map((d) => d.documentType),
        ...prev.map((d) => d.documentType),
      ];
      return [...prev, createDraftRow(getNextDocType(usedTypes))];
    });
  };

  const removeDraftRow = (id: string) => {
    setDraftDocs((prev) => (prev.length > 1 ? prev.filter((doc) => doc.id !== id) : prev));
  };

  const handleFilesChange = async (rowId: string, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    try {
      const dataUrls = await Promise.all(files.map(readFileAsDataUrl));
      setDraftDocs((prev) => {
        const usedTypes = [
          ...(data?.documents || []).map((d) => d.documentType),
          ...prev.map((d) => d.documentType),
        ];
        const nextRows = prev.map((doc) =>
          doc.id === rowId ? { ...doc, documentUrl: dataUrls[0], fileName: files[0].name } : doc,
        );
        for (let i = 1; i < files.length; i++) {
          const nextType = getNextDocType(usedTypes);
          usedTypes.push(nextType);
          nextRows.push({
            ...createDraftRow(nextType),
            documentUrl: dataUrls[i],
            fileName: files[i].name,
          });
        }
        return nextRows;
      });
    } catch {
      toast.error("Failed to read selected file");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted">
        Checking pharmacy approval status...
      </div>
    );
  }

  if (data?.isApproved) {
    return <>{children}</>;
  }

  const isRejected = data?.store?.status === "REJECTED";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className={`rounded-2xl border p-6 shadow-sm ${isRejected ? "border-danger/30 bg-danger/5" : "border-amber-500/30 bg-amber-500/5"}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl ${isRejected ? "bg-danger/15 text-danger" : "bg-amber-500/15 text-amber-600"}`}>
              {isRejected ? <XCircle className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {data?.store?.name} — {isRejected ? "Verification Rejected" : "Pending Admin Approval"}
              </h2>
              <p className="mt-1 text-xs text-muted">
                License: <strong>{data?.store?.licenseNumber}</strong> • {data?.store?.city}, {data?.store?.state}
              </p>
              <p className="mt-2 text-xs text-muted">
                Upload your Drug License, GST Certificate, and Owner ID below. Full Pharmacy Portal access (Orders, Billing, Inventory, ERP Sync) unlocks automatically once Admin approves your store.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* Document Upload Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-foreground">Upload Verification Documents</h3>
            <p className="text-xs text-muted">
              Add one or more documents below (you can also select multiple files at once).
            </p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={addDraftRow}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Another Document
          </Button>
        </div>

        <div className="space-y-4">
          {draftDocs.map((draft, index) => (
            <div key={draft.id} className="rounded-xl border border-border/80 bg-surface/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">Document #{index + 1}</span>
                {draftDocs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDraftRow(draft.id)}
                    className="inline-flex items-center gap-1 text-xs text-danger hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Document Type</label>
                  <select
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                    value={draft.documentType}
                    onChange={(e) => updateDraft(draft.id, { documentType: e.target.value })}
                  >
                    {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Document File or URL {draft.fileName ? `(${draft.fileName})` : ""}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="https://... or upload file(s)"
                      value={draft.documentUrl}
                      onChange={(e) => updateDraft(draft.id, { documentUrl: e.target.value, fileName: undefined })}
                    />
                    <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                      <Upload className="h-3.5 w-3.5" /> File
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={(e) => {
                          handleFilesChange(draft.id, e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <Input
                placeholder="Optional notes (e.g. License valid until 2029)"
                value={draft.notes}
                onChange={(e) => updateDraft(draft.id, { notes: e.target.value })}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => uploadMutation.mutate()}
            loading={uploadMutation.isPending}
            disabled={validDrafts.length === 0}
          >
            <Upload className="h-4 w-4 mr-1" />
            {validDrafts.length > 1
              ? `Submit ${validDrafts.length} Documents for Admin Review`
              : "Submit Document for Admin Review"}
          </Button>
          <Button type="button" variant="outline" onClick={addDraftRow}>
            <Plus className="h-4 w-4 mr-1" /> Add More
          </Button>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            Submitted Documents ({data?.documents?.length ?? 0})
          </h3>
        </div>
        {(data?.documents || []).length === 0 ? (
          <p className="text-xs text-muted">No documents uploaded yet. Upload your Drug License to get approved faster.</p>
        ) : (
          <div className="divide-y divide-border">
            {(data?.documents || []).map((doc) => (
              <div key={doc.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-foreground">
                    {DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType}
                  </p>
                  <p className="text-xs text-muted">{doc.notes || new Date(doc.createdAt).toLocaleString("en-IN")}</p>
                </div>
                <StatusBadge status={doc.verificationStatus.toLowerCase()} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
