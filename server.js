// Локальный сервер: статика из public/ + POST /api/summarize. Без зависимостей.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { summarize } = require("./lib/summarize");

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml" };

function send(res, status, body, type = "application/json") {
  res.writeHead(status, { "content-type": type });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

http
  .createServer(async (req, res) => {
    if (req.url === "/api/summarize") {
      if (req.method !== "POST") return send(res, 405, { error: "Метод не поддерживается." });
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 1e6) return send(res, 413, { error: "Слишком большой запрос." });
      }
      let text;
      try { text = JSON.parse(raw).text; } catch { return send(res, 400, { error: "Некорректный запрос." }); }
      const { status, body } = await summarize(text);
      return send(res, status, body);
    }

    const rel = req.url.split("?")[0] === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
    const file = path.join(PUBLIC, path.normalize(rel));
    if (!file.startsWith(PUBLIC)) return send(res, 403, "Forbidden", "text/plain");
    fs.readFile(file, (err, data) => {
      if (err) return send(res, 404, "Not found", "text/plain");
      send(res, 200, data, TYPES[path.extname(file)] || "application/octet-stream");
    });
  })
  .listen(PORT, () => console.log(`http://localhost:${PORT}`));
