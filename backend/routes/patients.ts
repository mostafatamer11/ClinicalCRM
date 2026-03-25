import express, { Request, Response } from "express";
import { patients, Patient } from "../data/store";

const router = express.Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(patients);
});

router.get("/:id", (req: Request, res: Response) => {
  const patient = patients.find(p => p.id === req.params.id);
  if (!patient) {
    return res.status(404).json({ error: "Patient not found" });
  }
  res.json(patient);
});

router.post("/", (req: Request, res: Response) => {
  const newPatient: Patient = {
    id: String(Date.now()),
    ...req.body,
    createdAt: new Date().toISOString().split("T")[0],
  };
  patients.push(newPatient);
  res.status(201).json(newPatient);
});

router.put("/:id", (req: Request, res: Response) => {
  const index = patients.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Patient not found" });
  }
  patients[index] = { ...patients[index], ...req.body };
  res.json(patients[index]);
});

router.delete("/:id", (req: Request, res: Response) => {
  const index = patients.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Patient not found" });
  }
  patients.splice(index, 1);
  res.status(204).send();
});

export default router;
