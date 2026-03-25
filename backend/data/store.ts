export interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  source: string;
  notes: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  type: string;
  status: "scheduled" | "completed" | "cancelled";
  notes: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  status: "new" | "contacted" | "qualified" | "converted";
  createdAt: string;
  notes: string;
}

export interface FollowUp {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  type: string;
  status: "pending" | "completed";
  notes: string;
  createdAt: string;
}

export const patients: Patient[] = [
  { id: "1", name: "Sarah Johnson", phone: "(555) 123-4567", email: "sarah.j@email.com", dateOfBirth: "1985-03-12", source: "Google", notes: "Regular checkup patient", createdAt: "2024-01-15" },
  { id: "2", name: "Michael Chen", phone: "(555) 234-5678", email: "m.chen@email.com", dateOfBirth: "1992-07-08", source: "Referral", notes: "Dental cleaning every 6 months", createdAt: "2024-02-20" },
  { id: "3", name: "Emily Rodriguez", phone: "(555) 345-6789", email: "emily.r@email.com", dateOfBirth: "1978-11-25", source: "Website", notes: "Orthodontic treatment ongoing", createdAt: "2024-03-05" },
  { id: "4", name: "James Wilson", phone: "(555) 456-7890", email: "j.wilson@email.com", dateOfBirth: "1995-01-30", source: "Instagram", notes: "New patient consultation completed", createdAt: "2024-03-10" },
  { id: "5", name: "Lisa Park", phone: "(555) 567-8901", email: "lisa.p@email.com", dateOfBirth: "1988-09-14", source: "Referral", notes: "Sensitive teeth - special care", createdAt: "2024-03-15" },
  { id: "6", name: "David Thompson", phone: "(555) 678-9012", email: "d.thompson@email.com", dateOfBirth: "1970-05-22", source: "Google", notes: "Crown replacement scheduled", createdAt: "2024-03-18" },
];

export const appointments: Appointment[] = [
  { id: "1", patientId: "1", patientName: "Sarah Johnson", date: "2026-03-25", time: "09:00", type: "Checkup", status: "scheduled", notes: "Regular 6-month checkup" },
  { id: "2", patientId: "3", patientName: "Emily Rodriguez", date: "2026-03-25", time: "10:30", type: "Orthodontics", status: "scheduled", notes: "Braces adjustment" },
  { id: "3", patientId: "5", patientName: "Lisa Park", date: "2026-03-25", time: "14:00", type: "Cleaning", status: "scheduled", notes: "Deep cleaning" },
  { id: "4", patientId: "2", patientName: "Michael Chen", date: "2026-03-26", time: "09:30", type: "Cleaning", status: "scheduled", notes: "Regular cleaning" },
  { id: "5", patientId: "6", patientName: "David Thompson", date: "2026-03-26", time: "11:00", type: "Crown", status: "scheduled", notes: "Crown fitting" },
  { id: "6", patientId: "4", patientName: "James Wilson", date: "2026-03-24", time: "15:00", type: "Consultation", status: "completed", notes: "Follow-up consultation" },
  { id: "7", patientId: "1", patientName: "Sarah Johnson", date: "2026-03-22", time: "10:00", type: "Filling", status: "completed", notes: "Cavity filling - tooth #14" },
];

export const leads: Lead[] = [
  { id: "1", name: "Anna Martinez", phone: "(555) 111-2222", email: "anna.m@email.com", source: "Facebook Ad", status: "new", createdAt: "2026-03-24", notes: "Interested in teeth whitening" },
  { id: "2", name: "Robert Kim", phone: "(555) 222-3333", email: "r.kim@email.com", source: "Google", status: "contacted", createdAt: "2026-03-23", notes: "Called back, scheduling consultation" },
  { id: "3", name: "Jennifer Lee", phone: "(555) 333-4444", email: "j.lee@email.com", source: "Referral", status: "qualified", createdAt: "2026-03-20", notes: "Referred by Sarah Johnson" },
  { id: "4", name: "Carlos Ruiz", phone: "(555) 444-5555", email: "c.ruiz@email.com", source: "Website", status: "new", createdAt: "2026-03-25", notes: "Submitted contact form" },
  { id: "5", name: "Patricia Wong", phone: "(555) 555-6666", email: "p.wong@email.com", source: "Instagram", status: "converted", createdAt: "2026-03-15", notes: "Converted to patient on 03/22" },
];

export const followUps: FollowUp[] = [
  { id: "1", patientId: "1", patientName: "Sarah Johnson", date: "2026-03-30", type: "Checkup", status: "pending", notes: "Follow up on filling recovery", createdAt: "2026-03-22" },
  { id: "2", patientId: "4", patientName: "James Wilson", date: "2026-03-28", type: "Consultation", status: "pending", notes: "Discuss treatment options", createdAt: "2026-03-24" },
];
