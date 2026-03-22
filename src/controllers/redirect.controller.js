import Url from "../models/Url.model.js";

// GET /:shortCode — resolve short code and redirect
export const redirectUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    if (!isValidShortCode(shortCode)) {
      const error = new Error(`"${shortCode}" is not a valid short code`);
      error.statusCode = 400;
      return next(error);
    }

    const url = await Url.findOne({ shortCode });

    if (!url) {
      const error = new Error(`No URL found for short code "${shortCode}"`);
      error.statusCode = 404;
      return next(error);
    }

    if (url.expiresAt && url.expiresAt <= new Date()) {
      const error = new Error(
        `This short URL expired on ${url.expiresAt.toUTCString()} and is no longer active.`
      );
      error.statusCode = 410;
      return next(error);
    }

    await Url.updateOne(
      { _id: url._id },
      { $inc: { clickCount: 1 } }
    );

    return res.redirect(302, url.originalUrl);
  } catch (error) {
    next(error);
  }
};

const isValidShortCode = (code) => /^[A-Za-z0-9_-]{4,12}$/.test(code);