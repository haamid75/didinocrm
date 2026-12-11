const http = require("http");

/* سرور همگام‌سازی روی شبکهٔ محلی (بدون اینترنت).
   getKey(): کد اتصال فعلی    ask(payload): ادغام در برنامه و برگرداندن نتیجه */
function createSyncServer({ getKey, ask }) {
  return http.createServer((req, res) => {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, X-Sync-Key",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Private-Network": "true",
      "Cache-Control": "no-store"
    };
    const send = (code, obj) => {
      res.writeHead(code, { ...cors, "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(obj));
    };
    if (req.method === "OPTIONS") {
      res.writeHead(204, cors);
      return res.end();
    }
    if (req.method === "GET" && req.url === "/ping") return send(200, { ok: true, app: "lighting-crm" });
    if (req.method === "POST" && req.url === "/sync") {
      if (req.headers["x-sync-key"] !== getKey()) {
        req.resume();
        return setTimeout(() => send(401, { error: "bad key" }), 800);
      }
      const chunks = [];
      let size = 0;
      req.on("data", (c) => {
        size += c.length;
        if (size > 50 * 1024 * 1024) req.destroy();
        else chunks.push(c);
      });
      req.on("end", async () => {
        try {
          const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          send(200, await ask(payload));
        } catch (e) {
          send(500, { error: String((e && e.message) || e) });
        }
      });
      return;
    }
    send(404, { error: "not found" });
  });
}

module.exports = { createSyncServer };
