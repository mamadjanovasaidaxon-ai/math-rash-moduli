export function buildItemList(qjson) {
  const items = [];
  for (let q = 1; q <= qjson.mcqCount; q++) {
    items.push({ kind: "mcq", qNo: q, id: String(q), image: qjson.images[String(q)] });
  }
  for (let q = qjson.mathFrom; q <= qjson.mathTo; q++) {
    items.push({ kind: "math", qNo: q, id: String(q), image: qjson.images[String(q)] });
  }
  return items;
}

export function emptyResponses(items) {
  const r = {};
  for (const it of items) {
    if (it.kind === "mcq") {
      r[it.id] = null;
    } else {
      r[`${it.qNo}a`] = null;
      r[`${it.qNo}b`] = null;
    }
  }
  return r;
}

export function normalizeMathAnswer(value) {
  if (value == null) return "";
  let s = String(value).trim();
  // If MathLive provides LaTeX, strip spaces and \left/\right
  s = s.replace(/\s+/g, "");
  s = s.replace(/\\left/g, "").replace(/\\right/g, "");
  // Some users might type plain text "1"
  return s;
}
