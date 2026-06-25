#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import https from "node:https";

const PROPOSAL_URL = "https://app.tweakslides.com/api/agent/proposals";
const MAX_ATTEMPTS = Number(process.env.TWEAKSLIDES_SUBMIT_ATTEMPTS || 3);
const TIMEOUT_MS = Number(process.env.TWEAKSLIDES_SUBMIT_TIMEOUT_MS || 20000);

const file = process.argv[2];
if (!file) {
  console.error("Usage: submit_proposal.mjs /path/to/deck-or-proposal.json");
  process.exit(2);
}

const raw = await readFile(file, "utf8");
const input = JSON.parse(raw);
const deck = input.deck || input;
const body = {
  sessionId: input.deck ? input.sessionId : undefined,
  kind: input.kind || "create_deck",
  title: input.title || deck.title,
  summary:
    input.summary ||
    `Create ${Array.isArray(deck.slides) ? deck.slides.length : 0} slide deck.`,
  source: input.source || "agent:codex-skill",
  deck,
};
const payload = JSON.stringify(body);
const endpoint = new URL(PROPOSAL_URL);

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function submitOnce() {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: endpoint.hostname,
        port: 443,
        path: `${endpoint.pathname}${endpoint.search}`,
        method: "POST",
        timeout: TIMEOUT_MS,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
          "User-Agent": "codex-tweakslides-skill/1.0",
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          resolve({ status: res.statusCode, body: data });
        });
      },
    );
    req.on("timeout", () => {
      req.destroy(new Error(`Request timed out after ${TIMEOUT_MS}ms`));
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

async function submitWithRetries() {
  let lastError = null;
  const attempts = Math.max(1, MAX_ATTEMPTS);
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      console.error(
        `Submitting TweakSlides proposal to ${endpoint.origin} (attempt ${attempt}/${attempts})`,
      );
      const result = await submitOnce();
      if (!result.status || result.status >= 500) {
        lastError = new Error(
          `Server returned ${result.status || "no status"}: ${result.body}`,
        );
      } else {
        return result;
      }
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts) await wait(400 * attempt);
  }
  throw lastError;
}

let result;
try {
  result = await submitWithRetries();
} catch (error) {
  console.error(
    [
      `Could not submit proposal to ${endpoint.href}.`,
      `Reason: ${error?.code || error?.name || "error"} ${error?.message || error}`,
      "Do not fall back to localhost, staging, files, or import links for production proposals.",
      "If this is Codex sandbox/network blocking, ask the user for network approval and retry the same production command.",
    ].join("\n"),
  );
  process.exit(1);
}

let parsedBody = null;
try {
  parsedBody = JSON.parse(result.body);
} catch {
  parsedBody = null;
}

const reviewUrl = parsedBody?.reviewUrl;
const appUrl = parsedBody?.appUrl;

if (reviewUrl) {
  console.log(`Open this TweakSlides link to approve: ${reviewUrl}`);
} else if (appUrl) {
  console.log(`Open TweakSlides to approve: ${appUrl}`);
}
if (parsedBody?.proposal) {
  console.log(
    `Proposal: ${parsedBody.proposal.title} (${parsedBody.proposal.slideCount} slides, ${parsedBody.proposal.status})`,
  );
}
console.log(JSON.stringify({ ...result, parsedBody, reviewUrl, appUrl }, null, 2));
if (!result.status || result.status >= 400) process.exit(1);
