import { Bell, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const followUps = [
  { id: 1, patientName: "Sarah Johnson", reason: "Post-filling follow-up", dueDate: "2026-03-26", status: "pending" as const },
  { id: 2, patientName: "Emily Rodriguez", reason: "Orthodontic progress check", dueDate: "2026-03-28", status: "pending" as const },
  { id: 3, patientName: "David Thompson", reason: "Crown fitting follow-up", dueDate: "2026-03-30", status: "pending" as const },
  { id: 4, patientName: "James Wilson", reason: "Consultation feedback", dueDate: "2026-03-24", status: "completed" as const },
  { id: 5, patientName: "Michael Chen", reason: "6-month reminder", dueDate: "2026-04-20", status: "pending" as const },
];

const FollowUps = () => {
  const pending = followUps.filter((f) => f.status === "pending");
  const completed = followUps.filter((f) => f.status === "completed");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Follow-ups</h1>
        <p className="text-muted-foreground">Patient reminders and retention tracking</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pending ({pending.length})</h2>
        {pending.map((item, i) => (
          <div
            key={item.id}
            className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 animate-fade-in"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10 text-warning">
              <Bell className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{item.patientName}</p>
              <p className="text-xs text-muted-foreground">{item.reason}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Due {item.dueDate}
              </div>
              <Button variant="outline" size="sm">
                Mark Done
              </Button>
            </div>
          </div>
        ))}
      </div>

      {completed.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Completed ({completed.length})</h2>
          {completed.map((item) => (
            <div key={item.id} className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 opacity-60">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{item.patientName}</p>
                <p className="text-xs text-muted-foreground">{item.reason}</p>
              </div>
              <span className="text-xs text-success font-medium">Completed</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FollowUps;
