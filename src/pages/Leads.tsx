import { useState } from "react";
import { Plus, ArrowRight } from "lucide-react";
import { leads } from "@/data/mockData";
import { Button } from "@/components/ui/button";

const statusConfig = {
  new: { label: "New", className: "bg-info/15 text-info border-info/20" },
  contacted: { label: "Contacted", className: "bg-warning/15 text-warning border-warning/20" },
  qualified: { label: "Qualified", className: "bg-primary/15 text-primary border-primary/20" },
  converted: { label: "Converted", className: "bg-success/15 text-success border-success/20" },
};

const Leads = () => {
  const [filter, setFilter] = useState<"all" | "new" | "contacted" | "qualified" | "converted">("all");

  const filtered = filter === "all" ? leads : leads.filter((l) => l.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-muted-foreground">Track and convert patient inquiries</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Lead
        </Button>
      </div>

      <div className="flex gap-2">
        {(["all", "new", "contacted", "qualified", "converted"] as const).map((s) => (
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

      <div className="grid gap-3">
        {filtered.map((lead, i) => {
          const status = statusConfig[lead.status];
          return (
            <div
              key={lead.id}
              className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/30 animate-fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                {lead.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{lead.name}</p>
                <p className="text-xs text-muted-foreground">{lead.email} · {lead.phone}</p>
                <p className="mt-1 text-xs text-muted-foreground">{lead.notes}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{lead.source}</span>
                <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.className}`}>
                  {status.label}
                </span>
                {lead.status !== "converted" && (
                  <Button variant="ghost" size="sm" className="text-primary">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground rounded-lg border border-border bg-card">
            No leads found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Leads;
