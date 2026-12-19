const wall = document.querySelector(".wall");
const tiles = [...wall.children];
const buttons = [...document.querySelectorAll(".f")];
const count = document.querySelector("[data-count]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let turn = 0;

const lead = (n, k) => 1 + (k * Math.ceil(n / k) - n);

function lay(shown) {
  tiles.forEach((t) => {
    t.hidden = !shown.includes(t);
    t.classList.toggle("lead", t === shown[0]);
  });
  for (const k of [4, 3, 2]) wall.style.setProperty(`--l${k}`, lead(shown.length, k));
  count.textContent = `${shown.length} Project${shown.length === 1 ? "" : "s"}`;
}

async function pick(button) {
  if (button.getAttribute("aria-pressed") === "true") return;
  buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  const status = button.dataset.status;
  const shown = tiles.filter((t) => !status || t.dataset.status === status);
  const mine = ++turn;

  if (still.matches) return lay(shown);

  await wall.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in", fill: "forwards" }).finished;
  if (mine !== turn) return;
  lay(shown);
  if (wall.getBoundingClientRect().top < 0) wall.scrollIntoView({ block: "start" });
  wall.getAnimations().forEach((a) => a.cancel());
  shown.forEach((t, i) =>
    t.animate(
      [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
      { duration: 380, delay: i * 50, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
    ),
  );
}

buttons.forEach((b) => b.addEventListener("click", () => pick(b)));
