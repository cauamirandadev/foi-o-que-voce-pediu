"use strict";

function initArcade(startNewGame, sceneSources) {
  const arcade = document.getElementById("arcade");
  const gameShell = document.getElementById("gameShell");
  const loadingProgress = document.getElementById("loadingProgress");
  const loadingPercent = document.getElementById("loadingPercent");
  const startButton = document.getElementById("startGame");
  const newButton = document.getElementById("newGame");
  const help = document.getElementById("helpDialog");
  const helpButton = document.getElementById("showHelp");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const views = {
    loading: document.getElementById("loadingScreen"),
    ready: document.getElementById("readyScreen"),
    intro: document.getElementById("introScreen"),
    menu: document.getElementById("arcadeMenu"),
  };
  let state = "loading";
  let introTimer;
  let hasRun = false;

  function showView(view) {
    state = view;
    arcade.hidden = view === "game";
    gameShell.hidden = view !== "game";
    arcade.dataset.view = view;
    for (const [name, section] of Object.entries(views)) {
      section.hidden = name !== view;
    }
  }

  function showMenu() {
    clearTimeout(introTimer);
    showView("menu");
    startButton.firstChild.textContent = hasRun ? "Continuar " : "Jogar ";
    newButton.hidden = !hasRun;
    startButton.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function enterIntro() {
    if (state !== "ready") return;
    showView("intro");
    document.getElementById("skipIntro").focus({ preventScroll: true });
    introTimer = setTimeout(showMenu, reduceMotion.matches ? 650 : 3350);
  }

  function enterGame(restart) {
    showView("game");
    if (!hasRun || restart) startNewGame();
    hasRun = true;
    document.getElementById("phaseTitle").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function preload() {
    const images = [...arcade.querySelectorAll("img")];
    for (const source of new Set(sceneSources)) {
      const image = new Image();
      image.src = source;
      images.push(image);
    }
    const resources = images.map((image) => image.decode());
    resources.push(document.fonts.load("780 64px Fraunces"));
    resources.push(document.fonts.load("600 18px 'Barlow Condensed'"));
    let settled = 0;
    for (const resource of resources) {
      const count = () => {
        settled += 1;
        if (state !== "loading") return;
        const percentage = Math.round(settled * 100 / resources.length);
        loadingProgress.value = percentage;
        loadingPercent.textContent = `${percentage}%`;
      };
      resource.then(count, count);
    }

    let loadTimer;
    const deadline = new Promise((resolve) => { loadTimer = setTimeout(resolve, 4500); });
    const minimum = new Promise((resolve) => setTimeout(resolve, 650));
    Promise.all([Promise.race([Promise.allSettled(resources), deadline]), minimum]).then(() => {
      clearTimeout(loadTimer);
      showView("ready");
      document.getElementById("enterArcade").focus({ preventScroll: true });
    });
  }

  document.getElementById("enterArcade").addEventListener("click", enterIntro);
  document.getElementById("skipIntro").addEventListener("click", showMenu);
  document.getElementById("gameMenuBtn").addEventListener("click", showMenu);
  startButton.addEventListener("click", () => enterGame(false));
  newButton.addEventListener("click", () => enterGame(true));
  helpButton.addEventListener("click", () => help.showModal());
  help.addEventListener("close", () => helpButton.focus());
  document.addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if (state === "ready" && (event.key.length === 1 || event.key === "Enter")) {
      event.preventDefault();
      enterIntro();
    } else if (state === "intro" && event.key === "Escape") {
      showMenu();
    }
  });

  preload();
}
