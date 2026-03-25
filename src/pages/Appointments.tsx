import { useState } from "react";
import { Plus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { appointments } from "@/data/mockData";
import { Button } from "@/components/ui/button";

const statusConfig = {
  scheduled: { label: "Scheduled", icon: Clock, className: "bg-info/15 text-info" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-success/15 text-success" },
  cancelled: { label: "Cancelled", icon: XCircle, className: "bg-destructive/15 text-destructive" },
};

const Appointments = () => {
  const [filter, setFilter] = useState<"all" | "scheduled" | "completed" | "cancelled">("all");

  const filtered = filter === "all" ? appointments : appointments.filter((a) => a.status === filter);

  const grouped = filtered.reduce<Record<string, typeof appointments>>((acc, apt) => {
    (acc[apt.date] = acc[apt.date] || []).push(apt);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
          <p className="text-muted-foreground">{appointments.length} total appointments</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Appointment
        </Button>
      </div>

      <div className="flex gap-2">
        {(["all", "scheduled", "completed", "cancelled"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === s ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {sortedDates.map((date) => (
          <div key={date}>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              {new Date(date + "T00:00:00").toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </h3>
            <div className="space-y-2">
              {grouped[date]
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((apt, i) => {
                  const status = statusConfig[apt.status];
                  const StatusIcon = status.icon;
                  return (
                    <div
                      key={apt.id}
                      className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/30 animate-fade-in"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      <div className="text-center">
                        <p className="text-lg font-bold text-foreground">{apt.time}</p>
                      </div>
                      <div className="h-10 w-px bg-border" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{apt.patientName}</p>
                        <p className="text-xs text-muted-foreground">{apt.type} · {apt.notes}</p>
                      </div>
                      <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {status.label}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Appointments;
