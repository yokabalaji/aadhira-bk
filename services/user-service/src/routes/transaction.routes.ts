import { Router } from "express";
import { createOrder, verifyOrder } from "../controllers/transaction.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
const router = Router();

router.route("/create-order").post(authMiddleware, createOrder);
router.route("/check-payment-status").get(authMiddleware, verifyOrder);

export default router;
