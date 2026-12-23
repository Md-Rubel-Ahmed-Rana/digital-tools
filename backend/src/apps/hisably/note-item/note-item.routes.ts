import { Router } from "express";
import { JwtInstance } from "@/lib/jwt";
import validateRequest from "@/middlewares/validateRequest";
import { NoteItemController } from "./note-item.controller";
import { NoteItemValidations } from "./note-item.validation";
import { PaymentController } from "../payment/payment.controller";

const router = Router();

router.use(JwtInstance.authenticate());

router.get("/", NoteItemController.listAll);
router.get("/:debtItemId", NoteItemController.getById);
router.patch(
  "/:debtItemId",
  validateRequest(NoteItemValidations.update),
  NoteItemController.update
);
router.delete("/:debtItemId", NoteItemController.remove);
router.get("/:debtItemId/payments", PaymentController.listByDebtItem);

export const DebtItemRoutes = router;
