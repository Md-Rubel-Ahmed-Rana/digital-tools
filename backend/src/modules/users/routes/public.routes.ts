import { upload } from "@/config/multer";
import { UserMiddleware } from "@/middlewares/upload.user.middleware";
import { Router } from "express";
import { UserController } from "../users.controller";
import { JwtInstance } from "@/lib/jwt";
import validateRequest from "@/middlewares/validateRequest";
import { UserValidations } from "../users.validate";

const router = Router();

router.get("/me", JwtInstance.authenticate(), UserController.getLoggedInUser);

router.patch(
  "/me",
  JwtInstance.authenticate(),
  validateRequest(UserValidations.updateMe),
  UserController.updateMe
);

router.patch(
  "/me/profile-picture",
  JwtInstance.authenticate(),
  upload.single("profile_picture"),
  UserMiddleware.uploadUserProfilePicture,
  UserController.updateProfilePicture
);

router.patch(
  "/:id",
  JwtInstance.authenticate(),
  validateRequest(UserValidations.updateMe),
  UserController.updateUser
);

router.patch(
  "/:id/profile-picture",
  JwtInstance.authenticate(),
  upload.single("profile_picture"),
  UserMiddleware.uploadUserProfilePicture,
  UserController.updateProfilePicture
);

export const UserPublicRoutes = router;
