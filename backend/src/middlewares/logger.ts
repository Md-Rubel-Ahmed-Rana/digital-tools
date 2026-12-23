import { emitter } from "@/events/eventEmitter";
import { Request, Response, NextFunction } from "express";
import { envConfig } from "../config";
import { TraceService } from "@/lib/trace";

const SENSITIVE_KEYS = new Set([
  "password",
  "old_password",
  "new_password",
  "confirm_password",
  "token",
  "access_token",
  "refresh_token",
]);

function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitive);
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = SENSITIVE_KEYS.has(key) ? "[REDACTED]" : redactSensitive(val);
    }
    return out;
  }
  return value;
}

export const loggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now();
  const originalSend = res.send;

  res.send = function (body?: any): any {
    const duration = Date.now() - startTime;
    const rawInput = req.method === "GET" ? req.query : req.body;
    const input = redactSensitive(rawInput);

    const logData = {
      timestamp: new Date().toISOString(),
      traceId: TraceService.generateAPIRequestTraceId(),
      duration,
      ip: req.ip,
      method: req.method,
      input,
      statusCode: res.statusCode,
      fullUrl: `${req.protocol}://${req.get("host")}${req.originalUrl}`,
    };

    console.log(logData);

    if (envConfig.app.env === "development") {
      emitter.emitAsync("apiLog", { ...logData, output: body });
    }

    return originalSend.call(this, body);
  };

  next();
};
