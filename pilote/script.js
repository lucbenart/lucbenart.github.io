/* ==========================================================
   LUCKY LUC RACING — panorama horizontal (V2)
   ========================================================== */
(function () {
  const piste = document.getElementById("piste");
  const prec = document.getElementById("flechePrec");
  const suiv = document.getElementById("flecheSuiv");
  const barre = document.querySelector("#progression span");
  const liensMenu = [...document.querySelectorAll("#menu nav a")];
  const auDoigt = window.matchMedia("(pointer: coarse)").matches;

  document.getElementById("annee").textContent = new Date().getFullYear();

  // ---------- Position d'un élément dans le panorama ----------
  const positionDe = (el) => el.getBoundingClientRect().left - piste.getBoundingClientRect().left + piste.scrollLeft;
  const crans = () => [...piste.querySelectorAll(".cran")].map((el) => Math.max(0, Math.round(positionDe(el) - parseFloat(getComputedStyle(el).scrollMarginLeft || 0))));
  const maxi = () => piste.scrollWidth - piste.clientWidth;

  // ---------- Défilement doux (ordinateur) ----------
  let cible = piste.scrollLeft, anim = null;
  function glisserVers(x) {
    cible = Math.round(Math.max(0, Math.min(maxi(), x)));
    if (auDoigt) { piste.scrollTo({ left: cible, behavior: "smooth" }); return; }
    if (anim) return;
    const pas = () => {
      const ecart = cible - piste.scrollLeft;
      if (Math.abs(ecart) <= 2) { piste.scrollLeft = cible; anim = null; return; }
      const avant = piste.scrollLeft;
      piste.scrollLeft += Math.sign(ecart) * Math.max(2, Math.abs(ecart) * 0.2);
      if (piste.scrollLeft === avant) { anim = null; return; }
      anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }
  // Une page entière à la fois : on avance (ou recule) d'un écran, en s'arrêtant sur le début
  // de la dernière carte qui tient dans cet écran (jamais de carte coupée)
  function suivant(sens) {
    const x = anim ? cible : piste.scrollLeft, W = piste.clientWidth;
    const liste = crans();
    let dest;
    if (sens > 0) {
      const dansLEcran = liste.filter((p) => p > x + 8 && p <= x + W + 8);
      dest = dansLEcran.length ? Math.max(...dansLEcran) : liste.find((p) => p > x + 8);
    } else {
      const dansLEcran = liste.filter((p) => p < x - 8 && p >= x - W - 8);
      dest = dansLEcran.length ? Math.min(...dansLEcran) : [...liste].reverse().find((p) => p < x - 8);
    }
    glisserVers(dest !== undefined ? dest : (sens > 0 ? maxi() : 0));
  }

  // Molette : un cran = une page entière (ordinateur comme téléphone)
  let moletteLibre = true;
  piste.addEventListener("wheel", (e) => {
    if (document.getElementById("loupe").classList.contains("ouverte")) return;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    e.preventDefault();
    if (!moletteLibre || Math.abs(d) < 4) return;
    moletteLibre = false; suivant(d > 0 ? 1 : -1);
    setTimeout(() => (moletteLibre = true), 650);
  }, { passive: false });

  // Clavier
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("loupe").classList.contains("ouverte")) { if (e.key === "Escape") fermerLoupe(); return; }
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); suivant(1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); suivant(-1); }
    if (e.key === "Home") glisserVers(0);
    if (e.key === "End") glisserVers(maxi());
  });

  prec.addEventListener("click", () => suivant(-1));
  suiv.addEventListener("click", () => suivant(1));

  // Menu et boutons "Découvrir"
  document.querySelectorAll("[data-aller]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    const el = document.getElementById(a.dataset.aller);
    if (el) glisserVers(positionDe(el) - (el.classList.contains("rail") ? 0 : 0));
  }));

  // ---------- Barre de progression, menu actif, flèches ----------
  const sections = [...piste.querySelectorAll("[data-section]")];
  function majInterface() {
    const x = piste.scrollLeft, m = maxi();
    barre.style.width = (m > 0 ? (x / m) * 100 : 0) + "%";
    prec.classList.toggle("cachee", x < 10);
    suiv.classList.toggle("cachee", x > m - 10);
    if (x > 10) suiv.classList.remove("appel");
    const milieu = x + piste.clientWidth * 0.4;
    let active = sections[0].dataset.section;
    sections.forEach((s) => { if (positionDe(s) <= milieu) active = s.dataset.section; });
    liensMenu.forEach((a) => a.classList.toggle("actif", a.dataset.aller === active));
  }
  piste.addEventListener("scroll", majInterface, { passive: true });
  window.addEventListener("resize", majInterface);
  majInterface();

  // Fiches au texte trop long : fondu en bas
  const verifierFiches = () => document.querySelectorAll(".fiche p").forEach((p) => p.classList.toggle("deborde", p.scrollHeight > p.clientHeight + 2 && p.scrollTop + p.clientHeight < p.scrollHeight - 2));
  document.querySelectorAll(".fiche p").forEach((p) => p.addEventListener("scroll", verifierFiches, { passive: true }));
  window.addEventListener("resize", verifierFiches);
  window.addEventListener("load", verifierFiches);
  verifierFiches();

  // ---------- Loupe : photos de la galerie et "Après modifs" ----------
  const loupe = document.getElementById("loupe");
  const loupeImg = loupe.querySelector("img");
  function ouvrirLoupe(src, alt, portrait) {
    loupe.classList.toggle("portrait", !!portrait);
    loupeImg.src = src; loupeImg.alt = alt || ""; loupe.classList.add("ouverte"); loupe.setAttribute("aria-hidden", "false");
  }
  function fermerLoupe() { loupe.classList.remove("ouverte"); loupe.setAttribute("aria-hidden", "true"); }
  document.querySelectorAll(".photo img").forEach((img) => img.addEventListener("click", () => {
    const portrait = img.closest(".photo-portrait") || img.naturalHeight > img.naturalWidth;
    ouvrirLoupe(img.dataset.grand || img.src, img.alt, portrait);
  }));

  // « Après modifs » : la photo d'après se superpose à celle d'avant ; un clic (bouton ou photo) la retire
  document.querySelectorAll(".fiche").forEach((f) => {
    const b = f.querySelector(".btn-apres"), zone = f.querySelector(".fiche-img");
    if (!b || !f.querySelector(".fiche-apres")) return;
    const basculer = () => {
      const vu = f.classList.toggle("apres-visible");
      b.innerHTML = vu ? "<span>‹</span> Avant modifs" : "Après modifs <span>›</span>";
    };
    b.addEventListener("click", basculer);
    zone.addEventListener("click", basculer);
  });
  loupe.addEventListener("click", fermerLoupe);

  // ---------- Avant / après : poignée à glisser ----------
  document.querySelectorAll(".comparateur").forEach((c) => {
    let actif = false;
    const placer = (e) => {
      const r = c.getBoundingClientRect();
      const pos = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      c.style.setProperty("--pos", pos + "%");
    };
    // on attrape la poignée (le reste de la photo laisse glisser le panorama)
    const poignee = c.querySelector(".comp-poignee");
    poignee.addEventListener("pointerdown", (e) => { actif = true; poignee.setPointerCapture(e.pointerId); e.stopPropagation(); });
    poignee.addEventListener("pointermove", (e) => { if (actif) placer(e); });
    ["pointerup", "pointercancel"].forEach((t) => poignee.addEventListener(t, () => (actif = false)));
    // un simple toucher / clic sur la photo place la poignée à cet endroit
    c.addEventListener("click", (e) => { if (!e.target.closest(".comp-poignee")) placer(e); });
  });

  // ---------- Retour exactement à l'endroit quitté (blog, album photo, contact) ----------
  const CLE_POS = "pilote-position";
  const memoriser = () => { try { sessionStorage.setItem(CLE_POS, JSON.stringify({ x: piste.scrollLeft, t: Date.now() })); } catch (e) {} };
  document.querySelectorAll("#contact a, .zr-boutons a").forEach((a) => a.addEventListener("click", memoriser));
  try {
    const p = JSON.parse(sessionStorage.getItem(CLE_POS) || "null");
    if (p && Date.now() - p.t < 3 * 3600 * 1000) {
      const remettre = () => { piste.style.scrollSnapType = "none"; piste.scrollLeft = p.x; cible = p.x; majInterface(); setTimeout(() => (piste.style.scrollSnapType = ""), 300); };
      remettre(); window.addEventListener("load", remettre);
    }
    sessionStorage.removeItem(CLE_POS);
  } catch (e) {}

  // « Contacter Luc » depuis le site de Luc : son formulaire s'ouvre, et on revient ici en le fermant
  const contacter = document.getElementById("contacterLuc");
  if (contacter && document.documentElement.classList.contains("dans-cadre")) {
    contacter.addEventListener("click", (e) => {
      e.preventDefault(); memoriser();
      try { window.parent.postMessage("lucbenart-contact", "*"); } catch (err) {}
    });
  }

  // ---------- Plein écran (seulement hors du site de Luc) ----------
  const btnPE = document.getElementById("btnPleinEcran");
  btnPE.addEventListener("click", () => {
    const d = document, el = d.documentElement;
    if (!d.fullscreenElement && !d.webkitFullscreenElement) {
      (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el);
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d);
    }
  });

  // ---------- Clic droit : message courtois ----------
  const msg = document.getElementById("msgClicDroit");
  let minuteur = null;
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    msg.classList.add("visible");
    clearTimeout(minuteur);
    minuteur = setTimeout(() => msg.classList.remove("visible"), 2200);
  });
  document.addEventListener("dragstart", (e) => { if (e.target.tagName === "IMG") e.preventDefault(); });
})();
