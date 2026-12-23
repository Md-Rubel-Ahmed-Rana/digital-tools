import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

export const envConfig = {
  app: {
    port: process.env.PORT ? Number(process.env.PORT) : 5000,
    env: process.env.NODE_ENV as "development" | "production",
    name: process.env.APP_NAME || "Express Modular App",
  },
  cors_origins: process.env.CORS_ORIGINS
    ? (process.env.CORS_ORIGINS as string).split(", ")
    : [],
  database: {
    mongodb_url: process.env.MONGODB_URL as string,
  },
  jwt: {
    access_token_expires: process.env.ACCESS_TOKEN_EXPIRES_IN as string,
    refresh_token_expires: process.env.REFRESH_TOKEN_EXPIRES_IN as string,
    secret: process.env.JWT_TOKEN_SECRET as string,
    access_cookie_name:
      process.env.ACCESS_TOKEN_COOKIE_NAME || "myapp_auth_access_token",
    refresh_cookie_name:
      process.env.REFRESH_TOKEN_COOKIE_NAME || "myapp_auth_refresh_token",
  },
  redis: {
    password: process.env.REDIS_PASSWORD as string,
    host: process.env.REDIS_HOST as string,
    port: process.env.REDIS_PORT as string,
  },
  aws: {
    access_key_id: process.env.AWS_ACCESS_KEY_ID as string,
    secret_access_key: process.env.AWS_SECRET_ACCESS_KEY as string,
    region: (process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION) as string,
    bucket_name: (process.env.AWS_BUCKET_NAME || process.env.AWS_BUCKET) as string,
    file_load_base_url: process.env.AWS_FILE_LOAD_BASE_URL as string,
  },
  google: {
    app_user: process.env.APP_USER as string,
    app_pass: process.env.APP_PASSWORD as string,
  },
  google_auth: {
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
    callback_url: process.env.GOOGLE_CALLBACK_URL as string,
    redirect_url: process.env.GOOGLE_REDIRECT_URL as string,
  },
  email: {
    host: process.env.MAIL_HOST as string,
    port: Number(process.env.MAIL_PORT) as number,
    user: process.env.MAIL_USER as string,
    pass: process.env.MAIL_PASS as string,
  },
};
