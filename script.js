const slides = [...document.querySelectorAll(".slide")];
const dotsWrap = document.getElementById("dots");
const prevButton = document.getElementById("prev-button");
const nextButton = document.getElementById("next-button");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const surpriseButton = document.getElementById("surprise-button");
const iranDetailPanel = document.getElementById("iran-detail-panel");
const kiteStory = document.getElementById("kite-story");
const quizPrompt = document.getElementById("quiz-prompt");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const quizScore = document.getElementById("quiz-score");
const quizActions = document.getElementById("quiz-actions");
const quizConfetti = document.getElementById("quiz-confetti");
const mediaFeatureImage = document.getElementById("media-feature-image");
const mediaFeatureAudioPanel = document.getElementById("media-feature-audio-panel");
const mediaFeatureAudio = document.getElementById("media-feature-audio");
const mediaAudioStageTitle = document.getElementById("media-audio-stage-title");
const mediaAudioStageCopy = document.getElementById("media-audio-stage-copy");
const mediaAudioIcon = document.getElementById("media-audio-icon");
const mediaFeatureCaption = document.getElementById("media-feature-caption");
const mediaImageCount = document.getElementById("media-image-count");
const mediaCredits = document.getElementById("media-credits");
const mediaPrevImage = document.getElementById("media-prev-image");
const mediaNextImage = document.getElementById("media-next-image");
const mediaAutoplayToggle = document.getElementById("media-autoplay-toggle");
const mediaFullscreenToggle = document.getElementById("media-fullscreen-toggle");
const mediaSoundtrack = document.getElementById("media-soundtrack");
const deck = document.querySelector(".deck");
const mediaSlideIndex = 5;
const mediaStage = document.querySelector(".feature-photo-stage");

let currentSlide = 0;
let quizIndex = 0;
let score = 0;
let selectedMediaIndex = 0;
let quizRoundFailed = false;
let mediaAutoplayTimer = null;
let mediaAutoplayEnabled = true;
let currentSoundtrackCountry = "";
let mediaSoundtrackFadeToken = 0;

const mediaSlides = mediaStory.filter((item) => item.type === "image");
const mediaSoundtracksByCountry = new Map(
  mediaStory.filter((item) => item.type === "audio").map((item) => [item.country, item]),
);
const mediaCountryGroups = new Map();
const mediaSoundtrackDurations = new Map();

mediaSlides.forEach((item, index) => {
  if (!mediaCountryGroups.has(item.country)) {
    mediaCountryGroups.set(item.country, []);
  }
  mediaCountryGroups.get(item.country).push(index);
});

const quizQuestions = [
  {
    prompt: "Mohenjo-daro, one of the world's earliest planned cities, is in which country?",
    answer: "Pakistan",
    options: ["Pakistan", "Iran", "Afghanistan"],
  },
  {
    prompt: "Which country in this deck is linked with the bridges and palace architecture of Isfahan?",
    answer: "Iran",
    options: ["Afghanistan", "Pakistan", "Iran"],
  },
  {
    prompt: "The Kabul River and Bamyan Valley were used in this deck to represent which country?",
    answer: "Afghanistan",
    options: ["Iran", "Afghanistan", "Pakistan"],
  },
  {
    prompt: "Which country in this deck is especially known for colorful truck art?",
    answer: "Pakistan",
    options: ["Pakistan", "Iran", "Afghanistan"],
  },
  {
    prompt: "Nowruz, a spring new year celebration, is most strongly connected with which country in this deck?",
    answer: "Iran",
    options: ["Pakistan", "Afghanistan", "Iran"],
  },
  {
    prompt: "Which country in this deck is described as a Silk Road crossroads with kite-flying and carpet traditions?",
    answer: "Afghanistan",
    options: ["Afghanistan", "Pakistan", "Iran"],
  },
];

const kiteStories = {
  blue: {
    title: "Blue Kite",
    text: "Kite flying can turn open skies into a colorful playground and a shared community memory.",
  },
  gold: {
    title: "Gold Kite",
    text: "Handcraft traditions in Afghanistan include textiles, embroidery, and richly patterned carpets.",
  },
  rose: {
    title: "Rose Kite",
    text: "Poetry, storytelling, and song help keep family histories and local traditions alive.",
  },
};

if (!Array.isArray(mediaStory) || !Array.isArray(mediaCreditsList)) {
  throw new Error("media-config.js failed to load correctly.");
}

function buildDots() {
  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dotsWrap.append(dot);
  });
}

function showSlide(index) {
  const previousSlide = currentSlide;
  currentSlide = (index + slides.length) % slides.length;

  mediaFeatureAudio.pause();

  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === currentSlide);
  });

  [...dotsWrap.children].forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === currentSlide);
  });

  const prevSlide = slides[(currentSlide - 1 + slides.length) % slides.length];
  const nextSlide = slides[(currentSlide + 1) % slides.length];
  const prevTitle = prevSlide.querySelector("h2")?.textContent || "Previous";
  const nextTitle = nextSlide.querySelector("h2")?.textContent || "Next";
  prevButton.textContent = `Previous: ${prevTitle}`;
  nextButton.textContent = `Next: ${nextTitle}`;

  const progress = ((currentSlide + 1) / slides.length) * 100;
  progressFill.style.width = `${progress}%`;
  progressText.textContent = `${currentSlide + 1} / ${slides.length}`;

  if (deck) {
    deck.scrollTop = 0;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (currentSlide === mediaSlideIndex && previousSlide !== mediaSlideIndex) {
    startMediaExperience();
  } else if (currentSlide !== mediaSlideIndex && previousSlide === mediaSlideIndex) {
    stopMediaExperience();
  }
}

function loadQuizQuestion() {
  const question = quizQuestions[quizIndex];
  quizPrompt.textContent = question.prompt;
  quizOptions.innerHTML = "";
  quizActions.innerHTML = "";
  quizFeedback.textContent = "Choose an answer to begin.";
  clearConfetti();

  question.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    button.textContent = option;

    button.addEventListener("click", () => {
      const isCorrect = option === question.answer;
      [...quizOptions.children].forEach((child) => {
        child.disabled = true;
        if (child.textContent === question.answer) {
          child.classList.add("is-correct");
        }
        if (child.textContent === option && !isCorrect) {
          child.classList.add("is-wrong");
        }
      });

      if (isCorrect) {
        score += 1;
        quizFeedback.textContent = "Correct. Nice work, explorer.";
        quizScore.textContent = `Score: ${score}`;

        const isLastQuestion = quizIndex === quizQuestions.length - 1;
        if (isLastQuestion) {
          celebratePerfectRound();
          return;
        }

        window.setTimeout(() => {
          quizIndex += 1;
          loadQuizQuestion();
        }, 1400);
      } else {
        quizRoundFailed = true;
        quizFeedback.textContent = `Not quite. The correct answer is ${question.answer}.`;
        quizScore.textContent = `Score: ${score}`;
        showRetryButton("Try Again");
      }
    });

    quizOptions.append(button);
  });
}

function resetQuizRound() {
  quizIndex = 0;
  score = 0;
  quizRoundFailed = false;
  quizScore.textContent = "Score: 0";
  loadQuizQuestion();
}

function showRetryButton(label) {
  quizActions.innerHTML = "";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiz-retry-button";
  button.textContent = label;
  button.addEventListener("click", resetQuizRound);
  quizActions.append(button);
}

function clearConfetti() {
  quizConfetti.innerHTML = "";
}

function celebratePerfectRound() {
  quizRoundFailed = false;
  quizFeedback.textContent = "Perfect score. You matched every clue.";
  quizScore.textContent = `Score: ${score}`;
  quizActions.innerHTML = "";

  const colors = ["#de6b48", "#1f7a8c", "#f2b134", "#7bc96f", "#ff7aa2", "#5a7dff"];
  clearConfetti();

  for (let index = 0; index < 28; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    piece.style.animationDuration = `${3 + Math.random() * 1.5}s`;
    piece.style.transform = `translateY(-12px) rotate(${Math.random() * 360}deg)`;
    quizConfetti.append(piece);
  }

  showRetryButton("Play Again");
  window.setTimeout(clearConfetti, 4200);
}

function renderMediaSlide(index) {
  const item = mediaSlides[index];
  selectedMediaIndex = index;

  mediaFeatureImage.classList.remove("is-active");
  mediaFeatureImage.classList.add("is-fading");
  mediaFeatureAudioPanel.classList.remove("is-active");
  mediaFeatureAudio.pause();
  mediaFeatureAudio.removeAttribute("src");

  mediaFeatureImage.onload = () => {
    mediaFeatureImage.classList.add("is-active");
    window.requestAnimationFrame(() => {
      mediaFeatureImage.classList.remove("is-fading");
    });
  };
  mediaFeatureImage.src = item.src;
  mediaFeatureImage.alt = item.alt;
  mediaFeatureImage.onerror = null;
  if (mediaFeatureImage.complete) {
    mediaFeatureImage.onload?.(new Event("load"));
  }

  mediaFeatureCaption.textContent = `${item.country}: ${item.title}. ${item.caption}`;
  mediaImageCount.textContent = `${index + 1} / ${mediaSlides.length}`;

  if (currentSlide === mediaSlideIndex) {
    syncMediaSoundtrackForCountry(item.country);
    scheduleMediaAutoplay();
  }
}

function stepMediaStory(direction) {
  const nextIndex = (selectedMediaIndex + direction + mediaSlides.length) % mediaSlides.length;
  renderMediaSlide(nextIndex);
}

function getMediaGroupForIndex(index) {
  const item = mediaSlides[index];
  const indexes = mediaCountryGroups.get(item.country) || [index];
  return {
    country: item.country,
    indexes,
  };
}

function getMediaAutoplayDelay(index) {
  const group = getMediaGroupForIndex(index);
  const soundtrackDurationSeconds = mediaSoundtrackDurations.get(group.country) || 0;

  if (!soundtrackDurationSeconds) {
    return 5000;
  }

  const delay = (soundtrackDurationSeconds * 1000) / Math.max(group.indexes.length, 1);
  return Math.min(9000, Math.max(3200, delay));
}

function scheduleMediaAutoplay() {
  stopMediaAutoplay();

  if (!mediaAutoplayEnabled || currentSlide !== mediaSlideIndex) {
    return;
  }

  mediaAutoplayTimer = window.setTimeout(() => {
    stepMediaStory(1);
  }, getMediaAutoplayDelay(selectedMediaIndex));
}

function stopMediaAutoplay() {
  if (!mediaAutoplayTimer) {
    return;
  }
  window.clearTimeout(mediaAutoplayTimer);
  mediaAutoplayTimer = null;
}

function syncMediaAutoplayButton() {
  mediaAutoplayToggle.textContent = mediaAutoplayEnabled ? "Pause Slideshow" : "Play Slideshow";
}

function fadeAudioTo(targetVolume, duration, onComplete) {
  const token = ++mediaSoundtrackFadeToken;
  const startVolume = mediaSoundtrack.volume;
  const delta = targetVolume - startVolume;
  const startedAt = performance.now();

  function tick(now) {
    if (token !== mediaSoundtrackFadeToken) {
      return;
    }

    const progress = Math.min((now - startedAt) / duration, 1);
    mediaSoundtrack.volume = startVolume + delta * progress;

    if (progress < 1) {
      window.requestAnimationFrame(tick);
      return;
    }

    if (onComplete) {
      onComplete();
    }
  }

  window.requestAnimationFrame(tick);
}

function syncMediaSoundtrackForCountry(country) {
  const soundtrack = mediaSoundtracksByCountry.get(country);
  if (!soundtrack) {
    return;
  }

  const soundtrackUrl = new URL(soundtrack.audioSrc, window.location.href).href;
  const shouldReplaceTrack = mediaSoundtrack.src !== soundtrackUrl || currentSoundtrackCountry !== country;

  const beginPlayback = () => {
    mediaSoundtrack.src = soundtrack.audioSrc;
    mediaSoundtrack.load();
    mediaSoundtrack.currentTime = 0;
    mediaSoundtrack.volume = 0;
    currentSoundtrackCountry = country;
    mediaSoundtrack.onloadedmetadata = () => {
      if (Number.isFinite(mediaSoundtrack.duration)) {
        mediaSoundtrackDurations.set(country, mediaSoundtrack.duration);
      }
      if (currentSlide === mediaSlideIndex && mediaAutoplayEnabled) {
        scheduleMediaAutoplay();
      }
    };

    const playAttempt = mediaSoundtrack.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(() => {});
    }

    fadeAudioTo(1, 450);
  };

  if (shouldReplaceTrack) {
    if (!mediaSoundtrack.paused && mediaSoundtrack.src) {
      fadeAudioTo(0, 250, beginPlayback);
    } else {
      beginPlayback();
    }
    return;
  }

  const playAttempt = mediaSoundtrack.play();
  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch(() => {});
  }
}

function stopMediaSoundtrack() {
  fadeAudioTo(0, 220, () => {
    mediaSoundtrack.pause();
    mediaSoundtrack.volume = 1;
  });
}

function startMediaExperience() {
  renderMediaSlide(selectedMediaIndex);
  scheduleMediaAutoplay();
}

function stopMediaExperience() {
  stopMediaAutoplay();
  stopMediaSoundtrack();
}

function toggleMediaAutoplay() {
  mediaAutoplayEnabled = !mediaAutoplayEnabled;
  if (mediaAutoplayEnabled && currentSlide === mediaSlideIndex) {
    scheduleMediaAutoplay();
  } else {
    stopMediaAutoplay();
  }
  syncMediaAutoplayButton();
}

function toggleMediaFullscreen() {
  if (!document.fullscreenElement) {
    mediaStage.requestFullscreen?.();
    return;
  }
  document.exitFullscreen?.();
}

function buildMediaCredits() {
  mediaCredits.innerHTML = "";
  mediaCreditsList.forEach((credit) => {
    const item = document.createElement("li");
    item.textContent = credit;
    mediaCredits.append(item);
  });
}

prevButton.addEventListener("click", () => showSlide(currentSlide - 1));
nextButton.addEventListener("click", () => showSlide(currentSlide + 1));
surpriseButton.addEventListener("click", () => {
  const nextRandom = Math.floor(Math.random() * slides.length);
  showSlide(nextRandom);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") {
    if (currentSlide === 5) {
      stepMediaStory(1);
      return;
    }
    showSlide(currentSlide + 1);
  }
  if (event.key === "ArrowLeft") {
    if (currentSlide === 5) {
      stepMediaStory(-1);
      return;
    }
    showSlide(currentSlide - 1);
  }
});

mediaPrevImage.addEventListener("click", () => stepMediaStory(-1));
mediaNextImage.addEventListener("click", () => stepMediaStory(1));
mediaAutoplayToggle.addEventListener("click", toggleMediaAutoplay);
mediaFullscreenToggle.addEventListener("click", toggleMediaFullscreen);

document.addEventListener("fullscreenchange", () => {
  mediaFullscreenToggle.textContent = document.fullscreenElement ? "Exit Full Screen" : "Full Screen";
});

document.querySelectorAll(".flip-card").forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.toggle("is-flipped");
  });
});

document.querySelectorAll(".pattern-tile").forEach((tile) => {
  tile.addEventListener("click", () => {
    iranDetailPanel.innerHTML = `
      <h3>${tile.textContent}</h3>
      <p>${tile.dataset.detail}</p>
    `;
  });
});

document.querySelectorAll(".kite-button").forEach((button) => {
  button.addEventListener("click", () => {
    const story = kiteStories[button.dataset.kite];
    kiteStory.innerHTML = `
      <h3>${story.title}</h3>
      <p>${story.text}</p>
    `;
  });
});

function navigateFromBadge(button) {
  const targetSlide = Number(button.dataset.targetSlide);
  showSlide(targetSlide);
  if (button.dataset.mediaTargetIndex) {
    renderMediaSlide(Number(button.dataset.mediaTargetIndex));
  }
}

document.querySelectorAll(".hero-badge, .map-link").forEach((button) => {
  button.addEventListener("click", () => navigateFromBadge(button));
});

buildDots();
buildMediaCredits();
syncMediaAutoplayButton();
renderMediaSlide(0);
showSlide(0);
loadQuizQuestion();
