import { Router } from "express";
import { NotesRoutes } from "./notes/notes.routes";
import { DebtItemRoutes } from "./note-item/note-item.routes";
import { PaymentRoutes } from "./payment/payment.routes";
import { DashboardRoutes } from "./dashboard/dashboard.routes";

const router = Router();

router.use("/notes", NotesRoutes);
router.use("/debt-items", DebtItemRoutes);
router.use("/payments", PaymentRoutes);
router.use("/dashboard", DashboardRoutes);

export const HisablyRoutes = router;
