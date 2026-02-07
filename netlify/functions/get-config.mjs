import { getStore } from "@netlify/blobs";

function defaultConfig() {
  return {
  "version": 1,
  "answerKey": {
    "1": "B",
    "2": "B",
    "3": "A",
    "4": "C",
    "5": "B",
    "6": "D",
    "7": "C",
    "8": "A",
    "9": "C",
    "10": "C",
    "11": "A",
    "12": "C",
    "13": "D",
    "14": "B",
    "15": "C",
    "16": "B",
    "17": "A",
    "18": "D",
    "19": "B",
    "20": "C",
    "21": "A",
    "22": "C",
    "23": "A",
    "24": "D",
    "25": "A",
    "26": "D",
    "27": "C",
    "28": "D",
    "29": "D",
    "30": "C",
    "31": "B",
    "32": "A",
    "33": "A",
    "34": "F",
    "35": "D",
    "36a": "2",
    "36b": "6+2\\sqrt{2}",
    "37a": "3",
    "37b": "3\\pi",
    "38a": "4\\sqrt{37}",
    "38b": "64",
    "39a": "2",
    "39b": "3",
    "40a": "2\\sqrt{2}",
    "40b": "\\frac{\\pi}{2}+\\frac{\\pi^2}{4}",
    "41a": "\\sqrt{41}",
    "41b": "20",
    "42a": "\\sqrt{13}",
    "42b": "6",
    "43a": "\\frac{7}{3}",
    "43b": "28",
    "44a": "20",
    "44b": "416",
    "45a": "96",
    "45b": "40"
  },
  "b": {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0,
    "6": 0,
    "7": 0,
    "8": 0,
    "9": 0,
    "10": 0,
    "11": 0,
    "12": 0,
    "13": 0,
    "14": 0,
    "15": 0,
    "16": 0,
    "17": 0,
    "18": 0,
    "19": 0,
    "20": 0,
    "21": 0,
    "22": 0,
    "23": 0,
    "24": 0,
    "25": 0,
    "26": 0,
    "27": 0,
    "28": 0,
    "29": 0,
    "30": 0,
    "31": 0,
    "32": 0,
    "33": 0,
    "34": 0,
    "35": 0,
    "36a": 0,
    "36b": 0,
    "37a": 0,
    "37b": 0,
    "38a": 0,
    "38b": 0,
    "39a": 0,
    "39b": 0,
    "40a": 0,
    "40b": 0,
    "41a": 0,
    "41b": 0,
    "42a": 0,
    "42b": 0,
    "43a": 0,
    "43b": 0,
    "44a": 0,
    "44b": 0,
    "45a": 0,
    "45b": 0
  },
  "gradeCuts": {
    "A": 85,
    "B": 70,
    "C": 55
  }
};
}

export default async () => {
  const store = getStore("msmath");
  const key = "config/current.json";

  let cfg = await store.get(key, { type: "json" });
  if (!cfg) {
    cfg = defaultConfig();
    await store.set(key, JSON.stringify(cfg), { contentType: "application/json" });
  }

  return new Response(JSON.stringify(cfg), {
    headers: { "Content-Type": "application/json" }
  });
};
