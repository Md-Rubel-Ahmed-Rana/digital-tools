import { Router } from "express";
import { JwtInstance } from "@/lib/jwt";
import { DashboardController } from "./dashboard.controller";

const router = Router();

router.use(JwtInstance.authenticate());

router.get("/summary", DashboardController.getSummary);

export const DashboardRoutes = router;
