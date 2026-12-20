const wall = document.querySelector(".wall");
const tiles = [...wall.children];
const buttons = [...document.querySelectorAll(".f")];
const count = document.querySelector("[data-count]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let turn = 0;

const want = (s, k) => (k === 4 ? s : k === 3 ? (s >= 3 ? 2 : 1) : s >= 2 ? 2 : 1);

function pack(prefs, k) {
  const fill = [];
  const row = [];
  const out = prefs.map((p) => {
    const s = want(p, k);
    let r = fill.findIndex((f) => f + s <= k);
    if (r < 0) r = fill.push(0) - 1;
    fill[r] += s;
    row.push(r);
    return s;
  });
  fill.forEach((f, r) => {
    if (f < k) out[row.lastIndexOf(r)] += k - f;
  });
  return out;
}

function lay(shown) {
  tiles.forEach((t) => (t.hidden = !shown.includes(t)));
  wall.toggleAttribute("data-free", shown.length === tiles.length && tiles.every((t) => t.style.getPropertyValue("--px")));
  for (const k of [4, 3, 2]) {
    const spans = pack(shown.map((t) => Number(t.dataset.span)), k);
    shown.forEach((t, i) => t.style.setProperty(`--s${k}`, spans[i]));
  }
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
