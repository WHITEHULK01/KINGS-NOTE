import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // robust API for integrations (simple mock for now, can be expanded)
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "KINGS NOTE API" });
  });

  // Example API endpoint for data export (public placeholder)
  app.get("/api/export-format", (req, res) => {
    res.json({ 
      format: "JSON-E2EE", 
      description: "Data is exported as a JSON array of E2EE blobs.",
      version: "1.0.0" 
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
