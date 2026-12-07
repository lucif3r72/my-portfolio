/* Home "The Process": a playhead moves through a double diamond; ideas spread out and converge. */
(() => {
  const root = document.getElementById("pd");
  if (!root) return;
  const halves = [...root.querySelectorAll(".pd-half")];
  const phases = [...root.querySelectorAll(".pd-phase")];
  const scrub = root.querySelector(".pd-scrub");
  const head = root.querySelector(".pd-head");
  const group = root.querySelector(".pd-dots");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAMES = ["Discover", "Define", "Design", "Deliver"];

  const dots = Array.from({ length: 22 }, (_, i) => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("class", "pd-dot");
    group.appendChild(line);
    /* a fixed, evenly spread lane and trailing distance for each idea */
    return { line, lane: ((i * 13) % 22) / 10.5 - 1, lag: (i * 7) % 11 };
  });

  let pos = 0, touched = false, visible = false, raf = 0, last = 0, current = -1;

  /* half-height of the diamond at x (0..1200, two diamonds of 600) */
  const spread = (x) => 140 * Math.max(0, 1 - Math.abs((x % 600 || (x ? 600 : 0)) - 300) / 300);

  function render(value) {
    pos = value;
    const x = (value / 1000) * 1200;
    head.setAttribute("x1", x);
    head.setAttribute("x2", x);
    dots.forEach(({ line, lane, lag }) => {
      const dx = Math.max(0, x - lag * 9);
      const y = 150 + lane * spread(dx) * 0.82;
      line.setAttribute("x1", dx);
      line.setAttribute("x2", dx + 0.01);
      line.setAttribute("y1", y);
      line.setAttribute("y2", y);
    });
    const i = Math.min(3, Math.floor(value / 250));
    if (i !== current) {
      current = i;
      halves.forEach((h, n) => h.classList.toggle("pd-on", n === i));
      phases.forEach((p, n) => {
        p.classList.toggle("pd-on", n === i);
        p.querySelector("button").setAttribute("aria-pressed", n === i);
      });
      scrub.setAttribute("aria-valuetext", NAMES[i]);
    }
    scrub.value = value;
  }

  /* glide to the middle of a phase */
  function goTo(i) {
    touched = true;
    cancelAnimationFrame(raf);
    const target = i * 250 + 125;
    if (reduce) return render(target);
    const from = pos, start = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - start) / 550);
      render(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  halves.forEach((h, i) => h.addEventListener("click", () => goTo(i)));
  phases.forEach((p, i) => p.addEventListener("click", () => goTo(i)));
  scrub.addEventListener("input", () => {
    touched = true;
    cancelAnimationFrame(raf);
    render(+scrub.value);
  });

  /* plays on its own, only on screen, until someone takes over */
  function play(t) {
    if (touched || !visible) { last = 0; return; }
    if (last) render((pos + (t - last) * 0.06) % 1000);
    last = t;
    raf = requestAnimationFrame(play);
  }

  render(125);
  if (!reduce) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !touched) { cancelAnimationFrame(raf); raf = requestAnimationFrame(play); }
    }, { threshold: 0.25 }).observe(root);
  }
})();
