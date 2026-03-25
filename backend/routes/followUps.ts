import express, { Request, Response } from "express";
import { followUps, FollowUp } from "../data/store";

const router = express.Router();

router.get("/", (_req: Request, res: Response) => {
  res.json(followUps);
});

router.get("/:id", (req: Request, res: Response) => {
  const followUp = followUps.find(f => f.id === req.params.id);
  if (!followUp) {
    return res.status(404).json({ error: "Follow-up not found" });
  }
  res.json(followUp);
});

router.post("/", (req: Request, res: Response) => {
  const newFollowUp: FollowUp = {
    id: String(Date.now()),
    ...req.body,
    createdAt: new Date().toISOString().split("T")[0],
  };
  followUps.push(newFollowUp);
  res.status(201).json(newFollowUp);
});

router.put("/:id", (req: Request, res: Response) => {
  const index = followUps.findIndex(f => f.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Follow-up not found" });
  }
  followUps[index] = { ...followUps[index], ...req.body };
  res.json(followUps[index]);
});

router.delete("/:id", (req: Request, res: Response) => {
  const index = followUps.findIndex(f => f.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Follow-up not found" });
  }
  followUps.splice(index, 1);
  res.status(204).send();
});

export default router;
