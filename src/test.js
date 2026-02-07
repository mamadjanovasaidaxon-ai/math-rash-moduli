import { buildItemList, emptyResponses } from "./lib/scoring.js";

// NOTE: No top-level await (Netlify/Vite target compatibility)
async function main() {
  const whoEl = document.getElementById("who");
  const progressEl = document.getElementById("progress");
  const imgEl = document.getElementById("qimg");

  const mcqBlock = document.getElementById("mcqBlock");
  const choicesEl = document.getElementById("choices");

  const mathBlock = document.getElementById("mathBlock");
  const mathA = document.getElementById("mathA");
  const mathB = document.getElementById("mathB");

  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const finishBtn = document.getElementById("finishBtn");
  const hintEl = document.getElementById("hint");

  const user = JSON.parse(localStorage.getItem("ms_user") || "null");
  if (!user) {
    window.location.href = "/src/pages/index.html";
    return;
  }
  whoEl.textContent = `${user.firstName} ${user.lastName}`;

  const qjson = await fetch("/questions.json").then((r) => r.json());
  const items = buildItemList(qjson);
  let idx = 0;
  const responses = emptyResponses(items);

  const mcqOptions = qjson.mcqOptions || ["A", "B", "C", "D", "E", "F"]; // supports 'F' if needed

  function show() {
    const item = items[idx];
    progressEl.textContent = `${idx + 1}/${items.length}`;
    imgEl.src = `/questions/${item.image}`;

    if (item.kind === "mcq") {
      mcqBlock.style.display = "";
      mathBlock.style.display = "none";
      renderMCQ(item.id);
      hintEl.textContent = "1–35: variantli savollar.";
    } else {
      mcqBlock.style.display = "none";
      mathBlock.style.display = "";
      renderMath(item.qNo);
      hintEl.textContent = "36–45: a) va b) uchun Math keyboard bor.";
    }

    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === items.length - 1;
  }

  function renderMCQ(id) {
    choicesEl.innerHTML = "";
    const current = responses[id] ?? null;

    for (const opt of mcqOptions) {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "mcq";
      radio.value = opt;
      radio.checked = current === opt;
      radio.addEventListener("change", () => {
        responses[id] = opt;
      });
      label.appendChild(radio);
      label.appendChild(document.createTextNode(opt));
      choicesEl.appendChild(label);
    }
  }

  function renderMath(qNo) {
    const ida = `${qNo}a`;
    const idb = `${qNo}b`;

    mathA.value = responses[ida] ?? "";
    mathB.value = responses[idb] ?? "";

    mathA.oninput = () => {
      responses[ida] = mathA.value;
    };
    mathB.oninput = () => {
      responses[idb] = mathB.value;
    };
  }

  prevBtn.addEventListener("click", () => {
    if (idx > 0) {
      idx--;
      show();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (idx < items.length - 1) {
      idx++;
      show();
    }
  });

  finishBtn.addEventListener("click", async () => {
    const answered = Object.values(responses).filter(
      (v) => v !== null && String(v).trim() !== ""
    ).length;
    if (answered < 5) {
      alert("Kamida bir nechta savolga javob bering.");
      return;
    }

    const payload = { user, responses };

    finishBtn.disabled = true;
    finishBtn.textContent = "Yuborilmoqda...";

    try {
      const res = await fetch("/.netlify/functions/submit-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Server error");
      window.location.href = `/src/pages/result.html?id=${encodeURIComponent(
        data.attemptId
      )}`;
    } catch (e) {
      alert("Xatolik: " + e.message);
      finishBtn.disabled = false;
      finishBtn.textContent = "Yakunlash";
    }
  });

  show();
}

main();
