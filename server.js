const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const PORT = 3000;
const DATA_FILE = path.join(__dirname, "data.json");
const PUBLIC_DIR = path.join(__dirname, "public");

function sendJSON(res, status, obj) {
  const payload = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(payload);
}

function serveStatic(filePath, res) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = {
      ".html": "text/html",
      ".js": "text/javascript",
      ".css": "text/css",
      ".json": "application/json"
    }[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": mime });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const query = parsed.query;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  if (pathname === "/api" || pathname === "/api/items") {
    fs.readFile(DATA_FILE, "utf8", (err, raw) => {
      if (err) {
        sendJSON(res, 500, { error: "Failed to read data file" });
        return;
      }
      let items;
      try {
        items = JSON.parse(raw);
      } catch (e) {
        sendJSON(res, 500, { error: "Malformed data file" });
        return;
      }


      if (query.game) {
        const g = query.game.toLowerCase();
        items = items.filter(it => it.game.toLowerCase() === g);
      }
      if (query.region) {
        const r = query.region.toLowerCase();
        items = items.filter(it => it.region.toLowerCase() === r);
      }
      if (query.status) {
        const s = query.status.toLowerCase();
        items = items.filter(it => it.status.toLowerCase() === s);
      }
      if (query.maxPrize) {
        const p = parseFloat(query.maxPrize);
        if (!Number.isNaN(p)) items = items.filter(it => it.prize <= p);
      }
      if (query.team) {
        const t = query.team.toLowerCase();
        items = items.filter(it => it.teams.some(team => team.toLowerCase().includes(t)));
      }
      if (query.q) {
        const ql = query.q.toLowerCase();
        items = items.filter(it =>
          it.title.toLowerCase().includes(ql) ||
          (it.game && it.game.toLowerCase().includes(ql))
        );
      }

      sendJSON(res, 200, items);
    });
    return;
  }


  if (pathname === "/" || pathname === "/index.html") {
    serveStatic(path.join(PUBLIC_DIR, "index.html"), res);
    return;
  }
  if (pathname.startsWith("/public/") || pathname === "/script.js") {

    const rel = pathname.startsWith("/public/") ? pathname.replace("/public/", "") : pathname.replace("/", "");
    serveStatic(path.join(PUBLIC_DIR, rel), res);
    return;
  }


  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});
