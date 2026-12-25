// Light, dark or like the device. The choice is kept in the browser.
const darkDevice = matchMedia("(prefers-color-scheme: dark)");

function savedColorMode() {
  const saved = localStorage.getItem("color-mode");
  return saved === "light" || saved === "dark" ? saved : "system";
}

function showColorMode() {
  const saved = savedColorMode();
  const dark = saved === "dark" || (saved === "system" && darkDevice.matches);
  document.documentElement.dataset.bsTheme = dark ? "dark" : "light";
  for (const input of document.querySelectorAll("[name=color-mode]")) input.checked = input.value === saved;
}

function setColorMode(mode) {
  if (mode === "system") localStorage.removeItem("color-mode");
  else localStorage.setItem("color-mode", mode);
  showColorMode();
}

darkDevice.addEventListener("change", showColorMode);
showColorMode();
