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
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Owner Name</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">License #</th>
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-5 py-3">City</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(ambQ.data?.providers || []).map((p: any) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3 font-medium">{p.ownerName}</td>
                      <td className="px-5 py-3">{p.phone}</td>
                      <td className="px-5 py-3 font-mono text-xs">{p.licenseNumber}</td>
                      <td className="px-5 py-3">{p.vehicleNumber} ({p.vehicleType})</td>
                      <td className="px-5 py-3 text-muted">{p.city}</td>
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
        <DataCard>
          <DataCardHeader title="Blood Test Prescriptions & Next-Day Sample Dispatch" description="4-5 lab quotes (30%-40% discount) & home sample collector dispatch" icon={<FlaskConical className="h-4 w-4" />} />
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
      )}

      {/* 5. DIAGNOSTICS */}
      {tab === "diagnostics" && (
        <DataCard>
          <DataCardHeader title="Diagnostic Tests (20% Off) — Centers, Hospitals & Nursing Homes" description="Integrated software rates & patient bookings" icon={<Building2 className="h-4 w-4" />} />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase text-muted">
                <tr>
                  <th className="px-5 py-3">Test</th>
                  <th className="px-5 py-3">Facility</th>
                  <th className="px-5 py-3">Original Rate</th>
                  <th className="px-5 py-3">20% Off Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(diagQ.data?.tests || []).map((t: any) => (
                  <tr key={t.id}>
                    <td className="px-5 py-3 font-medium">{t.testName}</td>
                    <td className="px-5 py-3 text-xs text-muted">{t.center?.name} ({t.center?.facilityType})</td>
                    <td className="px-5 py-3 line-through text-muted">₹{t.originalRate}</td>
                    <td className="px-5 py-3 font-bold text-emerald-600">₹{t.discountedRate} (20% OFF)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataCard>
      )}

      {/* 6. CARE PROVIDERS (PHYSIO, NURSE, PHARMACIST) */}
      {tab === "providers" && (
        <div className="space-y-6">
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
                <span className="text-muted">Location: </span>
                <span className="font-medium text-foreground">
                  {viewingDoc.city || "Kolkata"} • {viewingDoc.chamberAddress || "—"}
                </span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <FileText className="h-4 w-4 text-primary" />
                  Uploaded Registration / Degree Certificate
                </h4>
                {viewingDoc.certificateUrl && (
                  <a
                    href={resolveAssetUrl(viewingDoc.certificateUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Open Original <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {!viewingDoc.certificateUrl ? (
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
