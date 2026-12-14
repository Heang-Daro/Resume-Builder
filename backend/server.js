import express from "express";
import cors from "cors";
import fs from "fs";
import "dotenv/config";
import swaggerUi from "swagger-ui-express";
import path from "path";
import { fileURLToPath } from "url";

import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRoutes.js";
import resumeRouter from "./routes/resumeRoutes.js";
import chatInLoveBotRouter from "./routes/chatInLoveBotRoutes.js";
import {
  startChatInLoveRetryWorker,
  verifyChatInLoveBot,
} from "./service/chatInLoveBotService.js";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Cloudflare terminates HTTPS before forwarding to the internal proxy. Trust
// that proxy so generated upload URLs retain the external https:// scheme.
app.set("trust proxy", 1);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// middleware
app.use(
  cors({
    origin: "*",
    credentials: true,
  })
);

// Mount the webhook first: its router applies a small, dedicated JSON limit
// and acknowledges valid updates before any outbound bot I/O.
app.use("/api/bot-webhook", chatInLoveBotRouter);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// DB connection
const startServer = async () => {
  try {
    await connectDB();

    // swagger
    const swaggerFile = JSON.parse(
      fs.readFileSync(
        path.join(__dirname, "swagger/swagger.json"),
        "utf-8"
      )
    );

    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));

    // routes
    app.use("/api", userRouter);
    app.use("/api", resumeRouter);
    // static uploads
    app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
    },
  })
);

    const frontendDistDir = path.join(__dirname, "public");
    if (fs.existsSync(frontendDistDir)) {
      app.use(express.static(frontendDistDir));
      app.get(/^(?!\/api(?:\/|$)|\/uploads(?:\/|$)|\/api-docs(?:\/|$)).*/, (req, res) => {
        res.sendFile(path.join(frontendDistDir, "index.html"));
      });
    } else {
      app.get("/", (req, res) => {
        res.send("API WORKING");
      });
    }

    app.listen(PORT, () => {
      console.log(`server Start on http://localhost:${PORT}`);
      console.log(`docs swagger at http://localhost:${PORT}/api-docs`);
      void verifyChatInLoveBot();
      startChatInLoveRetryWorker();
    });
  } catch (error) {
    console.error("Server failed to start:", error);
  }
};

startServer();
