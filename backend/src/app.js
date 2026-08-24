import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

import { authMiddleware } from "./middleware/authMiddleware.js";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        connectSrc: [
          "'self'",
          "https://injsxsiqgialhmhifqof.supabase.co",
          "ws:",
          "wss:",
        ],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        mediaSrc: ["'self'", "blob:", "https:"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", "data:", "https:"],
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/comments", authMiddleware, commentRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/profile", authMiddleware, profileRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Stream-Lite API/HEALTH</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            font-family: Arial, sans-serif;
            background: #0f172a;
            color: #f8fafc;
          }

          .container {
            text-align: center;
            padding: 30px;
          }

          h1 {
            margin-bottom: 10px;
          }

          p {
            color: #94a3b8;
          }

          .status {
            display: inline-block;
            margin-top: 15px;
            padding: 8px 14px;
            border-radius: 999px;
            background: #14532d;
            color: #bbf7d0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Stream-Lite API/HEALTH 🚀</h1>
          <p>Stream-Lite backend is running.</p>
          <span class="status">● Online</span>
        </div>
      </body>
    </html>
  `);
});

app.get("/", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Stream-Lite API</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            font-family: Arial, sans-serif;
            background: #0f172a;
            color: #f8fafc;
          }

          .container {
            text-align: center;
            padding: 30px;
          }

          h1 {
            margin-bottom: 10px;
          }

          p {
            color: #94a3b8;
          }

          .status {
            display: inline-block;
            margin-top: 15px;
            padding: 8px 14px;
            border-radius: 999px;
            background: #14532d;
            color: #bbf7d0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Stream-Lite API 🚀</h1>
          <p>Backend service is running.</p>
          <span class="status">● Online</span>
        </div>
      </body>
    </html>
  `);
});

export default app;
