import { Router } from "express";
import { identifyContact, deleteContact } from "../controllers/contactController";

const router = Router();

router.post("/identify", identifyContact);
router.delete("/contacts/:id", deleteContact);

export default router;
