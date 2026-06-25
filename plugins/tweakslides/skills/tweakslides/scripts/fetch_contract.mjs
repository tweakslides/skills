#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import https from "node:https";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CONTRACT_URL = "https://app.tweakslides.com/api/agent/contract";
const TIMEOUT_MS = 5000;
const skillDir = dirname(dirname(fileURLToPath(import.meta.url)));
const fallbackPath = join(skillDir, "references", "deckir-v2.md");

function fetchContract() {
  const endpoint = new URL(CONTRACT_URL);
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: endpoint.hostname,
        port: 443,
        path: `${endpoint.pathname}${endpoint.search}`,
        method: "GET",
        timeout: TIMEOUT_MS,
        headers: {
          Accept: "application/json",
          "User-Agent": "codex-tweakslides-skill/1.0",
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          if (!res.statusCode || res.statusCode >= 400) {
            reject(new Error(`Contract endpoint returned ${res.statusCode || "no status"}`));
            return;
          }
          resolve({ status: res.statusCode, body: data });
        });
      },
    );
    req.on("timeout", () => {
      req.destroy(new Error(`Contract request timed out after ${TIMEOUT_MS}ms`));
    });
    req.on("error", reject);
    req.end();
  });
}

async function printFallback(reason) {
  const fallback = await readFile(fallbackPath, "utf8");
  console.error(`Using bundled TweakSlides contract fallback: ${reason}`);
  console.log(
    JSON.stringify(
      {
        source: "bundled-fallback",
        endpoint: CONTRACT_URL,
        fallbackPath,
        instructions: fallback,
      },
      null,
      2,
    ),
  );
}

try {
  const result = await fetchContract();
  const contract = JSON.parse(result.body);
  console.log(
    JSON.stringify(
      {
        source: "production",
        endpoint: CONTRACT_URL,
        status: result.status,
        contract,
      },
      null,
      2,
    ),
  );
} catch (error) {
  await printFallback(error?.message || String(error));
}
