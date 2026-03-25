import express, { Request, Response } from "express";
import { leads, Lead } from "../data/store";

const router = express.Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(leads);
});

router.get("/:id", (req: Request, res: Response) => {
  const lead = leads.find(l => l.id === req.params.id);
  if (!lead) {
    return res.status(404).json({ error: "Lead not found" });
  }
  res.json(lead);
});

router.post("/", (req: Request, res: Response) => {
  const newLead: Lead = {
    id: String(Date.now()),
    ...req.body,
    createdAt: new Date().toISOString().split("T")[0],
  };
  leads.push(newLead);
  res.status(201).json(newLead);
});

router.put("/:id", (req: Request, res: Response) => {
  const index = leads.findIndex(l => l.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Lead not found" });
  }
  leads[index] = { ...leads[index], ...req.body };
  res.json(leads[index]);
});

router.delete("/:id", (req: Request, res: Response) => {
  const index = leads.findIndex(l => l.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Lead not found" });
  }
  leads.splice(index, 1);
  res.status(204).send();
});

export default router;
