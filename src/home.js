const firstNameEl = document.getElementById("firstName");
const lastNameEl = document.getElementById("lastName");
const startBtn = document.getElementById("startBtn");

function saveUser() {
  const firstName = (firstNameEl.value || "").trim();
  const lastName = (lastNameEl.value || "").trim();
  if (!firstName || !lastName) {
    alert("Iltimos, ism va familiyani kiriting.");
    return false;
  }
  localStorage.setItem("ms_user", JSON.stringify({ firstName, lastName }));
  return true;
}

startBtn.addEventListener("click", () => {
  if (!saveUser()) return;
  window.location.href = "/src/pages/test.html";
});
