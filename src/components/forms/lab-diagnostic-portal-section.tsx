"use client";

import { useState } from "react";
import { Upload, RefreshCw, LogOut, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button, Input } from "@/components/common";
import { healthcareService } from "@/services/healthcare.service";
import { resolveAssetUrl } from "@/lib/utils";

interface LabDiagnosticPortalSectionProps {
  mode: "blood" | "diagnostic";
}

interface ChartDraftRow {
  testName: string;
  sampleType: string;
  category: string;
  originalRate: string;
  labPayment: string;
}

export function LabDiagnosticPortalSection({ mode }: LabDiagnosticPortalSectionProps) {
  const isBlood = mode === "blood";
  const label = isBlood ? "Blood Pathology Lab" : "Diagnostic Center";

  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [bundle, setBundle] = useState<{ profile: any; rows: any[] } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [facilityType, setFacilityType] = useState("DIAGNOSTIC_CENTER");
  const [name, setName] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseImageUrl, setLicenseImageUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Kolkata");
  const [password, setPassword] = useState("");

  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [draftRow, setDraftRow] = useState<ChartDraftRow>({
    testName: "",
    sampleType: isBlood ? "Blood" : "Imaging",
    category: "RADIOLOGY",
    originalRate: "",
    labPayment: "",
  });
  const [pendingRows, setPendingRows] = useState<ChartDraftRow[]>([]);

  const handleFileUpload = (file: File | undefined, cb: (val: string) => void) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Please select an image smaller than 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => cb(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const addDraftToPending = () => {
    if (!draftRow.testName.trim() || !draftRow.originalRate.trim()) {
      toast.error("Please enter Sample/Test Name and Patient Price.");
      return;
    }
    setPendingRows((prev) => [...prev, { ...draftRow }]);
    setDraftRow({
      testName: "",
      sampleType: isBlood ? "Blood" : "Imaging",
      category: "RADIOLOGY",
      originalRate: "",
      labPayment: "",
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseImageUrl.trim()) {
      toast.error("Licence pic upload is mandatory.");
      return;
    }
    const combined = [...pendingRows];
    if (draftRow.testName.trim() && draftRow.originalRate.trim()) {
      combined.push({ ...draftRow });
    }
    const chartPayload = combined.map((r) => ({
      testName: r.testName.trim(),
      sampleType: r.sampleType.trim() || (isBlood ? "Blood" : "Diagnostic"),
      category: r.category || "RADIOLOGY",
      originalRate: Number(r.originalRate),
      labPayment: Number(r.labPayment) || 0,
    }));

    setSubmitting(true);
    try {
      const res = isBlood
        ? await healthcareService.registerLab({
            name: name.trim(),
            licenseNumber: licenseNumber.trim(),
            licenseImageUrl,
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim() || "Kolkata",
            password: password.trim() || undefined,
            rates: chartPayload,
          })
        : await healthcareService.registerDiagnosticCenter({
            name: name.trim(),
            facilityType,
            licenseNumber: licenseNumber.trim(),
            licenseImageUrl,
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim() || "Kolkata",
            password: password.trim() || undefined,
            tests: chartPayload,
          });
      setBundle({
        profile: isBlood ? res.lab : res.center,
        rows: isBlood ? res.rates || [] : res.tests || [],
      });
      setPendingRows([]);
      toast.success(res.message || `${label} submitted for Admin approval!`);
    } catch {
      // handled by httpClient
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = loginIdentifier.trim();
    if (!trimmed) {
      toast.error("Enter License Number or Phone Number.");
      return;
    }
    const isPhone = /^\+?[0-9\s-]{8,}$/.test(trimmed);
    const payload = {
      ...(isPhone ? { phone: trimmed } : { licenseNumber: trimmed }),
      password: loginPassword || undefined,
    };
    setSubmitting(true);
    try {
      const res = isBlood
        ? await healthcareService.loginLab(payload)
        : await healthcareService.loginDiagnosticCenter(payload);
      setBundle({
        profile: isBlood ? res.lab : res.center,
        rows: isBlood ? res.rates || [] : res.tests || [],
      });
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const refreshDashboard = async () => {
    if (!bundle?.profile?.id) return;
    const res = isBlood
      ? await healthcareService.getLabDashboard(bundle.profile.id)
      : await healthcareService.getDiagnosticDashboard(bundle.profile.id);
    setBundle({
      profile: isBlood ? res.lab : res.center,
      rows: isBlood ? res.rates || [] : res.tests || [],
    });
  };

  const handleAddRowToDashboard = async () => {
    if (!bundle?.profile?.id) return;
    if (!draftRow.testName.trim() || !draftRow.originalRate.trim()) {
      toast.error("Sample/Test Name and Patient Price are required.");
      return;
    }
    setSubmitting(true);
    try {
      const rowPayload = {
        testName: draftRow.testName.trim(),
        sampleType: draftRow.sampleType.trim() || (isBlood ? "Blood" : "Diagnostic"),
        category: draftRow.category || "RADIOLOGY",
        originalRate: Number(draftRow.originalRate),
        labPayment: Number(draftRow.labPayment) || 0,
      };
      if (isBlood) {
        await healthcareService.syncLabRates(bundle.profile.id, [rowPayload]);
      } else {
        await healthcareService.syncDiagnosticTests(bundle.profile.id, [rowPayload]);
      }
      setDraftRow({
        testName: "",
        sampleType: isBlood ? "Blood" : "Imaging",
        category: "RADIOLOGY",
        originalRate: "",
        labPayment: "",
      });
      await refreshDashboard();
      toast.success("Rate chart updated!");
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRow = async (rowId: string) => {
    if (!bundle?.profile?.id) return;
    if (isBlood) {
      await healthcareService.deleteLabRate(bundle.profile.id, rowId);
    } else {
      await healthcareService.deleteDiagnosticTest(bundle.profile.id, rowId);
    }
    await refreshDashboard();
    toast.success("Test row removed.");
  };

  if (bundle?.profile) {
    const p = bundle.profile;
    const status = p.approvalStatus || (p.isActive ? "APPROVED" : "PENDING");
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface/60 p-4">
          <div className="flex items-center gap-3">
            {p.licenseImageUrl && (
              <img
                src={resolveAssetUrl(p.licenseImageUrl) || p.licenseImageUrl}
                alt="Licence"
                className="h-14 w-14 rounded-xl border border-border object-cover"
              />
            )}
            <div>
              <h2 className="text-lg font-bold">{p.name}</h2>
              <p className="text-xs text-muted">
                License: <span className="font-mono">{p.licenseNumber}</span> • {p.address}, {p.city}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    status === "APPROVED"
                      ? "bg-emerald-500/15 text-emerald-600"
                      : status === "REJECTED"
                        ? "bg-red-500/15 text-red-600"
                        : "bg-amber-500/15 text-amber-600"
                  }`}
                >
                  {status === "APPROVED" ? "Approved & Live" : status === "REJECTED" ? "Rejected" : "Pending Admin Approval"}
                </span>
                {p.adminDiscountPercent !== null && p.adminDiscountPercent !== undefined && (
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-600">
                    Admin Patient Discount: {p.adminDiscountPercent}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={refreshDashboard}>
              <RefreshCw className="mr-1 h-3.5 w-3.5" /> Refresh
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setBundle(null)}>
              <LogOut className="mr-1 h-3.5 w-3.5" /> Logout
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface/40 p-4 space-y-4">
          <div>
            <h3 className="text-sm font-bold">{label} Rate Chart</h3>
            <p className="text-xs text-muted">
              Sample/Test Name, Patient Price, and Lab Payment. Patients see Admin-discounted prices only — Lab Payment is visible only to your lab and Admin.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <Input
              placeholder="Sample / Test Name *"
              value={draftRow.testName}
              onChange={(e) => setDraftRow({ ...draftRow, testName: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Patient Price (₹) *"
              value={draftRow.originalRate}
              onChange={(e) => setDraftRow({ ...draftRow, originalRate: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Lab Payment (₹) *"
              value={draftRow.labPayment}
              onChange={(e) => setDraftRow({ ...draftRow, labPayment: e.target.value })}
            />
            <Button type="button" onClick={handleAddRowToDashboard} loading={submitting}>
              <Plus className="mr-1 h-4 w-4" /> Save Row
            </Button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface text-muted uppercase">
                <tr>
                  <th className="px-4 py-2.5">Sample / Test Name</th>
                  <th className="px-4 py-2.5">Patient Price</th>
                  <th className="px-4 py-2.5">Patient View (After Admin Discount)</th>
                  <th className="px-4 py-2.5">Lab Payment (Private)</th>
                  <th className="px-4 py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(bundle.rows || []).map((row: any) => (
                  <tr key={row.id}>
                    <td className="px-4 py-2.5 font-medium">{row.testName}</td>
                    <td className="px-4 py-2.5">₹{row.originalRate}</td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-600">
                      ₹{row.discountedRate} ({row.discountPercent}% off)
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-sky-600">₹{row.labPayment ?? 0}</td>
                    <td className="px-4 py-2.5">
                      <button type="button" onClick={() => handleDeleteRow(row.id)} className="text-red-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{label} Profile &amp; Rate Chart Dashboard</h2>
          <p className="text-xs text-muted mt-1">
            Create your {label.toLowerCase()} profile, upload your licence pic, and add your rate chart (Sample Name, Patient Price, Lab Payment). Admin approves your profile &amp; sets discount %.
          </p>
        </div>
        <div className="flex rounded-xl border border-border bg-surface p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setAuthTab("register")}
            className={`rounded-lg px-3 py-1.5 ${authTab === "register" ? "bg-primary text-white" : "text-muted"}`}
          >
            Create Profile
          </button>
          <button
            type="button"
            onClick={() => setAuthTab("login")}
            className={`rounded-lg px-3 py-1.5 ${authTab === "login" ? "bg-primary text-white" : "text-muted"}`}
          >
            Dashboard Login
          </button>
        </div>
      </div>

      {authTab === "login" ? (
        <form onSubmit={handleLogin} className="grid gap-4 sm:grid-cols-2">
          <Input
            required
            placeholder="License Number or Registered Phone *"
            value={loginIdentifier}
            onChange={(e) => setLoginIdentifier(e.target.value)}
          />
          <Input
            type="password"
            placeholder="Password (if set)"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />
          <div className="sm:col-span-2">
            <Button type="submit" loading={submitting}>Open {label} Dashboard</Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input required placeholder={`${label} Name *`} value={name} onChange={(e) => setName(e.target.value)} />
            {!isBlood && (
              <select
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value)}
              >
                <option value="DIAGNOSTIC_CENTER">Diagnostic Center</option>
                <option value="HOSPITAL">Hospital</option>
                <option value="NURSING_HOME">Nursing Home</option>
              </select>
            )}
            <Input required placeholder="License Number *" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} />
            <Input required placeholder="Contact Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input required placeholder="Address *" value={address} onChange={(e) => setAddress(e.target.value)} />
            <Input placeholder="City (West Bengal)" value={city} onChange={(e) => setCity(e.target.value)} />
            <Input type="password" placeholder="Dashboard Password (optional)" value={password} onChange={(e) => setPassword(e.target.value)} />
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                {isBlood ? "Lab Licence Pic Upload (Mandatory) *" : "Diagnostic Licence Pic Upload (Mandatory) *"}
              </label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Upload licence pic *"
                  value={licenseImageUrl}
                  onChange={(e) => setLicenseImageUrl(e.target.value)}
                />
                <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                  <Upload className="h-3.5 w-3.5" /> Licence Pic
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], setLicenseImageUrl)}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
            <h3 className="text-sm font-bold">Initial Test Rate Chart (Sample Name • Patient Price • Lab Payment)</h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <Input
                placeholder="Sample / Test Name (e.g. CBC)"
                value={draftRow.testName}
                onChange={(e) => setDraftRow({ ...draftRow, testName: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Patient Price (₹)"
                value={draftRow.originalRate}
                onChange={(e) => setDraftRow({ ...draftRow, originalRate: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Lab Payment (₹)"
                value={draftRow.labPayment}
                onChange={(e) => setDraftRow({ ...draftRow, labPayment: e.target.value })}
              />
              <Button type="button" variant="outline" onClick={addDraftToPending}>
                <Plus className="mr-1 h-4 w-4" /> Add Test Row
              </Button>
            </div>
            {pendingRows.length > 0 && (
              <div className="space-y-2">
                {pendingRows.map((row, idx) => (
                  <div key={`${row.testName}-${idx}`} className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-xs">
                    <span>
                      <strong>{row.testName}</strong> — Patient Price: ₹{row.originalRate} | Lab Payment: ₹{row.labPayment || "0"}
                    </span>
                    <button type="button" onClick={() => setPendingRows((prev) => prev.filter((_, i) => i !== idx))} className="text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" loading={submitting}>Submit {label} Profile for Admin Approval</Button>
        </form>
      )}
    </div>
  );
}
