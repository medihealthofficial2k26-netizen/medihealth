"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Stethoscope,
  Store,
  Ambulance,
  FlaskConical,
  Building2,
  HeartPulse,
  Users,
  Pill,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button, Input, PreferenceControls } from "@/components/common";
import { ClinicPortalSection } from "@/components/forms/clinic-portal-section";
import { LabDiagnosticPortalSection } from "@/components/forms/lab-diagnostic-portal-section";
import { healthcareService } from "@/services/healthcare.service";

type FormTab =
  | "doctor"
  | "clinic"
  | "pharmacy"
  | "ambulance"
  | "lab"
  | "diagnostic"
  | "physiotherapist"
  | "nurse"
  | "pharmacist";

const TABS: { key: FormTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "doctor", label: "Doctor Form & Login", icon: Stethoscope },
  { key: "clinic", label: "Clinic / Hospital Profile", icon: Building2 },
  { key: "pharmacy", label: "Pharmacy & ERP API", icon: Store },
  { key: "ambulance", label: "Ambulance Owner", icon: Ambulance },
  { key: "lab", label: "Pathology Lab (30-40% Off)", icon: FlaskConical },
  { key: "diagnostic", label: "Diagnostic Tests (20% Off)", icon: Building2 },
  { key: "physiotherapist", label: "Physiotherapist Form", icon: HeartPulse },
  { key: "nurse", label: "Nurse / Caretaker Form", icon: Users },
  { key: "pharmacist", label: "Pharmacist Form (Annual)", icon: Pill },
];

export default function PartnerFormsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FormTab>("doctor");
  const [doctorMode, setDoctorMode] = useState<"register" | "login">("register");
  const [submitting, setSubmitting] = useState(false);

  // Doctor states
  const [docForm, setDocForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    specialty: "general",
    registrationNumber: "",
    hospitalAffiliation: "",
    city: "Kolkata",
    district: "Kolkata",
    chamberAddress: "",
    avatarUrl: "",
    bankAccountHolder: "",
    bankAccountNumber: "",
    ifscCode: "",
    bankName: "",
    upiId: "",
    platformFeeConsentAccepted: false,
    clinicFeePolicyConsentAccepted: false,
  });
  const [docDegrees, setDocDegrees] = useState<{ degree: string; certificateUrl: string }[]>(() =>
    Array.from({ length: 5 }, () => ({ degree: "", certificateUrl: "" })),
  );
  const [docLogin, setDocLogin] = useState({ phone: "", email: "", password: "" });
  const [loggedDoctor, setLoggedDoctor] = useState<any>(null);
  const [clinicConsultationFee, setClinicConsultationFee] = useState("");
  const [clinicVideoFee, setClinicVideoFee] = useState("");

  // Pharmacy states
  const [pharmForm, setPharmForm] = useState({
    name: "",
    licenseNumber: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    city: "Kolkata",
    pinCode: "700001",
    latitude: "22.5726",
    longitude: "88.3639",
    softwareType: "MARG",
  });
  const [registeredStore, setRegisteredStore] = useState<any>(null);
  const [erpSampleItem, setErpSampleItem] = useState({
    itemCode: "MARG-001",
    itemName: "Dolo 650mg Tablet",
    mrp: "33.6",
    salePrice: "30",
    stockQty: "100",
  });

  // Ambulance states
  const [ambForm, setAmbForm] = useState({
    ownerName: "",
    phone: "",
    licenseNumber: "",
    vehicleNumber: "",
    vehicleType: "OXYGEN",
    city: "Kolkata",
    address: "",
    ambulancePicUrl: "",
    driverName: "",
    driverPhone: "",
    drivingLicensePicUrl: "",
    bankAccountHolder: "",
    bankName: "",
    bankAccountNumber: "",
    ifscCode: "",
    upiId: "",
    perKmPlatformConsentAccepted: false,
  });

  // Care providers states (Physio, Nurse, Pharmacist)
  const [careDegreeRows, setCareDegreeRows] = useState<{ degree: string; certificateUrl: string }[]>([
    { degree: "", certificateUrl: "" },
  ]);
  const [careForm, setCareForm] = useState({
    name: "",
    phone: "",
    email: "",
    qualifications: "",
    licenseNumber: "",
    feeAmount: "",
    photoUrl: "",
    address: "",
    city: "Kolkata",
  });

  const handleFileAsDataUrl = (file: File | undefined, onDone: (val: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onDone(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.registrationNumber.trim()) {
      toast.error("Medical Registration Number (Reg. No) is required.");
      return;
    }
    if (!docForm.avatarUrl.trim()) {
      toast.error("Doctor Photograph (Pic) is required.");
      return;
    }
    for (const slot of docDegrees) {
      if (slot.degree.trim() && !slot.certificateUrl.trim()) {
        toast.error(`Please upload certificate pic for ${slot.degree.trim()}.`);
        return;
      }
      if (!slot.degree.trim() && slot.certificateUrl.trim()) {
        toast.error("Please enter the degree name for every uploaded certificate.");
        return;
      }
    }
    const filledDegrees = docDegrees
      .filter((d) => d.degree.trim() && d.certificateUrl.trim())
      .map((d) => ({ degree: d.degree.trim(), certificateUrl: d.certificateUrl.trim() }));
    if (filledDegrees.length === 0) {
      toast.error("At least one degree and its certificate upload are required for approval.");
      return;
    }
    if (!docForm.platformFeeConsentAccepted || !docForm.clinicFeePolicyConsentAccepted) {
      toast.error("Please check both required consent boxes before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await healthcareService.registerDoctor({
        ...docForm,
        degreeCertificates: filledDegrees,
      });
      toast.success(res.message || "Doctor profile submitted for Admin approval!");
      setDocForm({
        name: "",
        phone: "",
        email: "",
        password: "",
        specialty: "general",
        registrationNumber: "",
        hospitalAffiliation: "",
        city: "Kolkata",
        district: "Kolkata",
        chamberAddress: "",
        avatarUrl: "",
        bankAccountHolder: "",
        bankAccountNumber: "",
        ifscCode: "",
        bankName: "",
        upiId: "",
        platformFeeConsentAccepted: false,
        clinicFeePolicyConsentAccepted: false,
      });
      setDocDegrees(Array.from({ length: 5 }, () => ({ degree: "", certificateUrl: "" })));
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  const handleDoctorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await healthcareService.loginDoctor(docLogin);
      setLoggedDoctor(res);
      setClinicConsultationFee(String(res.doctor?.consultationFee ?? 0));
      setClinicVideoFee(String(res.doctor?.videoFee ?? 0));
      toast.success(`Welcome Dr. ${res.doctor?.name}`);
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveClinicFees = async () => {
    const docId = loggedDoctor?.doctor?.id;
    if (!docId) return;
    setSubmitting(true);
    try {
      const updated = await healthcareService.updateDoctorProfile(docId, {
        consultationFee: Number(clinicConsultationFee) || 0,
        videoFee: Number(clinicVideoFee || clinicConsultationFee) || 0,
      });
      setLoggedDoctor((prev: any) => ({ ...prev, doctor: updated }));
      toast.success("Clinic fees updated from clinic dashboard!");
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  const handlePharmacySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await healthcareService.registerPartnerPharmacy(pharmForm);
      setRegisteredStore(res);
      toast.success("Partner pharmacy registered! Admin notified for verification.");
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleErpTestPush = async () => {
    if (!registeredStore?.id) return;
    setSubmitting(true);
    try {
      const res = await healthcareService.syncPharmacyErp(
        registeredStore.id,
        {
          softwareType: pharmForm.softwareType,
          items: [
            {
              itemCode: erpSampleItem.itemCode,
              itemName: erpSampleItem.itemName,
              mrp: Number(erpSampleItem.mrp),
              salePrice: Number(erpSampleItem.salePrice),
              stockQty: Number(erpSampleItem.stockQty),
            },
          ],
        },
        registeredStore.apiKey,
      );
      toast.success(res.message || "Stock synced from pharmacy software!");
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleAmbulanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ambForm.ambulancePicUrl.trim()) {
      toast.error("Ambulance picture upload is mandatory.");
      return;
    }
    if (!ambForm.driverName.trim() || !ambForm.driverPhone.trim()) {
      toast.error("Driver name and driver number are mandatory.");
      return;
    }
    if (!ambForm.drivingLicensePicUrl.trim()) {
      toast.error("Driving licence picture upload is mandatory.");
      return;
    }
    const hasBank =
      Boolean(ambForm.bankAccountHolder.trim()) &&
      ((Boolean(ambForm.bankAccountNumber.trim()) && Boolean(ambForm.ifscCode.trim())) ||
        Boolean(ambForm.upiId.trim()));
    if (!hasBank) {
      toast.error("Bank account owner details (Holder Name + Account/IFSC or UPI ID) are mandatory.");
      return;
    }
    if (!ambForm.perKmPlatformConsentAccepted) {
      toast.error('Please accept the consent: "As per km charge 2 rupees for platform services".');
      return;
    }

    setSubmitting(true);
    try {
      const res = await healthcareService.registerAmbulanceProvider(ambForm);
      toast.success(res.message || "Ambulance profile submitted! Pending Admin verification & approval.");
      setAmbForm({
        ownerName: "",
        phone: "",
        licenseNumber: "",
        vehicleNumber: "",
        vehicleType: "OXYGEN",
        city: "Kolkata",
        address: "",
        ambulancePicUrl: "",
        driverName: "",
        driverPhone: "",
        drivingLicensePicUrl: "",
        bankAccountHolder: "",
        bankName: "",
        bankAccountNumber: "",
        ifscCode: "",
        upiId: "",
        perKmPlatformConsentAccepted: false,
      });
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleCareSubmit = async (type: "physiotherapists" | "nurses" | "pharmacists", e: React.FormEvent) => {
    e.preventDefault();
    if (!careForm.photoUrl.trim()) {
      toast.error("Profile picture upload is mandatory.");
      return;
    }
    const filledCerts = careDegreeRows
      .filter((r) => r.degree.trim() && r.certificateUrl.trim())
      .map((r) => ({ degreeName: r.degree.trim(), certificateUrl: r.certificateUrl.trim() }));
    if (filledCerts.length === 0) {
      toast.error("At least one degree and certificate upload is mandatory.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await healthcareService.registerCareProvider(type, {
        ...careForm,
        feeAmount: Number(careForm.feeAmount),
        qualifications: filledCerts.map((c) => c.degreeName).join(", "),
        certificateUrl: filledCerts[0].certificateUrl,
        degreeCertificates: filledCerts,
      });
      toast.success(res.message || "Submitted! Pending Admin verification & approval.");
      setCareForm({
        name: "",
        phone: "",
        email: "",
        qualifications: "",
        licenseNumber: "",
        feeAmount: "",
        photoUrl: "",
        address: "",
        city: "Kolkata",
      });
      setCareDegreeRows([{ degree: "", certificateUrl: "" }]);
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <div>
              <h1 className="text-base font-bold text-foreground">West Bengal Partner &amp; Provider Forms</h1>
              <p className="text-[11px] text-muted">Google-Form style onboarding &amp; software API integration</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <PreferenceControls />
            <Button size="sm" onClick={() => router.push("/login")}>Admin / Merchant Login</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-card text-muted hover:text-foreground hover:bg-surface"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          {/* 1. DOCTOR LOGIN & REGISTRATION FORM */}
          {activeTab === "doctor" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h2 className="text-xl font-bold">Doctor Portal — Profile Submission &amp; Login</h2>
                  <p className="text-xs text-muted mt-1">
                    Doctors submit degrees, certificates, photo, fees, affiliated hospitals &amp; West Bengal practice locations for Admin approval.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={doctorMode === "register" ? "primary" : "outline"}
                    onClick={() => setDoctorMode("register")}
                  >
                    Registration Form
                  </Button>
                  <Button
                    size="sm"
                    variant={doctorMode === "login" ? "primary" : "outline"}
                    onClick={() => setDoctorMode("login")}
                  >
                    <KeyRound className="h-3.5 w-3.5 mr-1" /> Doctor Login
                  </Button>
                </div>
              </div>

              {doctorMode === "register" ? (
                <form onSubmit={handleDoctorSubmit} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Doctor Full Name *</label>
                    <Input required placeholder="Dr. Subhashis Mukherjee" value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Medical Registration No (Reg. No) *</label>
                    <Input required placeholder="WBMC-12345" value={docForm.registrationNumber} onChange={(e) => setDocForm({ ...docForm, registrationNumber: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Specialty *</label>
                    <select
                      className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                      value={docForm.specialty}
                      onChange={(e) => setDocForm({ ...docForm, specialty: e.target.value })}
                    >
                      <option value="general">General Medicine</option>
                      <option value="cardio">Cardiology</option>
                      <option value="pediatrics">Pediatrics</option>
                      <option value="ortho">Orthopedics</option>
                      <option value="gyne">Gynecology</option>
                      <option value="neuro">Neurology</option>
                      <option value="derma">Dermatology</option>
                      <option value="diabete">Diabetology</option>
                      <option value="gastro">Gastroenterology</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Phone Number *</label>
                    <Input required placeholder="+91 98300 12345" value={docForm.phone} onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-muted">Email &amp; Login Password (Optional)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="email" placeholder="doctor@clinic.in" value={docForm.email} onChange={(e) => setDocForm({ ...docForm, email: e.target.value })} />
                      <Input type="password" placeholder="Password" value={docForm.password} onChange={(e) => setDocForm({ ...docForm, password: e.target.value })} />
                    </div>
                  </div>

                  {/* Doctor Photograph (Must) */}
                  <div className="sm:col-span-2 rounded-2xl border border-border bg-surface/40 p-4 space-y-2">
                    <label className="block text-xs font-semibold text-muted">Doctor Photograph (Pic) *</label>
                    <div className="flex gap-2 items-center">
                      {docForm.avatarUrl && (
                        <img src={docForm.avatarUrl} alt="Doctor" className="h-10 w-10 rounded-full object-cover border border-border shrink-0" />
                      )}
                      <Input required placeholder="https://... or upload photo *" value={docForm.avatarUrl} onChange={(e) => setDocForm({ ...docForm, avatarUrl: e.target.value })} />
                      <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                        <Upload className="h-3.5 w-3.5" /> Photo
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setDocForm({ ...docForm, avatarUrl: val }))} />
                      </label>
                    </div>
                  </div>

                  {/* 5 Degrees + Certificate Upload Slots */}
                  <div className="sm:col-span-2 rounded-2xl border border-border bg-surface/40 p-4 space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Academic Degrees &amp; Certificate Uploads (5 Slots)</p>
                      <p className="text-xs text-muted">Example: MBBS, MD, DM, MCh, MS — at least 1 degree &amp; its certificate pic is required for approval.</p>
                    </div>
                    <div className="space-y-2.5">
                      {docDegrees.map((slot, idx) => {
                        const placeholders = ["MBBS", "MD", "DM", "MCh", "MS"];
                        return (
                          <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto] items-center">
                            <Input
                              placeholder={`Degree #${idx + 1} (e.g. ${placeholders[idx]})${idx === 0 ? " *" : ""}`}
                              value={slot.degree}
                              onChange={(e) =>
                                setDocDegrees((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, degree: e.target.value } : item)),
                                )
                              }
                            />
                            <Input
                              placeholder="Certificate file or URL"
                              value={slot.certificateUrl}
                              onChange={(e) =>
                                setDocDegrees((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, certificateUrl: e.target.value } : item)),
                                )
                              }
                            />
                            <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1 h-10">
                              <Upload className="h-3.5 w-3.5" /> {slot.certificateUrl ? "Uploaded" : "Upload Pic"}
                              <input
                                type="file"
                                className="hidden"
                                accept="image/*,.pdf"
                                onChange={(e) =>
                                  handleFileAsDataUrl(e.target.files?.[0], (val) =>
                                    setDocDegrees((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, certificateUrl: val } : item)),
                                    ),
                                  )
                                }
                              />
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Affiliated Hospital & Practice Location */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Affiliated / Attached Hospital (Optional)</label>
                    <Input placeholder="AMRI Dhakuria, Apollo Gleneagles" value={docForm.hospitalAffiliation} onChange={(e) => setDocForm({ ...docForm, hospitalAffiliation: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">City / District (Optional)</label>
                    <Input placeholder="Kolkata / Siliguri / Durgapur / Howrah" value={docForm.city} onChange={(e) => setDocForm({ ...docForm, city: e.target.value, district: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-muted">Practice Location / Chamber Address (Optional)</label>
                    <Input placeholder="Chamber address, landmarks & pin code" value={docForm.chamberAddress} onChange={(e) => setDocForm({ ...docForm, chamberAddress: e.target.value })} />
                  </div>

                  {/* Bank Account / UPI */}
                  <div className="sm:col-span-2 rounded-2xl border border-border bg-surface/40 p-4 space-y-3">
                    <p className="text-sm font-semibold text-foreground">Bank Account / UPI Details</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input placeholder="Account Holder Name" value={docForm.bankAccountHolder} onChange={(e) => setDocForm({ ...docForm, bankAccountHolder: e.target.value })} />
                      <Input placeholder="Bank Account Number" value={docForm.bankAccountNumber} onChange={(e) => setDocForm({ ...docForm, bankAccountNumber: e.target.value })} />
                      <Input placeholder="IFSC Code" value={docForm.ifscCode} onChange={(e) => setDocForm({ ...docForm, ifscCode: e.target.value })} />
                      <Input placeholder="Bank Name" value={docForm.bankName} onChange={(e) => setDocForm({ ...docForm, bankName: e.target.value })} />
                      <div className="sm:col-span-2">
                        <Input placeholder="Or UPI ID (e.g. doctor@upi)" value={docForm.upiId} onChange={(e) => setDocForm({ ...docForm, upiId: e.target.value })} />
                      </div>
                    </div>
                  </div>

                  {/* Consent Checkboxes */}
                  <div className="sm:col-span-2 rounded-2xl border border-border bg-surface/40 p-4 space-y-3 text-xs">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={docForm.platformFeeConsentAccepted}
                        onChange={(e) => setDocForm({ ...docForm, platformFeeConsentAccepted: e.target.checked })}
                      />
                      <span>
                        For patients who book appointments for our services through the platform, a fee of 20 Rupees will be deducted per patient.
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={docForm.clinicFeePolicyConsentAccepted}
                        onChange={(e) => setDocForm({ ...docForm, clinicFeePolicyConsentAccepted: e.target.checked })}
                      />
                      <span>Fees will be set from the clinic dashboard.</span>
                    </label>
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <Button type="submit" loading={submitting} className="w-full sm:w-auto">
                      Submit Doctor Profile for Admin Approval
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <form onSubmit={handleDoctorLogin} className="grid gap-4 sm:grid-cols-3 items-end">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-muted">Phone Number</label>
                      <Input placeholder="+91 98300 12345" value={docLogin.phone} onChange={(e) => setDocLogin({ ...docLogin, phone: e.target.value })} />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-muted">Or Email</label>
                      <Input type="email" placeholder="doctor@clinic.in" value={docLogin.email} onChange={(e) => setDocLogin({ ...docLogin, email: e.target.value })} />
                    </div>
                    <Button type="submit" loading={submitting}>Login to Doctor Form</Button>
                  </form>

                  {loggedDoctor && (
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-base font-bold">{loggedDoctor.doctor?.name}</p>
                          <p className="text-xs text-muted">
                            {loggedDoctor.doctor?.qualification} • Reg: {loggedDoctor.doctor?.registrationNumber || "—"} • {loggedDoctor.doctor?.city}
                          </p>
                        </div>
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                          Status: {loggedDoctor.doctor?.approvalStatus}
                        </span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3 items-end pt-2 border-t border-border/60">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-muted">Clinic Fee (₹)</label>
                          <Input type="number" value={clinicConsultationFee} onChange={(e) => setClinicConsultationFee(e.target.value)} />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-muted">Video Fee (₹)</label>
                          <Input type="number" value={clinicVideoFee} onChange={(e) => setClinicVideoFee(e.target.value)} />
                        </div>
                        <Button type="button" onClick={handleSaveClinicFees} loading={submitting}>
                          Save Clinic Fees
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 1B. CLINIC / HOSPITAL / NURSING HOME PROFILE */}
          {activeTab === "clinic" && <ClinicPortalSection />}

          {/* 2. PARTNER PHARMACY + SOFTWARE API */}
          {activeTab === "pharmacy" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Partner Pharmacy Registration &amp; Software API Sync</h2>
                <p className="text-xs text-muted mt-1">
                  West Bengal pharmacies register with Store Name &amp; Drug License, then connect Marg or any pharmacy management software via API.
                </p>
              </div>
              <form onSubmit={handlePharmacySubmit} className="grid gap-4 sm:grid-cols-2">
                <Input required placeholder="Pharmacy Store Name *" value={pharmForm.name} onChange={(e) => setPharmForm({ ...pharmForm, name: e.target.value })} />
                <Input required placeholder="Drug License Number (e.g. WB-KOL-2026-DL-102) *" value={pharmForm.licenseNumber} onChange={(e) => setPharmForm({ ...pharmForm, licenseNumber: e.target.value })} />
                <Input required placeholder="Owner Name *" value={pharmForm.ownerName} onChange={(e) => setPharmForm({ ...pharmForm, ownerName: e.target.value })} />
                <Input required placeholder="Phone *" value={pharmForm.phone} onChange={(e) => setPharmForm({ ...pharmForm, phone: e.target.value })} />
                <Input required type="email" placeholder="Email *" value={pharmForm.email} onChange={(e) => setPharmForm({ ...pharmForm, email: e.target.value })} />
                <select
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                  value={pharmForm.softwareType}
                  onChange={(e) => setPharmForm({ ...pharmForm, softwareType: e.target.value })}
                >
                  <option value="MARG">Marg ERP</option>
                  <option value="PHARMARACK">PharmaRack / RetailGraph</option>
                  <option value="LOGIC_ERP">Logic ERP</option>
                  <option value="CUSTOM_REST_API">Other Pharmacy Software (REST API)</option>
                </select>
                <Input required placeholder="Store Address *" value={pharmForm.address} onChange={(e) => setPharmForm({ ...pharmForm, address: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <Input required placeholder="City (West Bengal)" value={pharmForm.city} onChange={(e) => setPharmForm({ ...pharmForm, city: e.target.value })} />
                  <Input required placeholder="Pin Code" value={pharmForm.pinCode} onChange={(e) => setPharmForm({ ...pharmForm, pinCode: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" loading={submitting}>Register Pharmacy &amp; Generate Software API Key</Button>
                </div>
              </form>

              {registeredStore && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4" /> Store Registered! Connect Your Pharmacy Software API:
                  </div>
                  <div className="text-xs space-y-1 font-mono bg-card p-3 rounded-xl border border-border">
                    <p>POST {registeredStore.erpSyncEndpoint}</p>
                    <p>x-api-key: {registeredStore.apiKey}</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4 items-end">
                    <Input placeholder="Medicine Name" value={erpSampleItem.itemName} onChange={(e) => setErpSampleItem({ ...erpSampleItem, itemName: e.target.value })} />
                    <Input type="number" placeholder="MRP" value={erpSampleItem.mrp} onChange={(e) => setErpSampleItem({ ...erpSampleItem, mrp: e.target.value })} />
                    <Input type="number" placeholder="Stock Qty" value={erpSampleItem.stockQty} onChange={(e) => setErpSampleItem({ ...erpSampleItem, stockQty: e.target.value })} />
                    <Button type="button" onClick={handleErpTestPush} loading={submitting}>Push Live Stock Now</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. AMBULANCE OWNER */}
          {activeTab === "ambulance" && (
            <form onSubmit={handleAmbulanceSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold">Ambulance Profile Registration (Admin Approval Required)</h2>
                <p className="text-xs text-muted mt-1">All fields marked mandatory are verified by Admin before your ambulance profile goes live.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required placeholder="Owner Name *" value={ambForm.ownerName} onChange={(e) => setAmbForm({ ...ambForm, ownerName: e.target.value })} />
                <Input required placeholder="Owner Phone Number *" value={ambForm.phone} onChange={(e) => setAmbForm({ ...ambForm, phone: e.target.value })} />
                <Input required placeholder="Ambulance License Number *" value={ambForm.licenseNumber} onChange={(e) => setAmbForm({ ...ambForm, licenseNumber: e.target.value })} />
                <Input placeholder="Vehicle Registration Number (e.g. WB-02-AL-4411)" value={ambForm.vehicleNumber} onChange={(e) => setAmbForm({ ...ambForm, vehicleNumber: e.target.value })} />
                <select
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                  value={ambForm.vehicleType}
                  onChange={(e) => setAmbForm({ ...ambForm, vehicleType: e.target.value })}
                >
                  <option value="OXYGEN">Oxygen Ambulance</option>
                  <option value="ICU">ICU Ventilator Ambulance</option>
                  <option value="ALS">ALS Ambulance</option>
                  <option value="BLS">BLS Ambulance</option>
                </select>
                <Input placeholder="Base City / Area (West Bengal)" value={ambForm.city} onChange={(e) => setAmbForm({ ...ambForm, city: e.target.value })} />

                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">1. Ambulance Pic Upload (Mandatory) *</label>
                  <div className="flex gap-2 items-center">
                    <Input placeholder="Upload ambulance pic *" value={ambForm.ambulancePicUrl} onChange={(e) => setAmbForm({ ...ambForm, ambulancePicUrl: e.target.value })} />
                    <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                      <Upload className="h-3.5 w-3.5" /> Ambulance Pic
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setAmbForm({ ...ambForm, ambulancePicUrl: val }))} />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">3. Driving Licence Pic Upload (Mandatory) *</label>
                  <div className="flex gap-2 items-center">
                    <Input placeholder="Upload driving licence pic *" value={ambForm.drivingLicensePicUrl} onChange={(e) => setAmbForm({ ...ambForm, drivingLicensePicUrl: e.target.value })} />
                    <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                      <Upload className="h-3.5 w-3.5" /> Licence Pic
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setAmbForm({ ...ambForm, drivingLicensePicUrl: val }))} />
                    </label>
                  </div>
                </div>

                <Input required placeholder="2. Driver Name (Mandatory) *" value={ambForm.driverName} onChange={(e) => setAmbForm({ ...ambForm, driverName: e.target.value })} />
                <Input required placeholder="Driver Phone Number (Mandatory) *" value={ambForm.driverPhone} onChange={(e) => setAmbForm({ ...ambForm, driverPhone: e.target.value })} />
              </div>

              <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
                <h3 className="text-sm font-bold">4. Bank Account Owner Details (Mandatory) *</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input required placeholder="Bank Account Holder Name *" value={ambForm.bankAccountHolder} onChange={(e) => setAmbForm({ ...ambForm, bankAccountHolder: e.target.value })} />
                  <Input placeholder="Bank Name" value={ambForm.bankName} onChange={(e) => setAmbForm({ ...ambForm, bankName: e.target.value })} />
                  <Input placeholder="Account Number" value={ambForm.bankAccountNumber} onChange={(e) => setAmbForm({ ...ambForm, bankAccountNumber: e.target.value })} />
                  <Input placeholder="IFSC Code" value={ambForm.ifscCode} onChange={(e) => setAmbForm({ ...ambForm, ifscCode: e.target.value })} />
                  <Input placeholder="OR UPI ID (e.g. name@upi)" value={ambForm.upiId} onChange={(e) => setAmbForm({ ...ambForm, upiId: e.target.value })} />
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-border bg-surface/50 p-3.5 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={ambForm.perKmPlatformConsentAccepted}
                  onChange={(e) => setAmbForm({ ...ambForm, perKmPlatformConsentAccepted: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>5. ✅ As per km charge 2 rupees for platform services *</span>
              </label>

              <Button type="submit" loading={submitting}>Submit Ambulance Profile for Admin Approval</Button>
            </form>
          )}

          {/* 4. PATHOLOGY LAB PROFILE DASHBOARD */}
          {activeTab === "lab" && <LabDiagnosticPortalSection mode="blood" />}

          {/* 5. DIAGNOSTIC CENTER PROFILE DASHBOARD */}
          {activeTab === "diagnostic" && <LabDiagnosticPortalSection mode="diagnostic" />}

          {/* 6, 7, 8. PHYSIOTHERAPIST, NURSE, PHARMACIST FORMS */}
          {(activeTab === "physiotherapist" || activeTab === "nurse" || activeTab === "pharmacist") && (
            <form
              onSubmit={(e) =>
                handleCareSubmit(
                  activeTab === "physiotherapist"
                    ? "physiotherapists"
                    : activeTab === "nurse"
                      ? "nurses"
                      : "pharmacists",
                  e,
                )
              }
              className="space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold capitalize">
                  {activeTab === "nurse" ? "Home Caretaker / Nurse" : activeTab} Registration (Admin Verification Required)
                </h2>
                <p className="text-xs text-muted mt-1">
                  Profile photo upload and degree certificate upload are mandatory. Admin reviews and approves your submission before it goes live.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-muted">1. Photograph Upload (Mandatory) *</label>
                  <div className="flex gap-2 items-center">
                    <Input placeholder="Upload profile photo *" value={careForm.photoUrl} onChange={(e) => setCareForm({ ...careForm, photoUrl: e.target.value })} />
                    <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                      <Upload className="h-3.5 w-3.5" /> Upload Pic *
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setCareForm({ ...careForm, photoUrl: val }))} />
                    </label>
                  </div>
                </div>
                <Input required placeholder="Full Name *" value={careForm.name} onChange={(e) => setCareForm({ ...careForm, name: e.target.value })} />
                <Input required placeholder="Phone Number *" value={careForm.phone} onChange={(e) => setCareForm({ ...careForm, phone: e.target.value })} />
                <Input
                  required
                  type="number"
                  placeholder={
                    activeTab === "pharmacist"
                      ? "Annual Fee in INR (e.g. 60000 or 70000) *"
                      : activeTab === "nurse"
                        ? "Service Fee per day (INR) *"
                        : "Consultation Fee per visit (INR) *"
                  }
                  value={careForm.feeAmount}
                  onChange={(e) => setCareForm({ ...careForm, feeAmount: e.target.value })}
                />
                <Input required placeholder="Full Address (West Bengal) *" value={careForm.address} onChange={(e) => setCareForm({ ...careForm, address: e.target.value })} />
                <Input placeholder="City / District" value={careForm.city} onChange={(e) => setCareForm({ ...careForm, city: e.target.value })} />

                <div className="sm:col-span-2 rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">2. Degrees &amp; Certificate Uploads (Mandatory) *</h3>
                    {careDegreeRows.length < 5 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setCareDegreeRows([...careDegreeRows, { degree: "", certificateUrl: "" }])}
                      >
                        + Add Degree
                      </Button>
                    )}
                  </div>
                  {careDegreeRows.map((row, idx) => (
                    <div key={idx} className="grid gap-2 sm:grid-cols-2 items-center">
                      <Input
                        placeholder={
                          activeTab === "nurse"
                            ? "Degree (e.g. GNM / B.Sc Nursing) *"
                            : activeTab === "pharmacist"
                              ? "Degree (e.g. D.Pharm / B.Pharm) *"
                              : "Degree (e.g. BPT / MPT) *"
                        }
                        value={row.degree}
                        onChange={(e) => {
                          const next = [...careDegreeRows];
                          next[idx] = { ...next[idx], degree: e.target.value };
                          setCareDegreeRows(next);
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="Upload certificate pic *"
                          value={row.certificateUrl}
                          onChange={(e) => {
                            const next = [...careDegreeRows];
                            next[idx] = { ...next[idx], certificateUrl: e.target.value };
                            setCareDegreeRows(next);
                          }}
                        />
                        <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                          <Upload className="h-3.5 w-3.5" /> Cert *
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={(e) =>
                              handleFileAsDataUrl(e.target.files?.[0], (val) => {
                                const next = [...careDegreeRows];
                                next[idx] = { ...next[idx], certificateUrl: val };
                                setCareDegreeRows(next);
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Button type="submit" loading={submitting}>Submit Profile for Admin Verification</Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
