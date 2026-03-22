import express from "express";
import "dotenv/config";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import connectDB from "./src/utils/connectDB.js";
import urlRoutes from "./src/routes/url.routes.js";
import { errorHandler, notFound } from "./src/middleware/errorHandler.js";
import { redirectUrl } from "./src/controllers/redirect.controller.js";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = dirname(fileURLToPath(import.meta.url));

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(join(__dirname, "public")));  // serves index.html

// --- Routes ---
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/:shortCode", redirectUrl);

app.use("/api/urls", urlRoutes);

// --- Error Handling ---
app.use(notFound);
app.use(errorHandler);

// --- Start Server ---
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
