// Vercel serverless function: POST /api/summarize { text }
const { summarize } = require("../lib/summarize");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Метод не поддерживается." });
  }
  const text = req.body && req.body.text;
  const { status, body } = await summarize(text);
  res.status(status).json(body);
};

module.exports.config = { maxDuration: 60 };
