import express, { type Request, Response, NextFunction } from "express";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import fs from "fs";
import path from "path";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// Security & performance middleware
if (app.get("env") !== "development") {
  app.use(helmet());
}
// In development, apply a permissive CSP to support Vite HMR and React Refresh preamble
if (app.get("env") === "development") {
  app.use((_req, res, next) => {
    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        // Allow inline/eval for Vite preamble and React Fast Refresh
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data:",
        // Allow inline styles for Tailwind and dev
        "style-src 'self' 'unsafe-inline' https:",
        // Images and fonts
        "img-src 'self' data: blob: https:",
        "font-src 'self' https: data:",
        // Vite HMR connects over ws://
        "connect-src 'self' ws: http: https:",
      ].join('; ')
    );
    next();
  });
}
app.use(compression());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false }));

// Ensure local uploads directory exists and serve it statically
if (app.get("env") === "development") {
  const uploadsDir = path.resolve(process.cwd(), "uploads");
  const portfolioDir = path.join(uploadsDir, "portfolio");
  try {
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    if (!fs.existsSync(portfolioDir)) fs.mkdirSync(portfolioDir, { recursive: true });
  } catch {}
  app.use("/uploads", express.static(uploadsDir));
}

// Basic rate limiting for API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      // Only log metadata, do not log response bodies to avoid leaking PII
      const length = res.getHeader("content-length");
      const len = Array.isArray(length) ? length[0] : length;
      const meta = len ? ` (${len}b)` : "";
      log(`${req.method} ${path} ${res.statusCode} in ${duration}ms${meta}`);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Respond to client
    res.status(status).json({ message });
    // Log error but do not crash the process
    try {
      log(`${status} error: ${message}`);
    } catch {}
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
  }, () => {
    log(`serving on port ${port}`);
  });
})();
