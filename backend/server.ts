import express from "express";
import cors from "cors";
import patientsRouter from "./routes/patients";
import appointmentsRouter from "./routes/appointments";
import leadsRouter from "./routes/leads";
import followUpsRouter from "./routes/followUps";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/patients", patientsRouter);
app.use("/api/appointments", appointmentsRouter);
app.use("/api/leads", leadsRouter);
app.use("/api/follow-ups", followUpsRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
