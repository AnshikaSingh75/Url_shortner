import { Router } from "express";
import { shortenUrl, getStats } from "../controllers/url.controller.js";
import { redirectUrl } from "../controllers/redirect.controller.js";

const router = Router();

router.post("/shorten", shortenUrl);           // POST  /api/urls/shorten
router.get("/:shortCode/stats", getStats);     // GET   /api/urls/:shortCode/stats  ← must be before /:shortCode
router.get("/:shortCode", redirectUrl);        // GET   /api/urls/:shortCode

export default router;
