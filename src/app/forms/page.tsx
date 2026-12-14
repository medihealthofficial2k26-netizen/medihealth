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
import { healthcareService } from "@/services/healthcare.service";

type FormTab =
  | "doctor"
  | "pharmacy"
  | "ambulance"
  | "lab"
  | "diagnostic"
  | "physiotherapist"
  | "nurse"
  | "pharmacist";

const TABS: { key: FormTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "doctor", label: "Doctor Form & Login", icon: Stethoscope },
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
    qualification: "",
    consultationFee: "600",
    hospitalAffiliation: "",
    city: "Kolkata",
    district: "Kolkata",
    chamberAddress: "",
    certificateUrl: "",
    avatarUrl: "",
  });
  const [docLogin, setDocLogin] = useState({ phone: "", email: "", password: "" });
  const [loggedDoctor, setLoggedDoctor] = useState<any>(null);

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
  });

  // Lab states
  const [labForm, setLabForm] = useState({
    name: "",
    licenseNumber: "",
    phone: "",
    email: "",
    address: "",
    city: "Kolkata",
    softwareName: "LabSmart API",
    testName: "Complete Blood Count (CBC)",
    originalRate: "500",
    discountPercent: "35",
  });

  // Diagnostic center states
  const [diagForm, setDiagForm] = useState({
    name: "",
    facilityType: "DIAGNOSTIC_CENTER",
    licenseNumber: "",
    phone: "",
    address: "",
    city: "Kolkata",
    softwareType: "HIS Connect",
    testName: "MRI Brain Scan",
    category: "RADIOLOGY",
    originalRate: "6000",
  });

  // Care providers states (Physio, Nurse, Pharmacist)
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
    setSubmitting(true);
    try {
      const res = await healthcareService.registerDoctor({
        ...docForm,
        consultationFee: Number(docForm.consultationFee),
      });
      toast.success(res.message || "Doctor profile submitted for Admin approval!");
      setDocForm({
        name: "",
        phone: "",
        email: "",
        password: "",
        specialty: "general",
        qualification: "",
        consultationFee: "600",
        hospitalAffiliation: "",
        city: "Kolkata",
        district: "Kolkata",
        chamberAddress: "",
        certificateUrl: "",
        avatarUrl: "",
      });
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
      toast.success(`Welcome Dr. ${res.doctor?.name}`);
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
    setSubmitting(true);
    try {
      await healthcareService.registerAmbulanceProvider(ambForm);
      toast.success("Ambulance profile created! You will receive nearest emergency alerts.");
      setAmbForm({ ownerName: "", phone: "", licenseNumber: "", vehicleNumber: "", vehicleType: "OXYGEN", city: "Kolkata", address: "" });
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleLabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await healthcareService.registerLab({
        name: labForm.name,
        licenseNumber: labForm.licenseNumber,
        phone: labForm.phone,
        email: labForm.email,
        address: labForm.address,
        city: labForm.city,
        softwareName: labForm.softwareName,
        rates: [
          {
            testName: labForm.testName,
            originalRate: Number(labForm.originalRate),
            discountPercent: Number(labForm.discountPercent),
          },
        ],
      });
      toast.success("Pathology lab registered with 30%-40% patient discount rates!");
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleDiagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await healthcareService.registerDiagnosticCenter({
        name: diagForm.name,
        facilityType: diagForm.facilityType,
        licenseNumber: diagForm.licenseNumber,
        phone: diagForm.phone,
        address: diagForm.address,
        city: diagForm.city,
        softwareType: diagForm.softwareType,
        tests: [
          {
            testName: diagForm.testName,
            category: diagForm.category,
            originalRate: Number(diagForm.originalRate),
          },
        ],
      });
      toast.success("Diagnostic facility registered! Tests will display with a flat 20% discount.");
    } catch {
      // handled
    } finally {
      setSubmitting(false);
    }
  };

  const handleCareSubmit = async (type: "physiotherapists" | "nurses" | "pharmacists", e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await healthcareService.registerCareProvider(type, {
        ...careForm,
        feeAmount: Number(careForm.feeAmount),
      });
      toast.success(res.message || "Profile created automatically!");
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
                    <label className="mb-1 block text-xs font-semibold text-muted">Academic Degrees *</label>
                    <Input required placeholder="MBBS, MD (Cardiology)" value={docForm.qualification} onChange={(e) => setDocForm({ ...docForm, qualification: e.target.value })} />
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
                    <label className="mb-1 block text-xs font-semibold text-muted">Consultation Fee (INR) *</label>
                    <Input required type="number" placeholder="700" value={docForm.consultationFee} onChange={(e) => setDocForm({ ...docForm, consultationFee: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Phone Number *</label>
                    <Input required placeholder="+91 98300 12345" value={docForm.phone} onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Email &amp; Login Password</label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="email" placeholder="doctor@clinic.in" value={docForm.email} onChange={(e) => setDocForm({ ...docForm, email: e.target.value })} />
                      <Input type="password" placeholder="Password" value={docForm.password} onChange={(e) => setDocForm({ ...docForm, password: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Affiliated Hospitals / Clinics *</label>
                    <Input required placeholder="AMRI Dhakuria, Apollo Gleneagles" value={docForm.hospitalAffiliation} onChange={(e) => setDocForm({ ...docForm, hospitalAffiliation: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">West Bengal City / District *</label>
                    <Input required placeholder="Kolkata / Siliguri / Durgapur / Howrah" value={docForm.city} onChange={(e) => setDocForm({ ...docForm, city: e.target.value, district: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-muted">Practice Chamber Address across West Bengal *</label>
                    <Input required placeholder="Chamber address, landmarks & pin code" value={docForm.chamberAddress} onChange={(e) => setDocForm({ ...docForm, chamberAddress: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Upload Academic Certificate (Image/PDF or URL)</label>
                    <div className="flex gap-2 items-center">
                      <Input placeholder="https://... or upload file" value={docForm.certificateUrl} onChange={(e) => setDocForm({ ...docForm, certificateUrl: e.target.value })} />
                      <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                        <Upload className="h-3.5 w-3.5" /> File
                        <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setDocForm({ ...docForm, certificateUrl: val }))} />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Upload Doctor Photograph</label>
                    <div className="flex gap-2 items-center">
                      <Input placeholder="https://... or upload photo" value={docForm.avatarUrl} onChange={(e) => setDocForm({ ...docForm, avatarUrl: e.target.value })} />
                      <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                        <Upload className="h-3.5 w-3.5" /> Photo
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setDocForm({ ...docForm, avatarUrl: val }))} />
                      </label>
                    </div>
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
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-base font-bold">{loggedDoctor.doctor?.name}</p>
                          <p className="text-xs text-muted">{loggedDoctor.doctor?.qualification} • {loggedDoctor.doctor?.city}</p>
                        </div>
                        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                          Status: {loggedDoctor.doctor?.approvalStatus}
                        </span>
                      </div>
                      <p className="text-xs text-muted">
                        Consultation Fee: ₹{loggedDoctor.doctor?.consultationFee} • Appointments: {loggedDoctor.appointments?.length || 0}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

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
            <form onSubmit={handleAmbulanceSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Ambulance Owner Registration</h2>
                <p className="text-xs text-muted mt-1">Provide your name, phone number, and ambulance license to receive nearest emergency notifications.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required placeholder="Owner Name *" value={ambForm.ownerName} onChange={(e) => setAmbForm({ ...ambForm, ownerName: e.target.value })} />
                <Input required placeholder="Phone Number *" value={ambForm.phone} onChange={(e) => setAmbForm({ ...ambForm, phone: e.target.value })} />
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
              </div>
              <Button type="submit" loading={submitting}>Create Ambulance Owner Profile</Button>
            </form>
          )}

          {/* 4. PATHOLOGY LAB */}
          {activeTab === "lab" && (
            <form onSubmit={handleLabSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Pathological Laboratory Registration &amp; Rate Sync</h2>
                <p className="text-xs text-muted mt-1">Lab rates pulled from your software are displayed to patients with a 30% to 40% discount.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required placeholder="Laboratory Name *" value={labForm.name} onChange={(e) => setLabForm({ ...labForm, name: e.target.value })} />
                <Input required placeholder="NABL / Clinical License Number *" value={labForm.licenseNumber} onChange={(e) => setLabForm({ ...labForm, licenseNumber: e.target.value })} />
                <Input required placeholder="Phone *" value={labForm.phone} onChange={(e) => setLabForm({ ...labForm, phone: e.target.value })} />
                <Input placeholder="Lab Software Name (e.g. LabSmart / Crelio)" value={labForm.softwareName} onChange={(e) => setLabForm({ ...labForm, softwareName: e.target.value })} />
                <Input required placeholder="Address *" value={labForm.address} onChange={(e) => setLabForm({ ...labForm, address: e.target.value })} />
                <Input placeholder="City (West Bengal)" value={labForm.city} onChange={(e) => setLabForm({ ...labForm, city: e.target.value })} />
                <Input placeholder="Sample Test Name (e.g. CBC)" value={labForm.testName} onChange={(e) => setLabForm({ ...labForm, testName: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <Input type="number" placeholder="Software Rate (₹)" value={labForm.originalRate} onChange={(e) => setLabForm({ ...labForm, originalRate: e.target.value })} />
                  <Input type="number" min={30} max={40} placeholder="Discount % (30-40)" value={labForm.discountPercent} onChange={(e) => setLabForm({ ...labForm, discountPercent: e.target.value })} />
                </div>
              </div>
              <Button type="submit" loading={submitting}>Register Lab &amp; Sync Discounted Rates</Button>
            </form>
          )}

          {/* 5. DIAGNOSTIC CENTER / HOSPITAL / NURSING HOME */}
          {activeTab === "diagnostic" && (
            <form onSubmit={handleDiagSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Diagnostic Tests — Center, Hospital &amp; Nursing Home Onboarding</h2>
                <p className="text-xs text-muted mt-1">Connect your diagnostic test rates via software to display directly to patients with a flat 20% discount.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required placeholder="Facility Name *" value={diagForm.name} onChange={(e) => setDiagForm({ ...diagForm, name: e.target.value })} />
                <select
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                  value={diagForm.facilityType}
                  onChange={(e) => setDiagForm({ ...diagForm, facilityType: e.target.value })}
                >
                  <option value="DIAGNOSTIC_CENTER">Diagnostic Center</option>
                  <option value="HOSPITAL">Hospital</option>
                  <option value="NURSING_HOME">Nursing Home</option>
                </select>
                <Input required placeholder="License Number *" value={diagForm.licenseNumber} onChange={(e) => setDiagForm({ ...diagForm, licenseNumber: e.target.value })} />
                <Input required placeholder="Phone *" value={diagForm.phone} onChange={(e) => setDiagForm({ ...diagForm, phone: e.target.value })} />
                <Input required placeholder="Address *" value={diagForm.address} onChange={(e) => setDiagForm({ ...diagForm, address: e.target.value })} />
                <Input placeholder="Software System (e.g. HIS Connect)" value={diagForm.softwareType} onChange={(e) => setDiagForm({ ...diagForm, softwareType: e.target.value })} />
                <Input placeholder="Initial Test Name (e.g. MRI Brain)" value={diagForm.testName} onChange={(e) => setDiagForm({ ...diagForm, testName: e.target.value })} />
                <Input type="number" placeholder="Original Test Rate (20% off applied)" value={diagForm.originalRate} onChange={(e) => setDiagForm({ ...diagForm, originalRate: e.target.value })} />
              </div>
              <Button type="submit" loading={submitting}>Connect Diagnostic Facility (20% Off)</Button>
            </form>
          )}

          {/* 6, 7, 8. PHYSIOTHERAPIST, NURSE, PHARMACIST GOOGLE FORMS */}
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
                  {activeTab === "nurse" ? "Home Caretaker / Nurse" : activeTab} Registration (Google Form)
                </h2>
                <p className="text-xs text-muted mt-1">
                  {activeTab === "pharmacist"
                    ? "Profile is automatically created. Enter annual fee (e.g. ₹60,000 or ₹70,000 per year). Customer bookings pay ₹2,000-₹3,000 advance."
                    : activeTab === "nurse"
                      ? "Specify qualifications (GNM / B.Sc. Nursing), service fees, photograph, and address. Profile is automatically created."
                      : "Submit qualifications, consultation fees, and address to automatically create your physiotherapist profile."}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input required placeholder="Full Name *" value={careForm.name} onChange={(e) => setCareForm({ ...careForm, name: e.target.value })} />
                <Input required placeholder="Phone Number *" value={careForm.phone} onChange={(e) => setCareForm({ ...careForm, phone: e.target.value })} />
                <Input
                  required
                  placeholder={
                    activeTab === "nurse"
                      ? "Qualifications (e.g. GNM or B.Sc. Nursing) *"
                      : activeTab === "pharmacist"
                        ? "Qualifications & Reg # (e.g. B.Pharm, WBPC) *"
                        : "Qualifications (e.g. BPT, MPT) *"
                  }
                  value={careForm.qualifications}
                  onChange={(e) => setCareForm({ ...careForm, qualifications: e.target.value })}
                />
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
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-muted">Photograph (URL or File Upload)</label>
                  <div className="flex gap-2 items-center">
                    <Input placeholder="Photo URL or upload" value={careForm.photoUrl} onChange={(e) => setCareForm({ ...careForm, photoUrl: e.target.value })} />
                    <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1">
                      <Upload className="h-3.5 w-3.5" /> Photo
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileAsDataUrl(e.target.files?.[0], (val) => setCareForm({ ...careForm, photoUrl: val }))} />
                    </label>
                  </div>
                </div>
              </div>
              <Button type="submit" loading={submitting}>Submit Google Form &amp; Create Profile Automatically</Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
