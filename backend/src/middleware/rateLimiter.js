import ratelimit from "../config/upstash.js";

// Without Redis the server only listens on this computer.
const localRequests = [];

function allowLocalRequest() {
  const now = Date.now();
  while (localRequests.length && localRequests[0] <= now - 20000) {
    localRequests.shift();
  }
  if (localRequests.length >= 10) return false;
  localRequests.push(now);
  return true;
}

const rateLimiter = async (req, res, next) => {
  try {
    const allowed = ratelimit
      ? (await ratelimit.limit(req.ip)).success
      : allowLocalRequest();

    if (!allowed) {
      return res.status(429).json({ message: "Too many requests. Please try again later." });
    }
    next();
  } catch {
    res.status(503).json({ message: "The rate limit service is unavailable. Please try again later." });
  }
};

export default rateLimiter;
