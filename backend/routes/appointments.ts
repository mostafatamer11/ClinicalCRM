import express, { Request, Response } from "express";
import { appointments, Appointment } from "../data/store";

const router = express.Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(appointments);
});

router.get("/:id", (req: Request, res: Response) => {
  const appointment = appointments.find(a => a.id === req.params.id);
  if (!appointment) {
    return res.status(404).json({ error: "Appointment not found" });
  }
  res.json(appointment);
});

router.post("/", (req: Request, res: Response) => {
  const newAppointment: Appointment = {
    id: String(Date.now()),
    ...req.body,
  };
  appointments.push(newAppointment);
  res.status(201).json(newAppointment);
});

router.put("/:id", (req: Request, res: Response) => {
  const index = appointments.findIndex(a => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Appointment not found" });
  }
  appointments[index] = { ...appointments[index], ...req.body };
  res.json(appointments[index]);
});

router.delete("/:id", (req: Request, res: Response) => {
  const index = appointments.findIndex(a => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Appointment not found" });
  }
  appointments.splice(index, 1);
  res.status(204).send();
});

export default router;
