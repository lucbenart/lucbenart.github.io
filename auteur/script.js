// PAGE « AUTEUR » DE LUCBENART.FR - V1

document.addEventListener("DOMContentLoaded", () => {
  // ----------------------------------------------------
  // 2. BOUTON PLEIN ÉCRAN (FULLSCREEN)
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
});


// ----------------------------------------------------
// Cœurs qui s'envolent au-dessus du ❤ du bas de page (même effet qu'avant, sans jQuery)
// ----------------------------------------------------
(function(){
  var rnd = function(m, n){ return Math.floor(Math.random() * (n - m + 1)) + m; };
  document.querySelectorAll('.particletext.hearts').forEach(function(el){
    var n = (el.offsetWidth / 50) * 5;
    for (var i = 0; i <= n; i++){
      var s = rnd(60, 120) / 10, p = document.createElement('span');
      p.className = 'particle';
      p.style.cssText = 'top:' + rnd(20, 80) + '%;left:' + rnd(0, 95) + '%;width:' + s + 'px;height:' + s + 'px;animation-delay:' + (rnd(0, 30) / 10) + 's;';
      el.appendChild(p);
    }
  });
})();

// ----------------------------------------------------
// Clic droit désactivé, avec un message courtois
// ----------------------------------------------------
(function(){
  var msg = document.getElementById('msg-clic-droit'), t;
  document.addEventListener('contextmenu', function(e){
    e.preventDefault(); msg.classList.add('visible'); clearTimeout(t);
    t = setTimeout(function(){ msg.classList.remove('visible'); }, 2600);
  });
})();
