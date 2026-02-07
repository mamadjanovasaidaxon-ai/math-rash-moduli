import { getStore } from "@netlify/blobs";
import { estimateThetaMLE, thetaToScore, thetaToPseudoPercentile } from "../../src/lib/rasch.js";
import { normalizeMathAnswer } from "../../src/lib/scoring.js";

function id() {
  return crypto.randomUUID();
}

function scoreAttempt(responses, cfg) {
  const u = [];
  const b = [];
  let raw = 0;
  let total = 0;

  // Score every key in cfg.answerKey
  for (const itemId of Object.keys(cfg.answerKey)) {
    const key = cfg.answerKey[itemId];
    const ansRaw = responses[itemId];

    let ans = "";
    if (typeof ansRaw === "string") ans = ansRaw.trim();
    else if (ansRaw != null) ans = String(ansRaw).trim();

    // For math items, normalize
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
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.user?.firstName || !body?.user?.lastName || !body?.responses) {
    return new Response(JSON.stringify({ error: "Bad request" }), { status: 400 });
  }

  const store = getStore("msmath");
  const cfg = await store.get("config/current.json", { type: "json" });
  if (!cfg) return new Response(JSON.stringify({ error: "Config not found" }), { status: 500 });

  const scored = scoreAttempt(body.responses, cfg);

  const attemptId = id();
  const attempt = {
    attemptId,
    createdAt: new Date().toISOString(),
    user: { firstName: body.user.firstName, lastName: body.user.lastName },
    responses: body.responses,
    configVersion: cfg.version,
    ...scored
  };

  await store.set(`attempts/${attemptId}.json`, JSON.stringify(attempt), {
    contentType: "application/json"
  });

  return new Response(JSON.stringify({ attemptId }), {
    headers: { "Content-Type": "application/json" }
  });
};
