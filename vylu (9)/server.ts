import "dotenv/config";
import express from "express";
import path from "path";
import apiApp from "./api/index";

const app = express();
const PORT = process.env.PORT || 3000;

// Mount the API router
app.use(apiApp);

// Setup function for Vite middleware (only in dev, and only when run directly)
async function startViteAndListen() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vitePkg = "vite";
    const { createServer: createViteServer } = await import(/* @vite-ignore */ vitePkg);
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

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Only start the server natively if we are not running within Vercel's build/runtime
if (!process.env.VERCEL) {
  startViteAndListen();
}

export default app;
