import { CookieOptions, Response } from "express";
import { envConfig } from "../config";

class CookieManager {
  private readonly accessTokenName = envConfig.jwt.access_cookie_name;
  private readonly refreshTokenName = envConfig.jwt.refresh_cookie_name;

  private getBaseOptions(): CookieOptions {
    const isProd = envConfig.app.env === "production";
    return {
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
      path: "/",
    };
  }

  public setTokens(
    res: Response,
    accessToken: string,
    refreshToken: string
  ): void {
    const base = this.getBaseOptions();
    res.cookie(this.accessTokenName, accessToken, {
      ...base,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    });
    res.cookie(this.refreshTokenName, refreshToken, {
      ...base,
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
    });
  }

  public clearTokens(res: Response): void {
    const base = this.getBaseOptions();
    res.clearCookie(this.accessTokenName, base);
    res.clearCookie(this.refreshTokenName, base);
  }
}

export const cookieManager = new CookieManager();
