import { httpClient } from "@/lib/http-client";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  videoFee: number;
  chamberAddress?: string;
  hospitalAffiliation?: string;
  about?: string;
  availableDays?: string[];
  availableSlots?: string[];
  avatarUrl?: string;
  isVerified?: boolean;
}

export interface HealthPackage {
  id: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  parametersCount: number;
  fastingRequired: boolean;
  fastingHours: number;
  reportHours: number;
  sampleType: string;
  tag?: string;
  description?: string;
  parametersList?: string[];
}

export interface BookAppointmentPayload {
  doctorId: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientAge?: number;
  patientGender?: string;
  appointmentType?: 'CHAMBER' | 'VIDEO';
  appointmentDate?: string;
  appointmentTime?: string;
  notes?: string;
}

export interface BookPackagePayload {
  packageId: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientAge?: number;
  patientGender?: string;
  collectionAddress: string;
  collectionDate?: string;
  collectionTimeSlot?: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

export interface EmergencyPayload {
  contactPhone: string;
  patientName?: string;
  locationAddress?: string;
  latitude?: number;
  longitude?: number;
  conditionNotes?: string;
}

export const healthcareService = {
  async getSpecialties() {
    const { data } = await httpClient.get('/doctors/specialties');
    return data;
  },

  async getDoctors(params?: { specialty?: string; search?: string; type?: 'ALL' | 'CHAMBER' | 'VIDEO'; page?: number; limit?: number }) {
    const { data } = await httpClient.get('/doctors', { params });
    return data;
  },

  async getDoctorById(id: string) {
    const { data } = await httpClient.get<Doctor>(`/doctors/${id}`);
    return data;
  },

  async bookAppointment(payload: BookAppointmentPayload) {
    const { data } = await httpClient.post('/doctors/appointments', payload);
    return data;
  },

  async getHealthPackages(category?: string) {
    const { data } = await httpClient.get<HealthPackage[]>('/health-packages', { params: { category } });
    return data;
  },

  async getHealthPackageById(idOrSlug: string) {
    const { data } = await httpClient.get<HealthPackage>(`/health-packages/${idOrSlug}`);
    return data;
  },

  async bookHealthPackage(payload: BookPackagePayload) {
    const { data } = await httpClient.post('/health-packages/book', payload);
    return data;
  },

  async requestAmbulance(payload: EmergencyPayload) {
    const { data } = await httpClient.post('/emergency/ambulance', payload);
    return data;
  },

  async requestEmergencyMedicine(payload: EmergencyPayload) {
    const { data } = await httpClient.post('/emergency/medicine', payload);
    return data;
  },

  async submitContact(payload: ContactPayload) {
    const { data } = await httpClient.post('/contact', payload);
    return data;
  },

  async registerDoctor(payload: any) {
    const { data } = await httpClient.post('/doctors/register', payload);
    return data;
  },

  async loginDoctor(payload: { phone?: string; email?: string; password?: string }) {
    const { data } = await httpClient.post('/doctors/login', payload);
    return data;
  },

  async updateDoctorProfile(id: string, payload: any) {
    const { data } = await httpClient.put(`/doctors/profile/${id}`, payload);
    return data;
  },

  async registerClinic(payload: any) {
    const { data } = await httpClient.post('/clinics/register', payload);
    return data;
  },

  async loginClinic(payload: { licenseNumber?: string; phone?: string; password?: string }) {
    const { data } = await httpClient.post('/clinics/login', payload);
    return data;
  },

  async getClinicById(id: string) {
    const { data } = await httpClient.get(`/clinics/${id}`);
    return data;
  },

  async tagDoctorToClinic(
    clinicId: string,
    payload: {
      doctorId: string;
      consultationFee: number;
      sittingDays: string;
      sittingDate?: string;
      sittingTime: string;
    },
  ) {
    const { data } = await httpClient.post(`/clinics/${clinicId}/doctors`, payload);
    return data;
  },

  async untagDoctorFromClinic(clinicId: string, tagId: string) {
    const { data } = await httpClient.delete(`/clinics/${clinicId}/doctors/${tagId}`);
    return data;
  },

  async sendClinicAppointmentSerial(
    clinicId: string,
    appointmentId: string,
    payload: { serialNumber: string; confirmedHours?: string; confirmedChamber?: string },
  ) {
    const { data } = await httpClient.put(`/clinics/${clinicId}/appointments/${appointmentId}/serial`, payload);
    return data;
  },

  async registerPartnerPharmacy(payload: any) {
    const { data } = await httpClient.post('/stores/partner-register', payload);
    return data;
  },

  async syncPharmacyErp(storeId: string, payload: { softwareType?: string; items: any[] }, apiKey?: string) {
    const { data } = await httpClient.post(`/inventory/erp-sync/${storeId}`, payload, {
      headers: apiKey ? { 'x-api-key': apiKey } : undefined,
    });
    return data;
  },

  async registerAmbulanceProvider(payload: any) {
    const { data } = await httpClient.post('/ambulance-providers/register', payload);
    return data;
  },

  async registerLab(payload: any) {
    const { data } = await httpClient.post('/labs/register', payload);
    return data;
  },

  async loginLab(payload: { licenseNumber?: string; phone?: string; password?: string }) {
    const { data } = await httpClient.post('/labs/login', payload);
    return data;
  },

  async getLabDashboard(labId: string) {
    const { data } = await httpClient.get(`/labs/${labId}/dashboard`);
    return data;
  },

  async syncLabRates(labId: string, rates: any[]) {
    const { data } = await httpClient.post(`/labs/${labId}/rates/sync`, { rates });
    return data;
  },

  async deleteLabRate(labId: string, rateId: string) {
    const { data } = await httpClient.delete(`/labs/${labId}/rates/${rateId}`);
    return data;
  },

  async registerDiagnosticCenter(payload: any) {
    const { data } = await httpClient.post('/diagnostics/providers/register', payload);
    return data;
  },

  async loginDiagnosticCenter(payload: { licenseNumber?: string; phone?: string; password?: string }) {
    const { data } = await httpClient.post('/diagnostics/providers/login', payload);
    return data;
  },

  async getDiagnosticDashboard(centerId: string) {
    const { data } = await httpClient.get(`/diagnostics/providers/${centerId}/dashboard`);
    return data;
  },

  async syncDiagnosticTests(centerId: string, tests: any[]) {
    const { data } = await httpClient.post(`/diagnostics/providers/${centerId}/tests/sync`, { tests });
    return data;
  },

  async deleteDiagnosticTest(centerId: string, testId: string) {
    const { data } = await httpClient.delete(`/diagnostics/providers/${centerId}/tests/${testId}`);
    return data;
  },

  async registerCareProvider(type: 'physiotherapists' | 'nurses' | 'pharmacists', payload: any) {
    const { data } = await httpClient.post(`/providers/${type}/register`, payload);
    return data;
  },
};
