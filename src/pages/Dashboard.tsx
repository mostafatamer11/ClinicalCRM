import { Users, Calendar, UserPlus, TrendingUp, Clock } from "lucide-react";
import StatCard from "@/components/StatCard";
import { patients, appointments, leads } from "@/data/mockData";

const todayAppointments = appointments.filter((a) => a.date === "2026-03-25");
const recentActivity = [
  { id: 1, text: "Sarah Johnson checked in for appointment", time: "9:00 AM" },
  { id: 2, text: "New lead: Carlos Ruiz submitted contact form", time: "8:45 AM" },
  { id: 3, text: "Emily Rodriguez appointment confirmed", time: "8:30 AM" },
  { id: 4, text: "James Wilson consultation completed", time: "Yesterday" },
  { id: 5, text: "Patricia Wong converted from lead to patient", time: "Yesterday" },
];

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, Dr. Rivera. Here's your clinic overview.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Patients" value={patients.length} icon={Users} trend="+2 this week" variant="primary" />
        <StatCard title="Today's Appointments" value={todayAppointments.length} icon={Calendar} variant="info" />
        <StatCard title="Active Leads" value={leads.filter((l) => l.status !== "converted").length} icon={UserPlus} variant="warning" />
        <StatCard title="Conversion Rate" value="68%" icon={TrendingUp} trend="+5% vs last month" variant="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Appointments */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">Today's Appointments</h2>
          {todayAppointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No appointments today.</p>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((apt) => (
                <div key={apt.id} className="flex items-center gap-4 rounded-md border border-border bg-background p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{apt.patientName}</p>
                    <p className="text-xs text-muted-foreground">{apt.type} · {apt.notes}</p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">{apt.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-foreground">{item.text}</p>
                  <p className="text-xs text-muted-foreground">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
