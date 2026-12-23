import { Router } from "express";
import { JwtInstance } from "@/lib/jwt";
import validateRequest from "@/middlewares/validateRequest";
import { NotesController } from "./notes.controller";
import { NotesValidations } from "./notes.validation";
import { NoteItemController } from "../note-item/note-item.controller";
import { NoteItemValidations } from "../note-item/note-item.validation";

const router = Router();

router.use(JwtInstance.authenticate());

router.get("/", NotesController.list);
router.post("/", validateRequest(NotesValidations.create), NotesController.create);
router.get("/:noteId", NotesController.getById);
router.get("/:noteId/summary", NotesController.getSummary);
router.patch(
  "/:noteId",
  validateRequest(NotesValidations.update),
  NotesController.update
);
router.delete("/:noteId", NotesController.remove);

// Nested note debt items routes (SRS 8.5)
router.get("/:noteId/items", NoteItemController.listByNote);
router.post(
  "/:noteId/items",
  validateRequest(NoteItemValidations.create),
  NoteItemController.create
);

export const NotesRoutes = router;
