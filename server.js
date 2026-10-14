import http from "node:http";
import { setupSocketServer } from "./src/server/socketHandler.js";

const PORT = process.env.PORT || 4000;

const server = http.createServer((req, res) => {
  // Simple health check and CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "ok",
        service: "FixBuddy Real-Time Socket Server",
        timestamp: new Date().toISOString(),
      })
    );
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

setupSocketServer(server);

server.listen(PORT, () => {
  console.log(`> FixBuddy Socket.io server running at http://localhost:${PORT}`);
});
