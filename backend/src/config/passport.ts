import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { StrategyConfigs } from "@/utils/OAuth";

const { google } = StrategyConfigs;

passport.use(
  new GoogleStrategy(
    google,
    (_accessToken, _refreshToken, profile, done) => {
      try {
        const primaryEmail = profile.emails?.[0]?.value?.trim().toLowerCase();
        if (!primaryEmail) {
          return done(
            new Error("Google account did not return an email address."),
            undefined
          );
        }

        const displayName =
          profile.displayName?.trim() ||
          [profile.name?.givenName, profile.name?.familyName]
            .filter(Boolean)
            .join(" ")
            .trim() ||
          primaryEmail.split("@")[0];

        const avatar = profile.photos?.[0]?.value || "";

        return done(null, {
          name: displayName,
          email: primaryEmail,
          profile_picture: avatar,
        });
      } catch (error) {
        return done(error as Error, undefined);
      }
    }
  )
);
