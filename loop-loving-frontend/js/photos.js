/* Real product photographs (lossless WebP, original pixels; only screenshot border strips removed). */
const IMG = {
  bow: "images/bow.webp",
  turtle: "images/turtle.webp",
  bear: "images/bear.webp",
  loop: "images/loop.webp",
  pouch: "images/pouch.webp",
  smiley: "images/smiley.webp",
  daisy: "images/daisy.webp",
  lion: "images/lion.webp",
  shubh: "images/shubh.webp",
  labh: "images/labh.webp",
  kyellow: "images/kyellow.webp",
  kwinter: "images/kwinter.webp",
  kpeacock: "images/kpeacock.webp",
  kgreen: "images/kgreen.webp",
  kred: "images/kred.webp",
  gturtle: "images/gturtle.webp",
  evileye: "images/evileye.webp",
  football: "images/football.webp",
  girly: "images/girly.webp",
  lemons: "images/lemons.webp",
};
/* m: 's' = solid fill (white studio backdrop), 'b' = blurred-photo fill (coloured/textured backdrop) */
const PHM = {
  bow: { m: "s", c: "#fefefe" },
  turtle: { m: "s", c: "#fccae3" },
  bear: { m: "s", c: "#fefefe" },
  loop: { m: "s", c: "#fefefe" },
  pouch: { m: "b", c: "#a0bae3" },
  smiley: { m: "s", c: "#fefefe" },
  daisy: { m: "s", c: "#b7defd" },
  lion: { m: "s", c: "#fefefe" },
  shubh: { m: "s", c: "#fefefe" },
  labh: { m: "s", c: "#fefefe" },
  kyellow: { m: "b", c: "#6c0101" },
  kwinter: { m: "b", c: "#6b071b" },
  kpeacock: { m: "s", c: "#fefefe" },
  kgreen: { m: "s", c: "#fefefe" },
  kred: { m: "b", c: "#c1e4fb" },
  gturtle: { m: "s", c: "#fefefe" },
  evileye: { m: "s", c: "#fefefe" },
  football: { m: "s", c: "#fefefe" },
  girly: { m: "s", c: "#fefefe" },
  lemons: { m: "s", c: "#fefefe" },
};
/* images are attached after render so the big data strings aren't re-parsed on every filter change */
(() => {
  const h = (e) => {
      if (e.dataset && e.dataset.k && !e.getAttribute("src"))
        e.src = IMG[e.dataset.k];
    },
    scan = (n) => {
      if (n.nodeType != 1) return;
      h(n);
      n.querySelectorAll && n.querySelectorAll("img[data-k]").forEach(h);
    };
  new MutationObserver((ms) =>
    ms.forEach((m) => m.addedNodes.forEach(scan)),
  ).observe(document.documentElement, { childList: true, subtree: true });
})();
