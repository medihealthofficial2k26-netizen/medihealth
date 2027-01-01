"use client";

import { useEffect, useState } from "react";
import { Building2, KeyRound, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button, Input } from "@/components/common";
import { healthcareService } from "@/services/healthcare.service";

export function ClinicPortalSection() {
  const [mode, setMode] = useState<"register" | "login">("register");
  const [submitting, setSubmitting] = useState(false);
  const [clinicBundle, setClinicBundle] = useState<any>(null);

  const [form, setForm] = useState({
    name: "",
    facilityType: "CLINIC",
    photoUrl: "",
    locationAddress: "",
    city: "Kolkata",
    licenseNumber: "",
    phone: "",
    password: "",
  });

  const [loginForm, setLoginForm] = useState({ identifier: "", password: "" });

  const [doctors, setDoctors] = useState<any[]>([]);
  const [tagForm, setTagForm] = useState({
    doctorId: "",
    consultationFee: "",
    sittingDays: "Mon, Wed, Fri",
    sittingDate: "",
    sittingTime: "10:00 AM - 01:00 PM",
  });

  const [serialMap, setSerialMap] = useState<Record<string, { serial: string; hours: string }>>({});

  useEffect(() => {
    if (clinicBundle?.clinic?.id) {
      healthcareService
        .getDoctors({ limit: 50 })
        .then((res) => setDoctors(Array.isArray(res?.data) ? res.data : []))
        .catch(() => {});
    }
  }, [clinicBundle?.clinic?.id]);

  const handlePhotoUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.photoUrl.trim()) {
      toast.error("Clinic / Hospital picture (Pic) is required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await healthcareService.registerClinic(form);
      setClinicBundle(res);
      toast.success(res.message || "Clinic / Hospital profile created!");
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const idVal = loginForm.identifier.trim();
    if (!idVal) {
      toast.error("Enter License Number or Phone Number.");
      return;
    }
    setSubmitting(true);
    try {
      const isPhone = /^[+\d\s-]{8,}$/.test(idVal);
      const res = await healthcareService.loginClinic({
        licenseNumber: isPhone ? undefined : idVal,
        phone: isPhone ? idVal : undefined,
        password: loginForm.password.trim() || undefined,
      });
      setClinicBundle(res);
      toast.success(`Logged in to ${res.clinic?.name}`);
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  const handleTagDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const clinicId = clinicBundle?.clinic?.id;
    if (!clinicId || !tagForm.doctorId) {
      toast.error("Please select a doctor to tag.");
      return;
    }
    setSubmitting(true);
    try {
      const updated = await healthcareService.tagDoctorToClinic(clinicId, {
        doctorId: tagForm.doctorId,
        consultationFee: Number(tagForm.consultationFee) || 0,
        sittingDays: tagForm.sittingDays,
        sittingDate: tagForm.sittingDate || undefined,
        sittingTime: tagForm.sittingTime,
      });
      setClinicBundle(updated);
      setTagForm((prev) => ({ ...prev, doctorId: "", consultationFee: "", sittingDate: "" }));
      toast.success("Doctor tagged with clinic fee & sitting schedule!");
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  const handleUntag = async (tagId: string) => {
    const clinicId = clinicBundle?.clinic?.id;
    if (!clinicId) return;
    try {
      const updated = await healthcareService.untagDoctorFromClinic(clinicId, tagId);
      setClinicBundle(updated);
      toast.success("Doctor removed from clinic.");
    } catch {
      // handled globally
    }
  };

  const handleSendSerial = async (appt: any) => {
    const clinicId = clinicBundle?.clinic?.id;
    if (!clinicId) return;
    const entry = serialMap[appt.id] || { serial: "", hours: "" };
    if (!entry.serial.trim()) {
      toast.error("Enter a serial number (e.g. SL-01).");
      return;
    }
    setSubmitting(true);
    try {
      const updated = await healthcareService.sendClinicAppointmentSerial(clinicId, appt.id, {
        serialNumber: entry.serial.trim(),
        confirmedHours: entry.hours.trim() || appt.appointmentTime,
      });
      setClinicBundle(updated);
      toast.success(`Serial #${entry.serial.trim()} sent!`);
    } catch {
      // handled globally
    } finally {
      setSubmitting(false);
    }
  };

  if (clinicBundle?.clinic) {
    const clinic = clinicBundle.clinic;
    const tags: any[] = clinicBundle.tags || [];
    const appointments: any[] = clinicBundle.appointments || [];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <div className="flex items-center gap-3">
            {clinic.photoUrl && (
              <img src={clinic.photoUrl} alt={clinic.name} className="h-14 w-14 rounded-xl object-cover border border-border" />
            )}
            <div>
              <h2 className="text-lg font-bold">{clinic.name}</h2>
              <p className="text-xs text-muted">
                {clinic.facilityType?.replace("_", " ")} • License: {clinic.licenseNumber} • {clinic.locationAddress}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setClinicBundle(null)}>
            Logout Clinic
          </Button>
        </div>

        <form onSubmit={handleTagDoctor} className="rounded-2xl border border-border bg-surface/40 p-5 space-y-4">
          <h3 className="text-sm font-bold">Tag Doctor &amp; Set Visit Fee / Time / Date</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Select Approved Doctor *</label>
              <select
                required
                className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
                value={tagForm.doctorId}
                onChange={(e) => setTagForm({ ...tagForm, doctorId: e.target.value })}
              >
                <option value="">-- Choose Doctor --</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.qualification})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Doctor Visit Fee (₹) *</label>
              <Input
                required
                type="number"
                placeholder="e.g. 600"
                value={tagForm.consultationFee}
                onChange={(e) => setTagForm({ ...tagForm, consultationFee: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Sitting Days *</label>
              <Input
                required
                placeholder="e.g. Mon, Wed, Fri"
                value={tagForm.sittingDays}
                onChange={(e) => setTagForm({ ...tagForm, sittingDays: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Sitting Time *</label>
              <Input
                required
                placeholder="e.g. 10:00 AM - 01:00 PM"
                value={tagForm.sittingTime}
                onChange={(e) => setTagForm({ ...tagForm, sittingTime: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-muted">Specific Date (Optional)</label>
              <Input
                type="date"
                value={tagForm.sittingDate}
                onChange={(e) => setTagForm({ ...tagForm, sittingDate: e.target.value })}
              />
            </div>
          </div>
          <Button type="submit" loading={submitting}>
            <Plus className="h-4 w-4 mr-1" /> Tag Doctor &amp; Save Schedule
          </Button>
        </form>

        <div className="rounded-2xl border border-border p-5 space-y-3">
          <h3 className="text-sm font-bold">Tagged Doctors ({tags.length})</h3>
          {tags.length === 0 ? (
            <p className="text-xs text-muted">No doctors tagged yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {tags.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold">{t.doctor?.name}</p>
                    <p className="text-xs text-muted">
                      Fee: ₹{t.consultationFee} • {t.sittingDays} {t.sittingDate ? `(${t.sittingDate})` : ""} • {t.sittingTime}
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => handleUntag(t.id)}>
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border p-5 space-y-3">
          <h3 className="text-sm font-bold">Patient Appointments &amp; Serial Dispatch ({appointments.length})</h3>
          {appointments.length === 0 ? (
            <p className="text-xs text-muted">No appointments booked yet.</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => {
                const entry = serialMap[appt.id] || {
                  serial: appt.serialNumber || "",
                  hours: appt.confirmedHours || appt.appointmentTime || "",
                };
                return (
                  <div key={appt.id} className="rounded-xl border border-border bg-surface/40 p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{appt.patientName} ({appt.patientPhone})</span>
                      <span className="font-semibold text-primary">
                        {appt.serialNumber ? `Serial #${appt.serialNumber}` : appt.status}
                      </span>
                    </div>
                    <p className="text-muted">Doctor: {appt.doctor?.name} • Date: {appt.appointmentDate}</p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <Input
                        placeholder="Serial # (e.g. SL-05)"
                        value={entry.serial}
                        onChange={(e) =>
                          setSerialMap((prev) => ({ ...prev, [appt.id]: { ...entry, serial: e.target.value } }))
                        }
                      />
                      <Input
                        placeholder="Confirmed Hours"
                        value={entry.hours}
                        onChange={(e) =>
                          setSerialMap((prev) => ({ ...prev, [appt.id]: { ...entry, hours: e.target.value } }))
                        }
                      />
                      <Button type="button" size="sm" onClick={() => handleSendSerial(appt)} loading={submitting}>
                        {appt.serialNumber ? "Update Serial" : "Send Serial"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Clinic / Hospital / Nursing Home Portal
          </h2>
          <p className="text-xs text-muted mt-1">
            Create your clinic/hospital profile, tag doctors, set visit fees &amp; sitting time/date, and send appointment serial numbers.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={mode === "register" ? "primary" : "outline"} onClick={() => setMode("register")}>
            Create Profile
          </Button>
          <Button size="sm" variant={mode === "login" ? "primary" : "outline"} onClick={() => setMode("login")}>
            <KeyRound className="h-3.5 w-3.5 mr-1" /> Clinic Login
          </Button>
        </div>
      </div>

      {mode === "login" ? (
        <form onSubmit={handleLogin} className="grid gap-4 sm:grid-cols-3 items-end">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">License Number or Phone *</label>
            <Input
              required
              placeholder="License or Phone"
              value={loginForm.identifier}
              onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">Password (if set)</label>
            <Input
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            />
          </div>
          <Button type="submit" loading={submitting}>Login to Clinic Dashboard</Button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">Facility Type</label>
            <select
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
              value={form.facilityType}
              onChange={(e) => setForm({ ...form, facilityType: e.target.value })}
            >
              <option value="CLINIC">Clinic</option>
              <option value="HOSPITAL">Hospital</option>
              <option value="NURSING_HOME">Nursing Home</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">1. Clinic / Hospital Name *</label>
            <Input
              required
              placeholder="e.g. City Care Polyclinic"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-muted">2. Clinic / Hospital Pic *</label>
            <div className="flex items-center gap-2">
              {form.photoUrl && (
                <img src={form.photoUrl} alt="Clinic" className="h-10 w-10 rounded-lg object-cover border border-border shrink-0" />
              )}
              <Input
                required
                placeholder="https://... or upload image *"
                value={form.photoUrl}
                onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
              />
              <label className="cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold hover:bg-surface-hover shrink-0 inline-flex items-center gap-1 h-10">
                <Upload className="h-3.5 w-3.5" /> Pic
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files?.[0])} />
              </label>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-muted">3. Location / Address *</label>
            <Input
              required
              placeholder="Full clinic/hospital address in West Bengal"
              value={form.locationAddress}
              onChange={(e) => setForm({ ...form, locationAddress: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">4. License Number *</label>
            <Input
              required
              placeholder="e.g. WB-CLN-2027-001"
              value={form.licenseNumber}
              onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-muted">Phone &amp; Password (for login)</label>
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <div className="sm:col-span-2 pt-2">
            <Button type="submit" loading={submitting}>Create Clinic Profile &amp; Open Dashboard</Button>
          </div>
        </form>
      )}
    </div>
  );
}
