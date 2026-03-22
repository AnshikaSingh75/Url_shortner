import Url from "../models/Url.model.js";
import { generateShortCode } from "../utils/generateShortCode.js";
import { isValidUrl } from "../utils/isValidUrl.js";
import { validateAlias } from "../utils/validateAlias.js";

// POST /api/urls/shorten
export const shortenUrl = async (req, res, next) => {
  try {
    const { originalUrl, alias, expiresAt } = req.body;

    // 1. Validate input presence
    if (!originalUrl) {
      const error = new Error("originalUrl is required");
      error.statusCode = 400;
      return next(error);
    }

    // 2. Validate URL format
    if (!isValidUrl(originalUrl)) {
      const error = new Error("Invalid URL. Must start with http:// or https://");
      error.statusCode = 400;
      return next(error);
    }

    // 3. Validate expiresAt if provided — must be a future date
    let expiryDate = null;
    if (expiresAt) {
      expiryDate = new Date(expiresAt);
      if (isNaN(expiryDate.getTime())) {
        const error = new Error("Invalid expiresAt date format.");
        error.statusCode = 400;
        return next(error);
      }
      if (expiryDate <= new Date()) {
        const error = new Error("expiresAt must be a date in the future.");
        error.statusCode = 400;
        return next(error);
      }
    }

    // 4. Validate alias format + reserved words (only when provided)
    if (alias !== undefined && alias !== "") {
      const aliasError = validateAlias(alias.trim());
      if (aliasError) {
        const error = new Error(aliasError);
        error.statusCode = 400;
        return next(error);
      }

      // 5a. Alias path — check availability
      const aliasTaken = await Url.exists({ shortCode: alias.trim() });
      if (aliasTaken) {
        const error = new Error(`The alias "${alias.trim()}" is already taken. Please choose another.`);
        error.statusCode = 409;
        return next(error);
      }

      const url = await Url.create({ originalUrl, shortCode: alias.trim(), expiresAt: expiryDate });
      const shortUrl = buildShortUrl(req, url.shortCode);
      return res.status(201).json({
        success: true,
        message: "Short URL created with custom alias",
        data: formatResponse(url, shortUrl),
      });
    }

    // 5b. No alias — deduplicate only when no expiry is set
    //     (same URL with different expiry = intentionally different link)
    if (!expiryDate) {
      const existing = await Url.findOne({ originalUrl, expiresAt: null });
      if (existing) {
        const shortUrl = buildShortUrl(req, existing.shortCode);
        return res.status(200).json({
          success: true,
          message: "URL already shortened",
          data: formatResponse(existing, shortUrl),
        });
      }
    }

    // 6. Auto-generate a unique short code, save and return
    const shortCode = await generateShortCode();
    const url = await Url.create({ originalUrl, shortCode, expiresAt: expiryDate });
    const shortUrl = buildShortUrl(req, shortCode);
    return res.status(201).json({
      success: true,
      message: "Short URL created",
      data: formatResponse(url, shortUrl),
    });
  } catch (error) {
    next(error);
  }
};

//const url = await Url.findOne({ shortCode: req.params.shortCode });

// // GET /api/urls/:code  — redirect to original URL
// export const redirectUrl = async (req, res, next) => {
//   try {
//     const url = await Url.findOne({ shortCode: req.params.code });

//     if (!url) {
//       const error = new Error("Short URL not found");
//       error.statusCode = 404;
//       return next(error);
//     }

//     url.clickCount += 1;
//     await url.save();

//     res.redirect(url.originalUrl);
//   } catch (error) {
//     next(error);
//   }
// };

// GET /api/urls/:code/stats
// export const getStats = async (req, res, next) => {
//   try {
//     const url = await Url.findOne({ shortCode: req.params.code });

//     if (!url) {
//       const error = new Error("Short URL not found");
//       error.statusCode = 404;
//       return next(error);
//     }

//     const shortUrl = buildShortUrl(req, url.shortCode);
//     res.json({ success: true, data: formatResponse(url, shortUrl) });
//   } catch (error) {
//     next(error);
//   }
// };



export const getStats = async (req, res, next) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.shortCode });

    if (!url) {
      const error = new Error("Short URL not found");
      error.statusCode = 404;
      return next(error);
    }

    const shortUrl = buildShortUrl(req, url.shortCode);

    return res.json({
      success: true,
      data: formatResponse(url, shortUrl),
    });
  } catch (error) {
    next(error);
  }
};

// --- Helpers ---

const buildShortUrl = (req, shortCode) =>
  `${req.protocol}://${req.get("host")}/${shortCode}`;

const formatResponse = (url, shortUrl) => ({
  shortUrl,
  originalUrl: url.originalUrl,
  shortCode: url.shortCode,
  clickCount: url.clickCount,
  createdAt: url.createdAt,
  expiresAt: url.expiresAt ?? null,
});
