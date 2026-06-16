/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import apiRouter from "./src/server/api.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  
  // Parse incoming JSON payloads
  app.use(express.json());
  
  // Print incoming requests log
  app.use((req, res, next) => {
    console.log(`[API LOG] ${req.method} ${req.url}`);
    next();
  });

  // Mount API Router on /api prefix
  app.use("/api", apiRouter);

  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    console.log("Starting in DEVELOPMENT mode with dynamic Vite middleware...");
    
    // Create Vite server in middleware mode
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "custom",
    });

    // Use vite's connect instance as middleware (handles index.html, static assets, and TS compiling)
    app.use(vite.middlewares);

    // Dynamic SPA Fallback to serve index.html with Vite's HTML transformations
    app.use("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    console.log("Starting in PRODUCTION mode. Serving static output from /dist...");
    
    // Serve static files from the dist directory
    app.use(express.static(path.resolve(__dirname, "dist")));
    
    // Fallback to React index SPA
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist/index.html"));
    });
  }

  // PORT is strictly 3000 inside the AI Studio container
  const port = 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Smart Healthcare server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server bootstrap failure:", err);
  process.exit(1);
});
