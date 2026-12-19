function auth(req, res, next) {
  const expected = process.env.DASHBOARD_TOKEN;
  if (!expected || expected.length < 24) {
    return res.status(503).json({ error: "Set a DASHBOARD_TOKEN of at least 24 characters in environment." });
  }
  const supplied = req.get("x-dashboard-token") || "";
  if (supplied.length !== expected.length ||
      !require("crypto").timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
module.exports = { auth };
