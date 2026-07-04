import { DB } from "./db.js";
import { analyzePassword } from "./lib/password.js";
import { generatePassword } from "./lib/generator.js";
import { readFileSync } from "fs";

const db = new DB();

const server = Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    
    if (url.pathname === "/style.css") {
      const css = readFileSync("./static/style.css");
      return new Response(css, { headers: { "Content-Type": "text/css" } });
    }
    
    if (url.pathname === "/" || url.pathname === "/index") {
      const html = await Bun.file("./src/views/index.ejs").text();
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }
    
    if (url.pathname === "/api/analyze" && req.method === "POST") {
      const { password } = await req.json();
      const result = analyzePassword(password);
      db.saveAnalysis(password, result);
      return Response.json(result);
    }
    
    if (url.pathname === "/api/generate" && req.method === "POST") {
      const { length, options } = await req.json();
      const password = generatePassword({ length, ...options });
      return Response.json({ password });
    }
    
    if (url.pathname === "/api/history" && req.method === "GET") {
      const history = db.getHistory();
      return Response.json(history);
    }
    
    return new Response("Not Found", { status: 404 });
  }
});

console.log(`Server running at http://localhost:${server.port}`);
