import { spawn } from "node:child_process";
import http from "node:http";

const PORT = Number.parseInt(process.env.PORT ?? "8080", 10);
const SECRET = process.env.SPAMASSASSIN_SECRET?.trim() ?? "";

function parseSpamcReport(output) {
  const lines = output.replace(/\r\n/g, "\n").split("\n");
  let score = 0;
  let threshold = 5.0;
  const rules = [];
  let inTable = false;

  for (const line of lines) {
    const summaryMatch = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(line.trim());
    if (summaryMatch) {
      score = Number.parseFloat(summaryMatch[1]);
      threshold = Number.parseFloat(summaryMatch[2]);
      continue;
    }

    if (/^----\s+----------------------/.test(line.trim())) {
      inTable = true;
      continue;
    }

    if (inTable) {
      const ruleMatch = /^\s*(-?\d+(?:\.\d+)?)\s+([A-Z0-9_]+)\s+(.*)$/.exec(line);
      if (ruleMatch) {
        rules.push({
          score: Number.parseFloat(ruleMatch[1]),
          name: ruleMatch[2],
          description: ruleMatch[3].trim(),
        });
      }
    }
  }

  return {
    score,
    threshold,
    isSpam: score >= threshold,
    rules,
  };
}

function runSpamc(rawEmail) {
  return new Promise((resolve, reject) => {
    const child = spawn("spamc", ["-R", "-d", "127.0.0.1", "-p", "783"]);
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0 && !stdout.trim()) {
        reject(new Error(stderr || `spamc exited with code ${code}`));
        return;
      }
      resolve(parseSpamcReport(stdout));
    });

    child.stdin.write(rawEmail);
    child.stdin.end();
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  if (SECRET) {
    const auth = req.headers.authorization ?? "";
    if (auth !== `Bearer ${SECRET}`) {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Unauthorized" }));
      return;
    }
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const rawEmail = Buffer.concat(chunks).toString("utf8");

  try {
    const result = await runSpamc(rawEmail);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(result));
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : "SpamAssassin error",
      }),
    );
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`SpamAssassin HTTP bridge listening on :${PORT}`);
});
