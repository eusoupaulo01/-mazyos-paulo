document.querySelectorAll("[data-ano]").forEach(e => e.textContent = new Date().getFullYear());

/* ---------- faixa de confiança (marquee) ---------- */
(function trustMarquee() {
  const items = [
    { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>', t: "Previdenciário" },
    { icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>', t: "Trabalhista" },
    { icon: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 9h1M9 13h1M14 9h1M14 13h1"/>', t: "Administrativo" },
    { icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M9 11h3"/>', t: "Cível" },
    { icon: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', t: "São Francisco - MG" },
    { icon: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', t: "Resposta rápida no WhatsApp" }
  ];
  const track = document.getElementById("trustTrack");
  if (!track) return;
  const build = () => items.map(i =>
    '<div class="tm-item"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + i.icon + '</svg></span><span class="t">' + i.t + '</span></div><span class="tm-sep"></span>'
  ).join("");
  track.innerHTML = build() + build();
})();

/* ---------- nav: fundo ao rolar ---------- */
const nav = document.getElementById("nav");
const onNavScroll = () => nav.classList.toggle("scrolled", window.scrollY > 24);
onNavScroll();
window.addEventListener("scroll", onNavScroll, { passive: true });

/* ---------- menu mobile ---------- */
const toggle = document.getElementById("navToggle");
const menu = document.getElementById("mobileMenu");
const closeMenu = () => { menu.classList.remove("open"); nav.classList.remove("menu-open"); document.body.style.overflow = ""; };
toggle?.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  nav.classList.toggle("menu-open", open);
  document.body.style.overflow = open ? "hidden" : "";
});
menu?.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));

/* ---------- reveal ao rolar ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* ---------- escritório: expansão por scroll ---------- */
(function officeExpand() {
  const section = document.getElementById("escritorio");
  const card = document.getElementById("oeCard");
  const bg = document.getElementById("oeBg");
  const tA = document.getElementById("oeTa");
  const tB = document.getElementById("oeTb");
  const hint = document.getElementById("oeHint");
  const bar = document.getElementById("oeBar");
  if (!section || !card) return;

  let mob = window.innerWidth < 768, raf = null;

  function applyProgress(p) {
    const W = window.innerWidth, H = window.innerHeight;
    const iW = mob ? 260 : 300, iH = mob ? 340 : 400;
    const cW = iW + p * (W - iW), cH = iH + p * (H - iH);
    const radius = (1 - p) * 18;
    card.style.width = cW + "px";
    card.style.height = cH + "px";
    card.style.borderRadius = radius + "px";
    card.style.left = ((W - cW) / 2) + "px";
    card.style.top = ((H - cH) / 2) + "px";
    const tx = p * (mob ? 170 : 140);
    tA.style.transform = `translateX(-${tx}vw)`;
    tB.style.transform = `translateX(${tx}vw)`;
    bg.style.opacity = 1 - p;
    hint.style.opacity = p > 0.1 ? 0 : 1;
    bar.style.width = (p * 100) + "%";
  }

  function onScroll() {
    raf = null;
    const scrolled = -section.getBoundingClientRect().top;
    const range = section.offsetHeight - window.innerHeight;
    applyProgress(Math.max(0, Math.min(1, scrolled / range)));
  }

  window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  window.addEventListener("resize", () => { mob = window.innerWidth < 768; onScroll(); });
  onScroll();
})();

/* ---------- efeito 3D (tilt) nos cards de diferenciais ---------- */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(hover:hover)").matches) {
  document.querySelectorAll(".dif-card").forEach(card => {
    card.addEventListener("mouseenter", () => { card.style.transition = "transform .12s ease-out, box-shadow .4s var(--ease), border-color .4s"; });
    card.addEventListener("mousemove", e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transition = ""; card.style.transform = ""; });
  });
}
