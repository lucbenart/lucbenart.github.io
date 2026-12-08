document.addEventListener("DOMContentLoaded", () => {
  // ----------------------------------------------------
  // 1. BOUTON PLEIN ÉCRAN (FULLSCREEN)
  // ----------------------------------------------------
  const fullscreenBtn = document.getElementById("btn-toggle-fullscreen");
  const iconExpand = fullscreenBtn ? fullscreenBtn.querySelector(".icon-expand") : null;
  const iconCompress = fullscreenBtn ? fullscreenBtn.querySelector(".icon-compress") : null;

  function updateFullscreenIcons() {
    const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (iconExpand && iconCompress) {
      iconExpand.style.display = isFullscreen ? "none" : "block";
      iconCompress.style.display = isFullscreen ? "block" : "none";
    }
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        // Entrer en plein écran
        const docEl = document.documentElement;
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) { /* Safari */
          docEl.webkitRequestFullscreen();
        }
      } else {
        // Quitter le plein écran
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) { /* Safari */
          document.webkitExitFullscreen();
        }
      }
    });

    // Écouter les changements d'état du plein écran (ex: touche F11 ou Échap)
    document.addEventListener("fullscreenchange", updateFullscreenIcons);
    document.addEventListener("webkitfullscreenchange", updateFullscreenIcons);
  }

  // ----------------------------------------------------
  // 3. DIAPORAMA À L'HORIZONTALE (téléphone couché)
  // ----------------------------------------------------
  construireDiapo();

  // ----------------------------------------------------
  // 2. CLIC DROIT : message courtois à la place du menu
  // ----------------------------------------------------
  const msg = document.getElementById("msgClicDroit");
  let minuteur = null;
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (!msg) return;
    msg.classList.add("visible");
    clearTimeout(minuteur);
    minuteur = setTimeout(() => msg.classList.remove("visible"), 2200);
  });
});


// *********** FENÊTRES "APRÈS MODIFS" (sans bibliothèque externe)
(function () {
  let fond = null, ouverte = null;
  function ouvrir(m) {
    if (!m) return;
    if (ouverte) fermer();
    fond = document.createElement("div");
    fond.className = "modal-backdrop in";
    document.body.appendChild(fond);
    document.body.classList.add("modal-open");
    m.style.display = "block";
    const d = m.querySelector(".modal-dialog");
    if (d) {
      d.classList.remove("anim-bounce", "anim-flash");
      void d.offsetWidth;
      d.classList.add(m.dataset.easein === "flash" ? "anim-flash" : "anim-bounce");
    }
    m.classList.add("in");
    m.setAttribute("aria-hidden", "false");
    ouverte = m;
  }
  function fermer() {
    if (!ouverte) return;
    ouverte.classList.remove("in");
    ouverte.style.display = "none";
    ouverte.setAttribute("aria-hidden", "true");
    ouverte = null;
    if (fond) { fond.remove(); fond = null; }
    document.body.classList.remove("modal-open");
  }
  document.addEventListener("click", (e) => {
    const lien = e.target.closest('[data-toggle="modal"]');
    if (lien) {
      e.preventDefault();
      ouvrir(document.getElementById((lien.getAttribute("href") || "").replace("#", "")));
      return;
    }
    if (!ouverte) return;
    if (e.target.closest('[data-dismiss="modal"]') || e.target === ouverte) fermer();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
})();


// *********** COEURS DU PIED DE PAGE (sans bibliothèque externe)
function rnd(m, n) { return Math.floor(Math.random() * (n - m + 1)) + m; }
document.querySelectorAll(".particletext.hearts").forEach((el) => {
  const nb = (el.offsetWidth / 50) * 5;
  for (let i = 0; i <= nb; i++) {
    const t = rnd(60, 120) / 10;
    const s = document.createElement("span");
    s.className = "particle";
    s.style.cssText = "top:" + rnd(20, 80) + "%;left:" + rnd(0, 95) + "%;width:" + t + "px;height:" + t + "px;animation-delay:" + rnd(0, 30) / 10 + "s;";
    el.appendChild(s);
  }
});


// *********** DIAPORAMA À L'HORIZONTALE (V4)
// Sur téléphone couché : une page par écran, glisser gauche / droite.
function construireDiapo() {
  const mq = window.matchMedia("(orientation: landscape) and (max-height: 500px)");
  // Si on tourne le téléphone, on recharge pour reconstruire la bonne mise en page
  const recharger = () => location.reload();
  if (mq.addEventListener) mq.addEventListener("change", recharger); else mq.addListener(recharger);
  if (!mq.matches) return;

  const diapo = document.createElement("div");
  diapo.id = "diapo";
  const page = (classe) => {
    const s = document.createElement("section");
    s.className = "diapo-page " + classe;
    diapo.appendChild(s);
    return s;
  };

  // 1. La couverture
  const couv = document.querySelector(".main-container");
  if (couv) page("diapo-couv").appendChild(couv);

  // 2. Une page par carte, avec le nom de la moto au-dessus
  document.querySelectorAll(".shell").forEach((shell) => {
    let t = shell.previousElementSibling;
    while (t && t.id !== "technique") t = t.previousElementSibling;
    const titre = t ? t.querySelector("h1").innerText.replace(/\s*\n\s*/g, " — ") : "";
    shell.querySelectorAll(".wsk-cp-product").forEach((carte) => {
      const s = page("diapo-carte");
      const p = document.createElement("p");
      p.className = "diapo-moto";
      p.textContent = titre;
      s.appendChild(p);
      s.appendChild(carte);
    });
    if (t) t.remove();
    shell.remove();
  });

  // 3. La dernière page : blog, album photo, pied de page
  const fin = page("diapo-fin");
  document.querySelectorAll(".container-products").forEach((e) => fin.appendChild(e));
  document.querySelectorAll(".main-title--2, body > br").forEach((e) => e.remove());

  // Les fenêtres "APRÈS MODIFS" doivent rester au premier plan
  diapo.querySelectorAll(".modal").forEach((m) => document.body.appendChild(m));

  document.body.appendChild(diapo);
  document.documentElement.classList.add("mode-diapo");

  // Flèches + compteur
  const prec = document.createElement("button");
  prec.id = "diapoPrec"; prec.className = "diapo-fleche"; prec.innerHTML = "&#8249;";
  prec.setAttribute("aria-label", "Page précédente");
  const suiv = document.createElement("button");
  suiv.id = "diapoSuiv"; suiv.className = "diapo-fleche appel"; suiv.innerHTML = "&#8250;";
  suiv.setAttribute("aria-label", "Page suivante");
  const compteur = document.createElement("div");
  compteur.id = "diapoCompteur";
  document.body.append(prec, suiv, compteur);

  const pages = diapo.children.length;
  const courante = () => Math.round(diapo.scrollLeft / diapo.clientWidth);
  const aller = (n) => {
    n = Math.max(0, Math.min(pages - 1, n));
    diapo.scrollTo({ left: n * diapo.clientWidth, behavior: "smooth" });
  };
  const majInterface = () => {
    const n = courante();
    prec.classList.toggle("cachee", n === 0);
    suiv.classList.toggle("cachee", n === pages - 1);
    if (n > 0) suiv.classList.remove("appel");
    compteur.textContent = n === 0 ? "" : (n + " / " + (pages - 1));
  };
  prec.addEventListener("click", () => aller(courante() - 1));
  suiv.addEventListener("click", () => aller(courante() + 1));
  diapo.addEventListener("scroll", majInterface, { passive: true });

  // Ordinateur (aperçu) : flèches du clavier et molette de la souris
  document.addEventListener("keydown", (e) => {
    if (document.querySelector(".modal.in")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); aller(courante() + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); aller(courante() - 1); }
  });
  let molettePause = false;
  diapo.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // glissement horizontal : natif
    e.preventDefault();
    if (molettePause || Math.abs(e.deltaY) < 8) return;
    molettePause = true;
    aller(courante() + (e.deltaY > 0 ? 1 : -1));
    setTimeout(() => (molettePause = false), 600);
  }, { passive: false });

  majInterface();
}
