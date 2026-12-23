import { NextFunction, Request, Response, Router } from "express";
import { AuthController } from "./auth.controller";
import { JwtInstance } from "@/lib/jwt";
import passport from "passport";
import validateRequest from "@/middlewares/validateRequest";
import { UserValidations } from "../users/users.validate";
import { AuthValidations } from "./auth.validation";
import { createRateLimiter } from "@/middlewares/rateLimiter";
import { UserController } from "../users/users.controller";
import { upload } from "@/config/multer";
import { UserMiddleware } from "@/middlewares/upload.user.middleware";
import { envConfig } from "@/config/index";

const router = Router();

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: "Too many authentication attempts. Please try again in a few minutes.",
});

router.post(
  "/register",
  authRateLimiter,
  validateRequest(UserValidations.create),
  AuthController.register
);

router.post(
  "/login",
  authRateLimiter,
  validateRequest(AuthValidations.login),
  AuthController.login
);

router.post("/logout", AuthController.logout);

router.get("/", JwtInstance.authenticate(), AuthController.getLoggedInUser);
router.get("/me", JwtInstance.authenticate(), AuthController.getLoggedInUser);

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

router.post(
  "/forget-password",
  authRateLimiter,
  validateRequest(AuthValidations.forgetPassword),
  AuthController.forgetPassword
);

router.post(
  "/reset-password",
  authRateLimiter,
  validateRequest(AuthValidations.resetPassword),
  AuthController.resetPassword
);

router.post(
  "/change-password",
  authRateLimiter,
  JwtInstance.authenticate(),
  validateRequest(AuthValidations.changePassword),
  AuthController.changePassword
);

router.post(
  "/set-password",
  authRateLimiter,
  JwtInstance.authenticate(),
  validateRequest(AuthValidations.setPassword),
  AuthController.setPassword
);

// Google OAuth routes (stateless session: false -> issues httpOnly JWT cookies on callback)
router.get("/google/login", (req: Request, res: Response, next: NextFunction) => {
  const rawRedirect =
    typeof req.query.redirect === "string" ? req.query.redirect : "";
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/hisably/dashboard";

  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
    prompt: "select_account",
    state: Buffer.from(JSON.stringify({ redirect: safeRedirect })).toString(
      "base64url"
    ),
  })(req, res, next);
});

router.get(
  "/google/callback",
  (req: Request, res: Response, next: NextFunction) => {
    const clientBase = (
      envConfig.google_auth.redirect_url || "http://localhost:3000"
    ).replace(/\/+$/, "");

    passport.authenticate(
      "google",
      { session: false },
      (err: any, user: any) => {
        if (err || !user) {
          return res.redirect(
            `${clientBase}/auth/login?error=google_auth_failed`
          );
        }
        req.user = user;
        return next();
      }
    )(req, res, next);
  },
  AuthController.googleLogin
);

export const AuthRoutes = router;
