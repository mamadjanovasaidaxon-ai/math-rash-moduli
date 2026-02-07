import { getStore } from "@netlify/blobs";
import { estimateThetaMLE, thetaToScore, thetaToPseudoPercentile } from "../../src/lib/rasch.js";
import { normalizeMathAnswer } from "../../src/lib/scoring.js";

function scoreAttempt(responses, cfg) {
  const u = [];
  const b = [];
  let raw = 0;
  let total = 0;

  for (const itemId of Object.keys(cfg.answerKey)) {
    const key = cfg.answerKey[itemId];
    const ansRaw = responses[itemId];

    let ans = "";
    if (typeof ansRaw === "string") ans = ansRaw.trim();
    else if (ansRaw != null) ans = String(ansRaw).trim();

    const isMath = /\d+[ab]$/.test(itemId);
    const correct = isMath
      ? normalizeMathAnswer(ans) === normalizeMathAnswer(key)
      : ans === key;

    const ui = correct ? 1 : 0;
    u.push(ui);
    b.push(cfg.b[itemId] ?? 0);
    raw += ui;
    total += 1;
  }

  const theta = estimateThetaMLE(u, b);
  const raschScore = thetaToScore(theta);
  const pseudoPct = thetaToPseudoPercentile(theta);

  let grade = "Sertifikat yo‘q";
  if (pseudoPct >= cfg.gradeCuts.A) grade = "A";
  else if (pseudoPct >= cfg.gradeCuts.B) grade = "B";
  else if (pseudoPct >= cfg.gradeCuts.C) grade = "C";

  return {
    rawScore: raw,
    totalItems: total,
    rawPercent: (raw / total) * 100,
    theta,
    raschScore,
    pseudoPercentile: pseudoPct,
    grade
  };
}

export default async (req) => {
  const url = new URL(req.url);
  const attemptId = url.searchParams.get("id");
  if (!attemptId) return new Response(JSON.stringify({ error: "Missing id" }), { status: 400 });

  const store = getStore("msmath");
  const attemptKey = `attempts/${attemptId}.json`;
  let attempt = await store.get(attemptKey, { type: "json" });

  if (!attempt) return new Response(JSON.stringify({ error: "Attempt not found" }), { status: 404 });

  const cfg = await store.get("config/current.json", { type: "json" });
  if (!cfg) return new Response(JSON.stringify({ error: "Config not found" }), { status: 500 });

  // Re-score if config updated (ball can change)
  if ((attempt.configVersion ?? 0) !== cfg.version) {
    const rescored = scoreAttempt(attempt.responses, cfg);
    attempt = {
      ...attempt,
      configVersion: cfg.version,
      ...rescored,
      rescoredAt: new Date().toISOString()
    };
    await store.set(attemptKey, JSON.stringify(attempt), { contentType: "application/json" });
  }

  return new Response(JSON.stringify(attempt), {
    headers: { "Content-Type": "application/json" }
  });
};
