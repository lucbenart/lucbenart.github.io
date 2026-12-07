// PAGE « WEBMASTER » DE LUCBENART.FR - V1
// (le préchargement d'origine visait des éléments absents de la page : retiré, il provoquait des erreurs en boucle)


// The current slide
var slideOrder = 0;

// Pause between slides in miliseconds
var slidePause = 8000;

// The slides array
var slides = $(".card-decks .card-deck");

$(document).ready(function(){
	nextSlide(slideOrder)
})

function autoSlide(){
	autoSlideTimeout = setTimeout(function() {
		
		// Check if the slideOrder is not bigger
		// than the available amount of slides
		if(slides.length <= slideOrder){
			slideOrder = 0;
		}

		// Give us the next slide
		nextSlide(slideOrder);
		
		
		slideOrder++;
	}, slidePause);
}

function theDelay(index){
	// Maybe a bit dirty but we need to get the exact
	// pause between all the slides and we dont want a
	// point in the variable because of css
	var delay = (0.2 * index)
	var delayClass = parseInt(delay.toString().replace(".", ""));
	
	return "0" + delayClass
}

function nextSlide(deck){
	//	Find the current active deck
	var currentDeck = slides.closest(".deck-active")
	var currentCards = currentDeck.find(".card");
	
	// Find the target deck we want to load in
	var nextDeck = slides.eq(deck);
	
	currentCards.each(function(index){
		var delay = theDelay(index);
		var card =$(this)
		// Remove all the animate.css classess
		card.removeClass().attr('class', 'card');

		
		
		card.addClass("animated flipOutY fast delay-" + delay + "s");
		setTimeout(function(){
			card.find(".card-img-overlay").fadeOut();
			card.find(".card-img").removeAttr('style');
		}, ((delay + 8) * 50))
		
		
	});
	
	//	Animate.css class "fast" is timed for 0.8s
	//	we delay each CARD (not card-deck) intro by 0.2s 
	// so 0.8 + 0.2 = 1s
	//
	// 1 times each card without the first one * 1000
	// = the amount of seconds we have to wait before the new
	// we end this function
	//
	// I didn't remove the 1 because of the explanation
	var timeout = ((1 * (currentCards.length - 1)) * 1000)
	
	setTimeout(function(){
		if(nextDeck.length){
			// Hide the current deck so the new deck
			// gets the right position then clean the
			// current deck
			currentDeck.removeClass("deck-active");
			currentDeck.find(".card").each(function(){
				$(this).removeClass().attr('class', 'card');
			})

			nextDeck.find(".card").each(function(index){
				var delay = theDelay(index);
				
				var card = $(this);
				setTimeout(function(){
					card.find(".card-img-overlay").stop().fadeIn();
					card.find(".card-img").animate({height: '110%', width: '110%'}, {duration:(slidePause / 2), easing: 'swing', queue: false });
			
				}, ((delay + 8) * 10))
				card.addClass("animated flipInY fast delay-" + delay + "s");
			
				
				
				
			})
			nextDeck.addClass("deck-active");
			autoSlide();
		}else{
			// Try to reset the process
			console.error("Card flipper, did not find the target deck. Did you remove it?")
			slideOrder = 0;
			autoSlide();
		}
		
	}, timeout)
}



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
// Clic droit désactivé, avec un message courtois
// ----------------------------------------------------
(function(){
  var msg = document.getElementById('msg-clic-droit'), t;
  document.addEventListener('contextmenu', function(e){
    e.preventDefault();
    msg.classList.add('visible'); clearTimeout(t);
    t = setTimeout(function(){ msg.classList.remove('visible'); }, 2600);
  });
})();
