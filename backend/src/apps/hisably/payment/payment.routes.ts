import { Router } from "express";
import { JwtInstance } from "@/lib/jwt";
import validateRequest from "@/middlewares/validateRequest";
import { PaymentController } from "./payment.controller";
import { PaymentValidations } from "./payment.validation";

const router = Router();

router.use(JwtInstance.authenticate());

router.get("/", PaymentController.list);
router.post(
  "/",
  validateRequest(PaymentValidations.create),
  PaymentController.create
);
router.get("/:paymentId", PaymentController.getById);
router.post(
  "/:paymentId/void",
  validateRequest(PaymentValidations.voidPayment),
  PaymentController.voidPayment
);

export const PaymentRoutes = router;
