// NOTE: No top-level await (Netlify/Vite target compatibility)

async function main() {
  function qs(name) {
    const u = new URL(window.location.href);
    return u.searchParams.get(name);
  }

  const id = qs("id");
  if (!id) {
    window.location.href = "/src/pages/index.html";
    return;
  }

  const content = document.getElementById("content");
  const copyBtn = document.getElementById("copyBtn");
  const copyMsg = document.getElementById("copyMsg");

  async function load() {
    const res = await fetch(
      `/.netlify/functions/get-attempt?id=${encodeURIComponent(id)}`
    );
    const data = await res.json();
    if (!res.ok) {
      content.innerHTML = `<div class="small">Xatolik: ${
        data?.error || "topilmadi"
      }</div>`;
      return;
    }

    const rows = [
      ["Result ID", data.attemptId],
      ["Ism Familiya", `${data.user.firstName} ${data.user.lastName}`],
      [
        "Xom natija",
        `${data.rawScore}/${data.totalItems} (≈ ${data.rawPercent.toFixed(1)}%)`,
      ],
      ["Rasch θ", `${data.theta.toFixed(3)}`],
      ["Rasch ball", `${data.raschScore.toFixed(1)}`],
      ["Daraja", data.grade],
      ["Config version", String(data.configVersion)],
    ];

    content.innerHTML = rows
      .map(
        ([k, v]) =>
          `<div class="small"><b>${k}</b></div><div>${v}</div>`
      )
      .join("");
  }

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyMsg.textContent = "Nusxa olindi ✅";
    } catch {
      copyMsg.textContent = "Nusxa olish olmadi (brauzer ruxsat bermadi).";
    }
  });

  await load();
}

main();
