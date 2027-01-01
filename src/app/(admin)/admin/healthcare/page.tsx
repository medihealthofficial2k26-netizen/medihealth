"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Stethoscope,
  CalendarCheck,
  Ambulance,
  FlaskConical,
  Building2,
  Users,
  Check,
  X,
  Eye,
  ExternalLink,
  FileText,
  Power,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button, DataCard, DataCardHeader, Input, PageHeader, StatusBadge, Badge } from "@/components/common";
import { handleApiError } from "@/lib/error-handler";
import { resolveAssetUrl } from "@/lib/utils";
import { adminService } from "@/services/admin.service";

type OpsTab = "doctors" | "appointments" | "ambulances" | "blood_tests" | "diagnostics" | "providers";

export default function AdminHealthcareOpsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<OpsTab>("doctors");

  // Confirm appointment modal state
  const [confirmingAppt, setConfirmingAppt] = useState<any>(null);
  const [apptChamber, setApptChamber] = useState("");
  const [apptHours, setApptHours] = useState("10:30 AM - 01:00 PM");
  const [apptSerial, setApptSerial] = useState("SL-01");

  // Blood test dispatch modal state
  const [dispatchingBt, setDispatchingBt] = useState<any>(null);
  const [collectorName, setCollectorName] = useState("Rabin Chatterjee");
  const [collectorPhone, setCollectorPhone] = useState("+91 98301 23456");

  // Doctor document viewer & delete confirmation state
  const [viewingDoc, setViewingDoc] = useState<any>(null);
  const [deleteDoctorTarget, setDeleteDoctorTarget] = useState<any>(null);
  const [viewingSubmission, setViewingSubmission] = useState<{
    title: string;
    subtitle?: string;
    status?: string;
    fields: { label: string; value: string }[];
    docs: { label: string; url: string }[];
    chart?: any[];
    onApprove?: () => void;
    onReject?: () => void;
  } | null>(null);
  const [discountInputs, setDiscountInputs] = useState<Record<string, string>>({});

  const doctorsQ = useQuery({ queryKey: ["admin", "doctors"], queryFn: () => adminService.getDoctors("ALL"), enabled: tab === "doctors" });
  const apptsQ = useQuery({ queryKey: ["admin", "appointments"], queryFn: () => adminService.getAppointments(), enabled: tab === "appointments" });
  const ambQ = useQuery({ queryKey: ["admin", "ambulances"], queryFn: () => adminService.getAmbulances(), enabled: tab === "ambulances" });
  const btQ = useQuery({ queryKey: ["admin", "blood-tests"], queryFn: () => adminService.getBloodTests(), enabled: tab === "blood_tests" });
  const diagQ = useQuery({ queryKey: ["admin", "diagnostics"], queryFn: () => adminService.getDiagnostics(), enabled: tab === "diagnostics" });
  const provQ = useQuery({ queryKey: ["admin", "providers"], queryFn: () => adminService.getCareProviders(), enabled: tab === "providers" });

  const approveDoc = useMutation({
    mutationFn: (id: string) => adminService.approveDoctor(id),
    onSuccess: () => {
      toast.success("Doctor approved and live!");
      setViewingDoc(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
    },
    onError: (err) => handleApiError(err),
  });

  const rejectDoc = useMutation({
    mutationFn: (id: string) => adminService.rejectDoctor(id),
    onSuccess: () => {
      toast.success("Doctor rejected");
      setViewingDoc(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
    },
    onError: (err) => handleApiError(err),
  });

  const toggleDocStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive?: boolean }) =>
      adminService.toggleDoctorStatus(id, isActive),
    onSuccess: (res: any) => {
      toast.success(res?.isActive ? "Doctor marked Active" : "Doctor marked Inactive");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
    },
    onError: (err) => handleApiError(err),
  });

  const deleteDocMut = useMutation({
    mutationFn: (id: string) => adminService.deleteDoctor(id),
    onSuccess: () => {
      toast.success("Doctor profile deleted");
      setDeleteDoctorTarget(null);
      setViewingDoc(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
    },
    onError: (err) => handleApiError(err),
  });

  const confirmApptMut = useMutation({
    mutationFn: () =>
      adminService.confirmAppointment(confirmingAppt.id, {
        confirmedChamber: apptChamber || confirmingAppt.doctor?.chamberAddress || "Main Chamber, Kolkata",
        confirmedHours: apptHours,
        serialNumber: apptSerial,
      }),
    onSuccess: () => {
      toast.success("Appointment confirmed with chamber, hours & serial number!");
      setConfirmingAppt(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
  });

  const dispatchBtMut = useMutation({
    mutationFn: () =>
      adminService.dispatchBloodCollector(dispatchingBt.id, {
        collectorName,
        collectorPhone,
      }),
    onSuccess: () => {
      toast.success("Next-day home blood sample collector dispatched!");
      setDispatchingBt(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "blood-tests"] });
    },
  });

  const ambApprovalMut = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) =>
      approve ? adminService.approveAmbulanceProvider(id) : adminService.rejectAmbulanceProvider(id),
    onSuccess: (_res, vars) => {
      toast.success(vars.approve ? "Ambulance approved & live!" : "Ambulance rejected");
      setViewingSubmission(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "ambulances"] });
    },
    onError: (err) => handleApiError(err),
  });

  const labApprovalMut = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) =>
      approve ? adminService.approveLab(id) : adminService.rejectLab(id),
    onSuccess: (_res, vars) => {
      toast.success(vars.approve ? "Blood Lab approved & live!" : "Blood Lab rejected");
      setViewingSubmission(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "blood-tests"] });
    },
    onError: (err) => handleApiError(err),
  });

  const labDiscountMut = useMutation({
    mutationFn: ({ id, pct }: { id: string; pct: number }) => adminService.setLabDiscount(id, pct),
    onSuccess: (_res, vars) => {
      toast.success(`Blood Lab patient discount updated to ${vars.pct}% OFF!`);
      queryClient.invalidateQueries({ queryKey: ["admin", "blood-tests"] });
    },
    onError: (err) => handleApiError(err),
  });

  const diagApprovalMut = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) =>
      approve ? adminService.approveDiagnosticCenter(id) : adminService.rejectDiagnosticCenter(id),
    onSuccess: (_res, vars) => {
      toast.success(vars.approve ? "Diagnostic center approved & live!" : "Diagnostic center rejected");
      setViewingSubmission(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "diagnostics"] });
    },
    onError: (err) => handleApiError(err),
  });

  const diagDiscountMut = useMutation({
    mutationFn: ({ id, pct }: { id: string; pct: number }) => adminService.setDiagnosticCenterDiscount(id, pct),
    onSuccess: (_res, vars) => {
      toast.success(`Diagnostic center patient discount updated to ${vars.pct}% OFF!`);
      queryClient.invalidateQueries({ queryKey: ["admin", "diagnostics"] });
    },
    onError: (err) => handleApiError(err),
  });

  const careApprovalMut = useMutation({
    mutationFn: ({ id, approve }: { id: string; approve: boolean }) =>
      approve ? adminService.approveCareProvider(id) : adminService.rejectCareProvider(id),
    onSuccess: (_res, vars) => {
      toast.success(vars.approve ? "Care provider verified & live!" : "Care provider rejected");
      setViewingSubmission(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "providers"] });
    },
    onError: (err) => handleApiError(err),
  });

  const tabs: { key: OpsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "doctors", label: "Doctor Approvals", icon: Stethoscope },
    { key: "appointments", label: "Doctor Bookings (₹100)", icon: CalendarCheck },
    { key: "ambulances", label: "Ambulances & Owners", icon: Ambulance },
    { key: "blood_tests", label: "Blood Tests (30-40% Off)", icon: FlaskConical },
    { key: "diagnostics", label: "Diagnostic Tests (20% Off)", icon: Building2 },
    { key: "providers", label: "Physio, Nurse & Pharmacist", icon: Users },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Healthcare Operations Control"
        description="Approve doctors, confirm ₹100 appointments (chamber/hours/serial), manage ambulance owners, dispatch blood sample collectors, and oversee diagnostic & care staff."
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((tItem) => {
          const Icon = tItem.icon;
          const active = tab === tItem.key;
          return (
            <button
              key={tItem.key}
              onClick={() => setTab(tItem.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                active ? "bg-primary text-white shadow-sm" : "border border-border bg-card text-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tItem.label}
            </button>
          );
        })}
      </div>

      {/* 1. DOCTORS */}
      {tab === "doctors" && (
        <DataCard>
          <DataCardHeader title="Registered & Pending Doctors" description="Review academic degrees, certificates, photo, fees & West Bengal practice locations" icon={<Stethoscope className="h-4 w-4" />} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-surface text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Degrees &amp; Specialty</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">West Bengal Location</th>
                  <th className="px-4 py-3">Certificate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(doctorsQ.data || []).map((doc: any) => {
                  const isDocActive = doc.isActive !== false;
                  return (
                    <tr key={doc.id} className="hover:bg-surface/70">
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground whitespace-nowrap">{doc.name}</p>
                        {doc.phone && <p className="text-xs text-muted whitespace-nowrap">{doc.phone}</p>}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">{doc.qualification}</p>
                        <p className="text-xs uppercase text-muted">{doc.specialty}</p>
                      </td>
                      <td className="px-4 py-4 font-semibold whitespace-nowrap">₹{doc.consultationFee}</td>
                      <td className="px-4 py-4 text-xs text-muted max-w-[220px]">{doc.city || "Kolkata"} • {doc.chamberAddress}</td>
                      <td className="px-4 py-4 text-xs whitespace-nowrap">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="whitespace-nowrap"
                          onClick={() => setViewingDoc(doc)}
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0 text-primary" />
                          {doc.certificateUrl ? "View Doc" : "Details"}
                        </Button>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={(doc.approvalStatus || "APPROVED").toLowerCase()} />
                          <button
                            type="button"
                            onClick={() => toggleDocStatus.mutate({ id: doc.id, isActive: !isDocActive })}
                            title="Click to toggle Active / Inactive"
                            className="cursor-pointer transition hover:opacity-80"
                          >
                            <StatusBadge status={isDocActive ? "active" : "inactive"} />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex flex-nowrap items-center justify-end gap-1.5">
                          {doc.approvalStatus !== "APPROVED" && (
                            <Button size="sm" className="whitespace-nowrap" onClick={() => approveDoc.mutate(doc.id)} loading={approveDoc.isPending}>
                              <Check className="h-3.5 w-3.5 shrink-0" /> Approve
                            </Button>
                          )}
                          {doc.approvalStatus !== "REJECTED" && (
                            <Button size="sm" variant="outline" className="whitespace-nowrap" onClick={() => rejectDoc.mutate(doc.id)} loading={rejectDoc.isPending}>
                              <X className="h-3.5 w-3.5 shrink-0" /> Reject
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleDocStatus.mutate({ id: doc.id, isActive: !isDocActive })}
                            title={isDocActive ? "Mark Inactive" : "Mark Active"}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500/40 text-red-500 hover:bg-red-500/10"
                            onClick={() => setDeleteDoctorTarget(doc)}
                            title="Delete Doctor"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </DataCard>
      )}

      {/* 2. APPOINTMENTS */}
      {tab === "appointments" && (
        <DataCard>
          <DataCardHeader title="₹100 Doctor Bookings" description="Confirm clinic/chamber, consultation hours, and patient serial number" icon={<CalendarCheck className="h-4 w-4" />} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-surface text-xs uppercase text-muted">
                <tr>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Doctor</th>
                  <th className="px-5 py-3">Booking Fee</th>
                  <th className="px-5 py-3">Confirmed Chamber &amp; Hours</th>
                  <th className="px-5 py-3">Serial #</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(apptsQ.data || []).map((a: any) => (
                  <tr key={a.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium">{a.patientName}</p>
                      <p className="text-xs text-muted">{a.patientPhone}</p>
                    </td>
                    <td className="px-5 py-4">{a.doctor?.name}</td>
                    <td className="px-5 py-4 font-semibold text-emerald-600">₹{a.bookingFee || a.fee} ({a.paymentStatus})</td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {a.confirmedChamber ? `${a.confirmedChamber} • ${a.confirmedHours}` : "Pending Admin Confirmation"}
                    </td>
                    <td className="px-5 py-4 font-bold text-primary">{a.serialNumber || "—"}</td>
                    <td className="px-5 py-4"><StatusBadge status={a.status?.toLowerCase()} /></td>
                    <td className="px-5 py-4">
                      <Button
                        size="sm"
                        onClick={() => {
                          setConfirmingAppt(a);
                          setApptChamber(a.doctor?.chamberAddress || "");
                        }}
                      >
                        Confirm Chamber &amp; Serial
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataCard>
      )}

      {/* 3. AMBULANCES */}
      {tab === "ambulances" && (
        <div className="space-y-6">
          <DataCard>
            <DataCardHeader title="Registered Ambulance Owners" description="Full provider data accessible by Admin" icon={<Ambulance className="h-4 w-4" />} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Ambulance &amp; Owner</th>
                    <th className="px-5 py-3">Driver</th>
                    <th className="px-5 py-3">Bank Account / ₹2 Km Consent</th>
                    <th className="px-5 py-3">Vehicle &amp; License</th>
                    <th className="px-5 py-3">Approval</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(ambQ.data?.providers || []).map((p: any) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {p.ambulancePicUrl ? (
                            <img src={resolveAssetUrl(p.ambulancePicUrl) || p.ambulancePicUrl} alt={p.ownerName} className="h-10 w-10 rounded-lg border border-border object-cover" />
                          ) : null}
                          <div>
                            <p className="font-medium">{p.ownerName}</p>
                            <p className="text-xs text-muted">{p.phone} • {p.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <p className="font-medium text-foreground">{p.driverName || "—"}</p>
                        <p className="text-muted">{p.driverPhone || "—"}</p>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <p className="font-medium">{p.bankAccountHolder || "—"} {p.upiId ? `(${p.upiId})` : ""}</p>
                        <p className="text-muted">{p.perKmPlatformConsentAccepted ? "✅ ₹2/km consent accepted" : "No consent"}</p>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <p className="font-mono">{p.licenseNumber}</p>
                        <p className="text-muted">{p.vehicleNumber} ({p.vehicleType})</p>
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={(p.approvalStatus || "APPROVED").toLowerCase()} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setViewingSubmission({
                                title: `Ambulance Profile — ${p.ownerName}`,
                                subtitle: `License: ${p.licenseNumber} • Vehicle: ${p.vehicleNumber}`,
                                status: p.approvalStatus || "APPROVED",
                                fields: [
                                  { label: "Owner Name & Phone", value: `${p.ownerName} (${p.phone})` },
                                  { label: "Driver Name & Phone", value: `${p.driverName || "—"} (${p.driverPhone || "—"})` },
                                  { label: "City / Area", value: `${p.city || "Kolkata"}` },
                                  {
                                    label: "Bank Account Owner",
                                    value: `${p.bankAccountHolder || "—"} ${p.bankAccountNumber ? `• A/C ${p.bankAccountNumber} (${p.ifscCode || ""}) ${p.bankName || ""}` : ""} ${p.upiId ? `• UPI: ${p.upiId}` : ""}`,
                                  },
                                  { label: "Platform Consent", value: p.perKmPlatformConsentAccepted ? "✅ As per km charge 2 rupees accepted" : "Not accepted" },
                                ],
                                docs: [
                                  ...(p.ambulancePicUrl ? [{ label: "Ambulance Picture", url: p.ambulancePicUrl }] : []),
                                  ...(p.drivingLicensePicUrl ? [{ label: "Driver Driving Licence Pic", url: p.drivingLicensePicUrl }] : []),
                                ],
                                onApprove: () => ambApprovalMut.mutate({ id: p.id, approve: true }),
                                onReject: () => ambApprovalMut.mutate({ id: p.id, approve: false }),
                              })
                            }
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" /> Inspect Docs
                          </Button>
                          {p.approvalStatus !== "APPROVED" && (
                            <Button size="sm" onClick={() => ambApprovalMut.mutate({ id: p.id, approve: true })}>
                              <Check className="mr-1 h-3.5 w-3.5" /> Approve
                            </Button>
                          )}
                          {p.approvalStatus !== "REJECTED" && (
                            <Button size="sm" variant="outline" onClick={() => ambApprovalMut.mutate({ id: p.id, approve: false })}>
                              <X className="mr-1 h-3.5 w-3.5" /> Reject
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>

          <DataCard>
            <DataCardHeader title="Emergency Ambulance Requests" description="Live requests & notified providers" icon={<Ambulance className="h-4 w-4 text-red-500" />} />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Patient</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">Assigned Driver</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(ambQ.data?.requests || []).map((r: any) => (
                    <tr key={r.id}>
                      <td className="px-5 py-3 font-medium">{r.patientName}</td>
                      <td className="px-5 py-3">{r.contactPhone}</td>
                      <td className="px-5 py-3 text-xs text-muted">{r.locationAddress}</td>
                      <td className="px-5 py-3 text-xs">{r.driverName} ({r.driverPhone})</td>
                      <td className="px-5 py-3"><StatusBadge status={r.status?.toLowerCase()} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* 4. BLOOD TESTS */}
      {tab === "blood_tests" && (
        <div className="space-y-6">
          <DataCard>
            <DataCardHeader
              title="Registered Blood Pathology Labs — Approval & Patient Discount % Setup"
              description="Inspect Lab Licence & rate chart (Sample Name, Patient Price, Lab Payment). Set 30%/40% or custom patient discount % (patients never see Lab Payment)."
              icon={<FlaskConical className="h-4 w-4" />}
            />
            <div className="divide-y divide-border">
              {(btQ.data?.labs || []).map((lab: any) => {
                const draftKey = `lab:${lab.id}`;
                const draftVal = discountInputs[draftKey] ?? String(lab.adminDiscountPercent ?? 30);
                return (
                  <div key={lab.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {lab.licenseImageUrl && (
                          <img src={resolveAssetUrl(lab.licenseImageUrl) || lab.licenseImageUrl} alt={lab.name} className="h-12 w-12 rounded-xl border border-border object-cover" />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-foreground">{lab.name}</p>
                            <StatusBadge status={(lab.approvalStatus || "APPROVED").toLowerCase()} />
                          </div>
                          <p className="text-xs text-muted">
                            License: <span className="font-mono">{lab.licenseNumber}</span> • {lab.phone} • {lab.address}, {lab.city}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1 rounded-xl border border-border bg-surface px-2 py-1">
                          {[30, 35, 40].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => {
                                setDiscountInputs((prev) => ({ ...prev, [draftKey]: String(pct) }));
                                labDiscountMut.mutate({ id: lab.id, pct });
                              }}
                              className={`rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer ${
                                lab.adminDiscountPercent === pct ? "bg-primary text-white" : "hover:bg-card text-foreground"
                              }`}
                            >
                              {pct}% Off
                            </button>
                          ))}
                          <Input
                            type="number"
                            className="h-7 w-16 text-xs"
                            value={draftVal}
                            onChange={(e) => setDiscountInputs((prev) => ({ ...prev, [draftKey]: e.target.value }))}
                          />
                          <Button size="sm" variant="outline" onClick={() => labDiscountMut.mutate({ id: lab.id, pct: Number(draftVal) || 30 })}>
                            Set %
                          </Button>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setViewingSubmission({
                              title: `Blood Lab — ${lab.name}`,
                              subtitle: `License: ${lab.licenseNumber} • Phone: ${lab.phone}`,
                              status: lab.approvalStatus || "APPROVED",
                              fields: [
                                { label: "Address", value: `${lab.address}, ${lab.city}` },
                                { label: "Admin Discount %", value: lab.adminDiscountPercent !== null && lab.adminDiscountPercent !== undefined ? `${lab.adminDiscountPercent}% OFF` : "Default (30-40%)" },
                              ],
                              docs: lab.licenseImageUrl ? [{ label: "Lab Licence Picture", url: lab.licenseImageUrl }] : [],
                              chart: lab.testRates || [],
                              onApprove: () => labApprovalMut.mutate({ id: lab.id, approve: true }),
                              onReject: () => labApprovalMut.mutate({ id: lab.id, approve: false }),
                            })
                          }
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" /> Inspect
                        </Button>
                        {lab.approvalStatus !== "APPROVED" && (
                          <Button size="sm" onClick={() => labApprovalMut.mutate({ id: lab.id, approve: true })}>Approve</Button>
                        )}
                        {lab.approvalStatus !== "REJECTED" && (
                          <Button size="sm" variant="outline" onClick={() => labApprovalMut.mutate({ id: lab.id, approve: false })}>Reject</Button>
                        )}
                      </div>
                    </div>

                    {(lab.testRates || []).length > 0 && (
                      <div className="overflow-x-auto rounded-xl border border-border">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-surface uppercase text-muted">
                            <tr>
                              <th className="px-4 py-2">Sample / Test Name</th>
                              <th className="px-4 py-2">Patient Price</th>
                              <th className="px-4 py-2">Lab Payment (Admin Only)</th>
                              <th className="px-4 py-2">Patient View (Flipkart Style)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {lab.testRates.map((r: any) => (
                              <tr key={r.id}>
                                <td className="px-4 py-2 font-medium">{r.testName}</td>
                                <td className="px-4 py-2">₹{r.originalRate}</td>
                                <td className="px-4 py-2 font-semibold text-sky-600">₹{r.labPayment ?? 0}</td>
                                <td className="px-4 py-2">
                                  <span className="line-through text-muted mr-1.5">₹{r.originalRate}</span>
                                  <span className="font-bold text-emerald-600">₹{r.discountedRate} ({r.discountPercent}% off)</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </DataCard>

          <DataCard>
            <DataCardHeader title="Blood Test Prescriptions & Next-Day Sample Dispatch" description="Patient blood test quotes & home sample collector dispatch" icon={<FlaskConical className="h-4 w-4" />} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Patient</th>
                    <th className="px-5 py-3">Selected Lab</th>
                    <th className="px-5 py-3">Paid Amount</th>
                    <th className="px-5 py-3">Next-Day Collection</th>
                    <th className="px-5 py-3">Collector</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(btQ.data?.requests || []).map((r: any) => (
                    <tr key={r.id}>
                      <td className="px-5 py-4">
                        <p className="font-medium">{r.patientName}</p>
                        <p className="text-xs text-muted">{r.patientPhone} • {r.collectionAddress}</p>
                      </td>
                      <td className="px-5 py-4">{r.selectedLabName || `${r.quotesJson?.length || 0} quotes sent`}</td>
                      <td className="px-5 py-4 font-semibold">₹{r.totalDiscountedAmount || 0}</td>
                      <td className="px-5 py-4 text-xs text-muted">{r.collectionDate || "Next day"} {r.collectionTimeSlot || ""}</td>
                      <td className="px-5 py-4 text-xs">{r.collectorName || "Not dispatched"}</td>
                      <td className="px-5 py-4"><StatusBadge status={r.status?.toLowerCase()} /></td>
                      <td className="px-5 py-4">
                        <Button size="sm" onClick={() => setDispatchingBt(r)}>Dispatch Home Collector</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* 5. DIAGNOSTICS */}
      {tab === "diagnostics" && (
        <div className="space-y-6">
          <DataCard>
            <DataCardHeader
              title="Registered Diagnostic Centers, Hospitals & Nursing Homes — Approval & Discount %"
              description="Inspect Licence & test chart (Sample/Test Name, Patient Price, Lab Payment). Set patient discount % (Flipkart-style crossed-out MRP)."
              icon={<Building2 className="h-4 w-4" />}
            />
            <div className="divide-y divide-border">
              {(diagQ.data?.centers || []).map((center: any) => {
                const draftKey = `diag:${center.id}`;
                const draftVal = discountInputs[draftKey] ?? String(center.adminDiscountPercent ?? 20);
                return (
                  <div key={center.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {center.licenseImageUrl && (
                          <img src={resolveAssetUrl(center.licenseImageUrl) || center.licenseImageUrl} alt={center.name} className="h-12 w-12 rounded-xl border border-border object-cover" />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-foreground">{center.name}</p>
                            <Badge variant="info">{center.facilityType}</Badge>
                            <StatusBadge status={(center.approvalStatus || "APPROVED").toLowerCase()} />
                          </div>
                          <p className="text-xs text-muted">
                            License: <span className="font-mono">{center.licenseNumber}</span> • {center.phone} • {center.address}, {center.city}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1 rounded-xl border border-border bg-surface px-2 py-1">
                          {[20, 30, 40].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => {
                                setDiscountInputs((prev) => ({ ...prev, [draftKey]: String(pct) }));
                                diagDiscountMut.mutate({ id: center.id, pct });
                              }}
                              className={`rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer ${
                                center.adminDiscountPercent === pct ? "bg-primary text-white" : "hover:bg-card text-foreground"
                              }`}
                            >
                              {pct}% Off
                            </button>
                          ))}
                          <Input
                            type="number"
                            className="h-7 w-16 text-xs"
                            value={draftVal}
                            onChange={(e) => setDiscountInputs((prev) => ({ ...prev, [draftKey]: e.target.value }))}
                          />
                          <Button size="sm" variant="outline" onClick={() => diagDiscountMut.mutate({ id: center.id, pct: Number(draftVal) || 20 })}>
                            Set %
                          </Button>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setViewingSubmission({
                              title: `Diagnostic Center — ${center.name}`,
                              subtitle: `License: ${center.licenseNumber} • Phone: ${center.phone}`,
                              status: center.approvalStatus || "APPROVED",
                              fields: [
                                { label: "Facility Type", value: center.facilityType },
                                { label: "Address", value: `${center.address}, ${center.city}` },
                                { label: "Admin Discount %", value: center.adminDiscountPercent !== null && center.adminDiscountPercent !== undefined ? `${center.adminDiscountPercent}% OFF` : "Default (20%)" },
                              ],
                              docs: center.licenseImageUrl ? [{ label: "Centre Licence Picture", url: center.licenseImageUrl }] : [],
                              chart: center.tests || [],
                              onApprove: () => diagApprovalMut.mutate({ id: center.id, approve: true }),
                              onReject: () => diagApprovalMut.mutate({ id: center.id, approve: false }),
                            })
                          }
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" /> Inspect
                        </Button>
                        {center.approvalStatus !== "APPROVED" && (
                          <Button size="sm" onClick={() => diagApprovalMut.mutate({ id: center.id, approve: true })}>Approve</Button>
                        )}
                        {center.approvalStatus !== "REJECTED" && (
                          <Button size="sm" variant="outline" onClick={() => diagApprovalMut.mutate({ id: center.id, approve: false })}>Reject</Button>
                        )}
                      </div>
                    </div>

                    {(center.tests || []).length > 0 && (
                      <div className="overflow-x-auto rounded-xl border border-border">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-surface uppercase text-muted">
                            <tr>
                              <th className="px-4 py-2">Test Name</th>
                              <th className="px-4 py-2">Patient Price</th>
                              <th className="px-4 py-2">Lab Payment (Admin Only)</th>
                              <th className="px-4 py-2">Patient View (Flipkart Style)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {center.tests.map((t: any) => (
                              <tr key={t.id}>
                                <td className="px-4 py-2 font-medium">{t.testName}</td>
                                <td className="px-4 py-2">₹{t.originalRate}</td>
                                <td className="px-4 py-2 font-semibold text-sky-600">₹{t.labPayment ?? 0}</td>
                                <td className="px-4 py-2">
                                  <span className="line-through text-muted mr-1.5">₹{t.originalRate}</span>
                                  <span className="font-bold text-emerald-600">₹{t.discountedRate} ({t.discountPercent}% off)</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </DataCard>

          <DataCard>
            <DataCardHeader title="All Diagnostic Tests Catalog" description="Combined diagnostic rates across centers" icon={<Building2 className="h-4 w-4" />} />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Test</th>
                    <th className="px-5 py-3">Facility</th>
                    <th className="px-5 py-3">Patient Price</th>
                    <th className="px-5 py-3">Lab Payment</th>
                    <th className="px-5 py-3">Patient Sees</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(diagQ.data?.tests || []).map((t: any) => (
                    <tr key={t.id}>
                      <td className="px-5 py-3 font-medium">{t.testName}</td>
                      <td className="px-5 py-3 text-xs text-muted">{t.center?.name} ({t.center?.facilityType})</td>
                      <td className="px-5 py-3">₹{t.originalRate}</td>
                      <td className="px-5 py-3 font-semibold text-sky-600">₹{t.labPayment ?? 0}</td>
                      <td className="px-5 py-3 font-bold text-emerald-600">₹{t.discountedRate} ({t.discountPercent ?? 20}% OFF)</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* 6. CARE PROVIDERS (PHYSIO, NURSE, PHARMACIST) */}
      {tab === "providers" && (
        <div className="space-y-6">
          <DataCard>
            <DataCardHeader
              title="Physiotherapist, Home Nurse & Pharmacist Approvals"
              description="Verify uploaded Photo and Degree Certificates before providers go live to the public"
              icon={<Users className="h-4 w-4" />}
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Provider</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Qualifications</th>
                    <th className="px-5 py-3">Fee &amp; Location</th>
                    <th className="px-5 py-3">Approval</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(provQ.data?.providers || []).map((p: any) => {
                    const certDocs = Array.isArray(p.degreeCertificates) && p.degreeCertificates.length > 0
                      ? p.degreeCertificates.map((d: any, i: number) => ({ label: `Degree #${i + 1}: ${d.degreeName || d.degree}`, url: d.certificateUrl }))
                      : p.certificateUrl
                        ? [{ label: "Degree Certificate", url: p.certificateUrl }]
                        : [];
                    return (
                      <tr key={p.id}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            {p.photoUrl ? (
                              <img src={resolveAssetUrl(p.photoUrl) || p.photoUrl} alt={p.name} className="h-10 w-10 rounded-full border border-border object-cover" />
                            ) : null}
                            <div>
                              <p className="font-medium">{p.name}</p>
                              <p className="text-xs text-muted">{p.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3"><Badge variant="info">{p.providerType}</Badge></td>
                        <td className="px-5 py-3 text-xs">{p.qualifications}</td>
                        <td className="px-5 py-3 text-xs">
                          <p className="font-semibold">₹{p.feeAmount} ({p.feePeriod})</p>
                          <p className="text-muted">{p.address}, {p.city}</p>
                        </td>
                        <td className="px-5 py-3"><StatusBadge status={(p.approvalStatus || "APPROVED").toLowerCase()} /></td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setViewingSubmission({
                                  title: `${p.providerType} — ${p.name}`,
                                  subtitle: `${p.qualifications} • ${p.phone}`,
                                  status: p.approvalStatus || "APPROVED",
                                  fields: [
                                    { label: "License #", value: p.licenseNumber || "—" },
                                    { label: "Fee", value: `₹${p.feeAmount} (${p.feePeriod})` },
                                    { label: "Address", value: `${p.address}, ${p.city}` },
                                  ],
                                  docs: [
                                    ...(p.photoUrl ? [{ label: "Profile Photo", url: p.photoUrl }] : []),
                                    ...certDocs,
                                  ],
                                  onApprove: () => careApprovalMut.mutate({ id: p.id, approve: true }),
                                  onReject: () => careApprovalMut.mutate({ id: p.id, approve: false }),
                                })
                              }
                            >
                              <Eye className="mr-1 h-3.5 w-3.5" /> Docs ({certDocs.length})
                            </Button>
                            {p.approvalStatus !== "APPROVED" && (
                              <Button size="sm" onClick={() => careApprovalMut.mutate({ id: p.id, approve: true })}>
                                <Check className="mr-1 h-3.5 w-3.5" /> Approve
                              </Button>
                            )}
                            {p.approvalStatus !== "REJECTED" && (
                              <Button size="sm" variant="outline" onClick={() => careApprovalMut.mutate({ id: p.id, approve: false })}>
                                <X className="mr-1 h-3.5 w-3.5" /> Reject
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </DataCard>

          <DataCard>
            <DataCardHeader title="Care Provider Bookings & Advance Alerts" description="Physiotherapists, Home Caretakers/Nurses, and Pharmacists (₹2,000-₹3,000 advance)" icon={<Users className="h-4 w-4" />} />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Provider</th>
                    <th className="px-5 py-3">Patient / Customer</th>
                    <th className="px-5 py-3">Fee / Advance</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(provQ.data?.bookings || []).map((b: any) => (
                    <tr key={b.id}>
                      <td className="px-5 py-3"><Badge variant="info">{b.providerType}</Badge></td>
                      <td className="px-5 py-3 font-medium">{b.provider?.name}</td>
                      <td className="px-5 py-3">
                        <p>{b.patientName}</p>
                        <p className="text-xs text-muted">{b.patientPhone} • {b.patientAddress}</p>
                      </td>
                      <td className="px-5 py-3 font-semibold">
                        ₹{b.quotedFee} {b.advancePaid > 0 ? `(Adv Paid: ₹${b.advancePaid})` : ""}
                      </td>
                      <td className="px-5 py-3"><StatusBadge status={b.bookingStatus?.toLowerCase()} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* Confirm Appointment Modal */}
      {confirmingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold">Confirm Chamber &amp; Serial Number</h3>
            <p className="text-xs text-muted">Patient: {confirmingAppt.patientName} • Doctor: {confirmingAppt.doctor?.name}</p>
            <Input placeholder="Confirmed Clinic / Chamber" value={apptChamber} onChange={(e) => setApptChamber(e.target.value)} />
            <Input placeholder="Consultation Hours (e.g. 10:30 AM - 1:00 PM)" value={apptHours} onChange={(e) => setApptHours(e.target.value)} />
            <Input placeholder="Assigned Serial Number (e.g. SL-14)" value={apptSerial} onChange={(e) => setApptSerial(e.target.value)} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmingAppt(null)}>Cancel</Button>
              <Button onClick={() => confirmApptMut.mutate()} loading={confirmApptMut.isPending}>Confirm &amp; Notify Patient</Button>
            </div>
          </div>
        </div>
      )}

      {/* Dispatch Blood Collector Modal */}
      {dispatchingBt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold">Dispatch Next-Day Blood Collector</h3>
            <p className="text-xs text-muted">Patient: {dispatchingBt.patientName} • Address: {dispatchingBt.collectionAddress}</p>
            <Input placeholder="Collector / Phlebotomist Name" value={collectorName} onChange={(e) => setCollectorName(e.target.value)} />
            <Input placeholder="Collector Phone" value={collectorPhone} onChange={(e) => setCollectorPhone(e.target.value)} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDispatchingBt(null)}>Cancel</Button>
              <Button onClick={() => dispatchBtMut.mutate()} loading={dispatchBtMut.isPending}>Dispatch Collector</Button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Document Verification Modal */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div className="flex items-center gap-3">
                {viewingDoc.avatarUrl && (
                  <img
                    src={resolveAssetUrl(viewingDoc.avatarUrl)}
                    alt={viewingDoc.name}
                    className="h-12 w-12 rounded-full border border-border object-cover"
                  />
                )}
                <div>
                  <h3 className="text-lg font-bold text-foreground">{viewingDoc.name}</h3>
                  <p className="text-xs text-muted">
                    {viewingDoc.qualification} • {viewingDoc.specialty}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setViewingDoc(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-surface/60 p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-muted">Reg. No: </span>
                <span className="font-mono font-semibold text-foreground">{viewingDoc.registrationNumber || "—"}</span>
              </div>
              <div>
                <span className="text-muted">Phone: </span>
                <span className="font-medium text-foreground">{viewingDoc.phone || "—"}</span>
              </div>
              <div>
                <span className="text-muted">Email: </span>
                <span className="font-medium text-foreground">{viewingDoc.email || "—"}</span>
              </div>
              <div>
                <span className="text-muted">Consultation Fee: </span>
                <span className="font-semibold text-foreground">₹{viewingDoc.consultationFee}</span>
              </div>
              <div>
                <span className="text-muted">Affiliated Hospital: </span>
                <span className="font-medium text-foreground">{viewingDoc.hospitalAffiliation || "—"}</span>
              </div>
              <div>
                <span className="text-muted">Practice Location: </span>
                <span className="font-medium text-foreground">
                  {viewingDoc.city || "Kolkata"} • {viewingDoc.chamberAddress || "—"}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-muted">Bank / UPI: </span>
                <span className="font-medium text-foreground">
                  {viewingDoc.bankAccountNumber
                    ? `${viewingDoc.bankAccountHolder || ""} • A/C ${viewingDoc.bankAccountNumber} (${viewingDoc.ifscCode || ""}) ${viewingDoc.bankName || ""}`
                    : ""}
                  {viewingDoc.upiId ? `${viewingDoc.bankAccountNumber ? " | " : ""}UPI: ${viewingDoc.upiId}` : ""}
                  {!viewingDoc.bankAccountNumber && !viewingDoc.upiId ? "—" : ""}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-muted">Consents: </span>
                <span className="font-medium text-foreground">
                  ₹20/patient platform fee: {viewingDoc.platformFeeConsentAccepted ? "✅ Accepted" : "—"} • Clinic dashboard fee policy:{" "}
                  {viewingDoc.clinicFeePolicyConsentAccepted ? "✅ Accepted" : "—"}
                </span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <FileText className="h-4 w-4 text-primary" />
                  Uploaded Degrees &amp; Certificates
                </h4>
                {viewingDoc.certificateUrl && (
                  <a
                    href={resolveAssetUrl(viewingDoc.certificateUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Open Primary <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {Array.isArray(viewingDoc.degreeCertificates) && viewingDoc.degreeCertificates.length > 0 ? (
                <div className="space-y-3">
                  {viewingDoc.degreeCertificates.map((entry: any, idx: number) => {
                    const docUrl = resolveAssetUrl(entry.certificateUrl) || entry.certificateUrl || "";
                    const isPdf = docUrl.startsWith("data:application/pdf") || /\.pdf(\?|$)/i.test(docUrl);
                    const isImage =
                      docUrl.startsWith("data:image/") ||
                      /\.(png|jpe?g|webp|gif|bmp|svg)(\?|$)/i.test(docUrl);
                    return (
                      <div key={idx} className="rounded-xl border border-border bg-surface/50 p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-foreground">
                            Degree #{idx + 1}: {entry.degree}
                          </span>
                          {docUrl && (
                            <a href={docUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                              Open <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        {isImage ? (
                          <img src={docUrl} alt={entry.degree} className="mx-auto max-h-64 rounded-lg object-contain" />
                        ) : isPdf ? (
                          <iframe src={docUrl} title={entry.degree} className="h-64 w-full rounded-lg border border-border" />
                        ) : (
                          <p className="break-all font-mono text-xs text-primary">{docUrl}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : !viewingDoc.certificateUrl ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
                  No certificate or document was uploaded for this doctor.
                </div>
              ) : (() => {
                const docUrl = resolveAssetUrl(viewingDoc.certificateUrl) || viewingDoc.certificateUrl;
                const isPdf = docUrl.startsWith("data:application/pdf") || /\.pdf(\?|$)/i.test(docUrl);
                const isImage =
                  docUrl.startsWith("data:image/") ||
                  /\.(png|jpe?g|webp|gif|bmp|svg)(\?|$)/i.test(docUrl);

                if (isImage) {
                  return (
                    <div className="overflow-hidden rounded-xl border border-border bg-surface p-2 text-center">
                      <img
                        src={docUrl}
                        alt="Doctor Certificate"
                        className="mx-auto max-h-96 rounded-lg object-contain"
                      />
                    </div>
                  );
                }
                if (isPdf) {
                  return (
                    <iframe
                      src={docUrl}
                      title="Doctor Certificate PDF"
                      className="h-96 w-full rounded-xl border border-border bg-surface"
                    />
                  );
                }
                return (
                  <div className="rounded-xl border border-border bg-surface p-4 text-xs">
                    <p className="font-medium text-foreground">Document Reference:</p>
                    <p className="mt-1 break-all font-mono text-primary">{docUrl}</p>
                  </div>
                );
              })()}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div className="flex items-center gap-2">
                <StatusBadge status={(viewingDoc.approvalStatus || "APPROVED").toLowerCase()} />
                <StatusBadge status={viewingDoc.isActive !== false ? "active" : "inactive"} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => setViewingDoc(null)}>
                  Close
                </Button>
                {viewingDoc.approvalStatus !== "REJECTED" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => rejectDoc.mutate(viewingDoc.id)}
                    loading={rejectDoc.isPending}
                  >
                    <X className="mr-1 h-4 w-4" />
                    Reject
                  </Button>
                )}
                {viewingDoc.approvalStatus !== "APPROVED" && (
                  <Button
                    type="button"
                    onClick={() => approveDoc.mutate(viewingDoc.id)}
                    loading={approveDoc.isPending}
                  >
                    <Check className="mr-1 h-4 w-4" />
                    Verify &amp; Approve
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generic Provider Document & Chart Inspection Modal */}
      {viewingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">{viewingSubmission.title}</h3>
                {viewingSubmission.subtitle && <p className="text-xs text-muted">{viewingSubmission.subtitle}</p>}
              </div>
              <button type="button" onClick={() => setViewingSubmission(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-surface/60 p-4 text-xs sm:grid-cols-2">
              {viewingSubmission.fields.map((f, idx) => (
                <div key={idx}>
                  <span className="text-muted">{f.label}: </span>
                  <span className="font-medium text-foreground">{f.value}</span>
                </div>
              ))}
            </div>

            {viewingSubmission.docs.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Uploaded Pictures &amp; Certificates</h4>
                {viewingSubmission.docs.map((doc, idx) => {
                  const docUrl = resolveAssetUrl(doc.url) || doc.url;
                  const isPdf = docUrl.startsWith("data:application/pdf") || /\.pdf(\?|$)/i.test(docUrl);
                  return (
                    <div key={idx} className="rounded-xl border border-border bg-surface/50 p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold">{doc.label}</span>
                        <a href={docUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                          Open <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      {isPdf ? (
                        <iframe src={docUrl} title={doc.label} className="h-64 w-full rounded-lg border border-border" />
                      ) : (
                        <img src={docUrl} alt={doc.label} className="mx-auto max-h-64 rounded-lg object-contain" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {viewingSubmission.chart && viewingSubmission.chart.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-foreground">Rate Chart (Sample • Patient Price • Lab Payment)</h4>
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface text-muted uppercase">
                      <tr>
                        <th className="px-3 py-2">Test / Sample</th>
                        <th className="px-3 py-2">Patient Price</th>
                        <th className="px-3 py-2">Lab Payment</th>
                        <th className="px-3 py-2">Discounted View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {viewingSubmission.chart.map((row: any) => (
                        <tr key={row.id}>
                          <td className="px-3 py-2 font-medium">{row.testName}</td>
                          <td className="px-3 py-2">₹{row.originalRate}</td>
                          <td className="px-3 py-2 font-semibold text-sky-600">₹{row.labPayment ?? 0}</td>
                          <td className="px-3 py-2 font-semibold text-emerald-600">₹{row.discountedRate} ({row.discountPercent}% off)</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              {viewingSubmission.status ? <StatusBadge status={viewingSubmission.status.toLowerCase()} /> : <span />}
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setViewingSubmission(null)}>Close</Button>
                {viewingSubmission.onReject && viewingSubmission.status !== "REJECTED" && (
                  <Button type="button" variant="outline" onClick={viewingSubmission.onReject}>
                    <X className="mr-1 h-4 w-4" /> Reject
                  </Button>
                )}
                {viewingSubmission.onApprove && viewingSubmission.status !== "APPROVED" && (
                  <Button type="button" onClick={viewingSubmission.onApprove}>
                    <Check className="mr-1 h-4 w-4" /> Verify &amp; Approve
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Doctor Confirmation Modal */}
      {deleteDoctorTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold text-foreground">Delete Doctor Profile</h3>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to delete <strong className="text-foreground">{deleteDoctorTarget.name}</strong>?
              Doctors with existing appointments can be marked Inactive instead.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteDoctorTarget(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={() => deleteDocMut.mutate(deleteDoctorTarget.id)}
                loading={deleteDocMut.isPending}
              >
                <Trash2 className="mr-1 h-4 w-4" />
                Delete Doctor
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
