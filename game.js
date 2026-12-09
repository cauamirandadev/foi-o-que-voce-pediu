"use strict";

const TRANSIT_LIMITS = {
  maxTime: 7,
  maxHeat: 3,
  iceShield: 3,
  iceTimeCost: 1,
};

const TRANSIT_NODES = {
  retirada: { id: "retirada", label: "Retirada", x: 215, y: 520 },
  despensa: { id: "despensa", label: "Despensa", x: 215, y: 815 },
  corredor: { id: "corredor", label: "Corredor", x: 752, y: 225 },
  cozinha: { id: "cozinha", label: "Cozinha", x: 752, y: 650 },
  mesa: { id: "mesa", label: "Mesa", x: 1190, y: 580 },
};

const TRANSIT_EDGES = [
  {
    id: "retirada-cozinha",
    from: "retirada",
    to: "cozinha",
    time: 1,
    heat: 2,
    d: "M 237 532 Q 485 650 726 650",
    labelX: 485,
    labelY: 595,
  },
  {
    id: "cozinha-mesa",
    from: "cozinha",
    to: "mesa",
    time: 2,
    heat: 3,
    d: "M 776 650 Q 995 650 1164 590",
    labelX: 985,
    labelY: 655,
  },
  {
    id: "retirada-corredor",
    from: "retirada",
    to: "corredor",
    time: 5,
    heat: 1,
    d: "M 232 496 Q 345 235 726 225",
    labelX: 428,
    labelY: 188,
  },
  {
    id: "corredor-mesa",
    from: "corredor",
    to: "mesa",
    time: 3,
    heat: 1,
    d: "M 776 225 Q 1120 235 1186 552",
    labelX: 1030,
    labelY: 275,
  },
  {
    id: "retirada-despensa",
    from: "retirada",
    to: "despensa",
    time: 2,
    heat: 1,
    d: "M 215 546 L 215 789",
    labelX: 132,
    labelY: 675,
  },
  {
    id: "despensa-corredor",
    from: "despensa",
    to: "corredor",
    time: 2,
    heat: 0,
    d: "M 237 802 Q 365 735 375 305 Q 395 225 726 225",
    labelX: 392,
    labelY: 430,
  },
  {
    id: "despensa-cozinha",
    from: "despensa",
    to: "cozinha",
    time: 1,
    heat: 2,
    d: "M 239 818 Q 510 815 728 662",
    labelX: 520,
    labelY: 785,
  },
];

const CONVITE_GHOSTS = {
  bruma: { id: "bruma", name: "Bruma", hat: "capuz", brooch: "lua" },
  lume: { id: "lume", name: "Lume", hat: "cartola", brooch: "lua" },
  eco: { id: "eco", name: "Eco", hat: "capuz", brooch: "estrela" },
  nevoa: { id: "nevoa", name: "Névoa", hat: "cartola", brooch: "estrela" },
};

/**
 * Definição do tutorial, das fases, das pistas e da mecânica de avaliação.
 */
const LEVELS = {
  tutorial: {
    id: "tutorial",
    badge: "Tutorial",
    title: "Treino do robô",
    goal: "Ligue a luz do painel de teste.",
    bgSrc: "assets-v2/convite.webp",
    bgAlt: "Palco do treino com um painel de teste iluminado pela janela.",
    mode: "ordered-steps",
    maxSteps: 1,
    requiredClue: "training-switch",
    commands: [{ id: "turn-on-lamp", label: "Ligar a luz" }],
    clues: [
      {
        id: "training-switch",
        label: "Interruptor",
        text: "O interruptor liga a luz do painel. Adicione o comando Ligar a luz.",
      },
    ],
  },

  "a-festa": {
    id: "a-festa",
    badge: "Fase 1 de 3",
    title: "A Festa · Ordem dos Passos",
    goal: "Apague a vela, mantenha o bolo seco e sem confete.",
    bgSrc: "assets-v2/festa.webp",
    bgAlt: "Mesa de festa artesanal com prato, moldura metálica e janela iluminada.",
    mode: "ordered-steps",
    maxSteps: 2,
    reorderable: true,
    commands: [
      { id: "remove-ornament", label: "Retire o enfeite" },
      { id: "cover-dome", label: "Cubra a vela com a cúpula" },
      { id: "blow-candle", label: "Sopre a vela" },
      { id: "pour-water", label: "Jogue água" },
    ],
    clues: [
      {
        id: "festa-moldura",
        label: "Moldura e enfeite",
        text: "Moldura: O enfeite de papel pende bem acima da vela. Enquanto estiver preso na moldura, a cúpula bate nele e fica travada.",
      },
      {
        id: "festa-confetes",
        label: "Confete solto",
        text: "Os papéis coloridos estão na mesa, junto ao prato. Se o robô soprar a vela, eles voam para a cobertura do bolo.",
      },
      {
        id: "festa-ferramentas",
        label: "Ferramentas",
        text: "Ferramentas do robô: Água apaga a chama, mas molha o bolo. Sopro apaga a chama, mas espalha confete. A cúpula apaga em segurança se o espaço acima da vela estiver livre.",
      },
    ],
  },

  "o-convite-errado": {
    id: "o-convite-errado",
    badge: "Fase 2 de 3",
    title: "O Convite Errado · Cruzamento de Pistas",
    goal: "Entregue o convite à pessoa certa sem interromper o ensaio.",
    bgSrc: "assets-v2/convite.webp",
    bgAlt: "Palco de ensaio com quadro de cortiça, sineta, quatro pontos de luz e bandeja de prata.",
    mode: "ordered-steps",
    maxSteps: 2,
    reorderable: true,
    commands: [
      { id: "deliver-bruma", label: "Entregar a Bruma", group: "recipient", target: "bruma", meta: "Destinatário" },
      { id: "deliver-lume", label: "Entregar a Lume", group: "recipient", target: "lume", meta: "Destinatário" },
      { id: "deliver-eco", label: "Entregar a Eco", group: "recipient", target: "eco", meta: "Destinatário" },
      { id: "deliver-nevoa", label: "Entregar a Névoa", group: "recipient", target: "nevoa", meta: "Destinatário" },
      { id: "mode-tray", label: "Usar a bandeja", group: "mode", deliveryMode: "tray", meta: "Entrega" },
      { id: "mode-bell", label: "Tocar a sineta", group: "mode", deliveryMode: "bell", meta: "Entrega" },
    ],
    clues: [
      {
        id: "convite-lista",
        label: "Lista de convidados",
        text: "Lista de convidados: O destinatário oficial do convite usa cartola.",
      },
      {
        id: "convite-bilhete",
        label: "Bilhete separado",
        text: "Bilhete separado: Para identificar o convidado certo, procure quem usa o broche de lua.",
      },
      {
        id: "convite-ensaio",
        label: "Placa e sineta",
        text: "Placa de ensaio: Silêncio absoluto! O ensaio está em andamento e qualquer ruído de sineta interrompe a apresentação.",
      },
      {
        id: "convite-bandeja",
        label: "Bandeja de prata",
        text: "Bandeja de prata: Permite entregar o convite em silêncio, sem perturbar o ensaio.",
      },
      {
        id: "ghost-bruma",
        label: "Bruma",
        text: "Bruma: veste capuz e usa broche de lua.",
      },
      {
        id: "ghost-lume",
        label: "Lume",
        text: "Lume: veste cartola e usa broche de lua.",
      },
      {
        id: "ghost-eco",
        label: "Eco",
        text: "Eco: veste capuz e usa broche de estrela.",
      },
      {
        id: "ghost-nevoa",
        label: "Névoa",
        text: "Névoa: veste cartola e usa broche de estrela.",
      },
    ],
  },

  "o-sorvete-em-transito": {
    id: "o-sorvete-em-transito",
    badge: "Fase 3 de 3",
    title: "O Sorvete em Trânsito · Planejamento de Rota",
    goal: "Chegue à Mesa em até 7 minutos sem passar de 3 pontos de calor acumulado.",
    bgSrc: "assets-v2/sorvete.webp",
    bgAlt: "Planta artesanal com Retirada, Despensa, Corredor, Cozinha quente e Mesa da festa.",
    mode: "route-planner",
    clues: [
      {
        id: "sorvete-cozinha",
        label: "Cozinha",
        text: "Cozinha quente: O atalho pelo fogão é rápido em minutos, mas soma muito calor ao sorvete.",
      },
      {
        id: "sorvete-despensa",
        label: "Despensa",
        text: "Despensa: Permite pegar gelo uma vez por tentativa (custa 1 minuto e absorve os próximos 3 pontos de calor).",
      },
      {
        id: "sorvete-corredor",
        label: "Corredor",
        text: "Corredor: Caminho mais fresco, porém exige mais minutos de deslocamento.",
      },
      {
        id: "sorvete-mesa",
        label: "Limites na Mesa",
        text: "Limites da entrega: O sorvete aguenta no máximo 7 minutos e até 3 pontos de calor acumulado (7 min e 3 pontos ainda são válidos).",
      },
    ],
  },
};

const LEVEL_ORDER = ["tutorial", "a-festa", "o-convite-errado", "o-sorvete-em-transito"];
const SCORE_STORAGE_KEY = "foi-o-que-voce-pediu-recorde";
const scoreFormat = new Intl.NumberFormat("pt-BR");

function readRecord() {
  try {
    const record = Number(localStorage.getItem(SCORE_STORAGE_KEY));
    return Number.isInteger(record) && record >= 0 && record <= 3000 ? record : 0;
  } catch {
    return 0;
  }
}

function createGameController() {
  const state = {
    currentLevelIndex: 0,
    steps: [],
    activeClueId: null,
    score: 0,
    record: readRecord(),
    failedOrders: 0,
    executing: false,
    executed: false,
    timers: [],
  };

  const els = {
    phaseBadge: document.getElementById("phaseBadge"),
    phaseTitle: document.getElementById("phaseTitle"),
    phaseGoal: document.getElementById("phaseGoal"),
    gameScore: document.getElementById("gameScore"),
    gameRecord: document.getElementById("gameRecord"),
    menuRecord: document.getElementById("menuRecord"),
    gameMenuBtn: document.getElementById("gameMenuBtn"),
    scene: document.getElementById("scene"),
    sceneBg: document.getElementById("sceneBg"),
    sceneLayers: Array.from(document.querySelectorAll(".scene-layer[data-level-layer]")),
    tutorialHint: document.getElementById("tutorialHint"),
    trainingLampState: document.getElementById("trainingLampState"),
    cluesControls: document.getElementById("cluesControls"),
    clueReadout: document.getElementById("clueReadout"),
    transitStats: document.getElementById("transitStats"),
    statNode: document.getElementById("statNode"),
    statTime: document.getElementById("statTime"),
    statHeat: document.getElementById("statHeat"),
    statIce: document.getElementById("statIce"),
    commandLimitNote: document.getElementById("commandLimitNote"),
    commandOptions: document.getElementById("commandOptions"),
    orderPreviewBox: document.getElementById("orderPreviewBox"),
    orderEmpty: document.getElementById("orderEmpty"),
    orderList: document.getElementById("orderList"),
    undoBtn: document.getElementById("undoBtn"),
    clearBtn: document.getElementById("clearBtn"),
    executeBtn: document.getElementById("executeBtn"),
    outcomeBanner: document.getElementById("outcomeBanner"),
    outcomeTitle: document.getElementById("outcomeTitle"),
    outcomeMessage: document.getElementById("outcomeMessage"),
    executionTrace: document.getElementById("executionTrace"),
    retryBtn: document.getElementById("retryBtn"),
    nextBtn: document.getElementById("nextBtn"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    mapEdgesLayer: document.getElementById("mapEdgesLayer"),
    sorveteRobotPos: document.getElementById("sorveteRobotPos"),
  };

  function getCurrentLevel() {
    return LEVELS[LEVEL_ORDER[state.currentLevelIndex]];
  }

  function renderScore() {
    const recordLabel = scoreFormat.format(state.record);
    els.gameScore.textContent = scoreFormat.format(state.score);
    els.gameRecord.textContent = recordLabel;
    els.menuRecord.textContent = recordLabel;
  }

  function startNewGame() {
    state.score = 0;
    loadLevel(0);
    renderScore();
  }

  function clearTimers() {
    for (const id of state.timers) {
      clearTimeout(id);
    }
    state.timers = [];
  }

  function scheduleStep(delayMs, fn) {
    const id = setTimeout(fn, delayMs);
    state.timers.push(id);
  }

  function getTransitCurrentNode() {
    let node = "retirada";
    for (const step of state.steps) {
      if (step.type === "edge") {
        node = step.to;
      }
    }
    return node;
  }

  function hasPickedIceInPlan() {
    return state.steps.some((step) => step.type === "ice");
  }

  function resetSceneVisuals() {
    const level = getCurrentLevel();
    els.scene.dataset.level = level.id;
    els.scene.classList.remove("state-idle", "state-fail", "state-success");
    els.scene.classList.add("state-idle");
    els.scene.dataset.state = "state-idle";
    els.scene.dataset.lamp = "off";
    els.trainingLampState.textContent = "Luz apagada";

    // Fase 1 atributos
    els.scene.dataset.ornament = "present";
    els.scene.dataset.candle = "lit";
    els.scene.dataset.dome = "none";
    els.scene.dataset.water = "dry";
    els.scene.dataset.confetti = "clean";
    els.scene.dataset.wind = "none";

    // Fase 2 atributos
    els.scene.dataset.recipient = "none";
    els.scene.dataset.noise = "false";

    // Fase 3 atributos
    els.scene.dataset.icecream = "carried";
    if (els.sorveteRobotPos) {
      const start = TRANSIT_NODES.retirada;
      els.sorveteRobotPos.style.transform = `translate(${start.x}px, ${start.y}px)`;
    }
    updateTransitStats(
      TRANSIT_NODES[level.id === "o-sorvete-em-transito" ? getTransitCurrentNode() : "retirada"].label,
      0,
      0,
      0
    );
  }

  function updateTransitStats(nodeLabel, time, heat, ice) {
    els.statNode.textContent = nodeLabel;
    els.statTime.textContent = `${time} / ${TRANSIT_LIMITS.maxTime} min`;
    els.statTime.classList.toggle("is-over", time > TRANSIT_LIMITS.maxTime);
    els.statHeat.textContent = `${heat} / ${TRANSIT_LIMITS.maxHeat}`;
    els.statHeat.classList.toggle("is-over", heat > TRANSIT_LIMITS.maxHeat);
    els.statIce.textContent = String(ice);
  }

  function hideOutcome() {
    els.outcomeBanner.classList.add("hidden");
    els.outcomeBanner.classList.remove("is-fail", "is-success");
    els.executionTrace.innerHTML = "";
    els.retryBtn.classList.add("hidden");
    els.nextBtn.classList.add("hidden");
    els.playAgainBtn.classList.add("hidden");
  }

  function showOutcome({ success, title, message, trace }) {
    els.outcomeBanner.classList.remove("hidden", "is-fail", "is-success");
    els.outcomeBanner.classList.add(success ? "is-success" : "is-fail");
    els.outcomeTitle.textContent = title;
    els.outcomeMessage.textContent = message;

    els.executionTrace.innerHTML = "";
    for (const item of trace) {
      const li = document.createElement("li");
      li.className = item.ok ? "trace-ok" : "trace-error";
      li.textContent = item.text;
      els.executionTrace.appendChild(li);
    }

    els.retryBtn.classList.add("hidden");
    els.nextBtn.classList.add("hidden");
    els.playAgainBtn.classList.add("hidden");

    if (!success) {
      els.retryBtn.classList.remove("hidden");
    } else if (state.currentLevelIndex < LEVEL_ORDER.length - 1) {
      els.nextBtn.classList.remove("hidden");
    } else {
      els.playAgainBtn.classList.remove("hidden");
    }
  }

  function selectClue(clueId) {
    const level = getCurrentLevel();
    const clue = level.clues.find((c) => c.id === clueId);
    if (!clue) {
      return;
    }
    const focusedChip = els.cluesControls.contains(document.activeElement);
    state.activeClueId = clueId;
    renderClues();
    if (level.requiredClue === clueId && state.steps.length === 0 && !state.executed) {
      renderControls();
      els.commandOptions.querySelector("button:not(:disabled)")?.focus();
    } else if (focusedChip) {
      els.cluesControls.children[level.clues.indexOf(clue)].focus();
    }
  }

  function addOrderedStep(cmd) {
    if (state.executing || state.executed) {
      return;
    }
    const level = getCurrentLevel();
    if (level.requiredClue && state.activeClueId !== level.requiredClue) {
      return;
    }
    if (level.mode === "ordered-steps") {
      if (state.steps.length >= level.maxSteps) {
        return;
      }
      if (cmd.group && state.steps.some((s) => s.group === cmd.group)) {
        return;
      }
      state.steps.push({ ...cmd });
    }
    render();
    if (level.requiredClue) {
      els.executeBtn.focus();
    }
  }

  function addTransitEdge(edgeId) {
    if (state.executing || state.executed) {
      return;
    }
    const edge = TRANSIT_EDGES.find((e) => e.id === edgeId);
    if (!edge || edge.from !== getTransitCurrentNode()) {
      return;
    }
    state.steps.push({
      type: "edge",
      id: edge.id,
      from: edge.from,
      to: edge.to,
      time: edge.time,
      heat: edge.heat,
      label: `${TRANSIT_NODES[edge.from].label} → ${TRANSIT_NODES[edge.to].label} (${edge.time} min, ${edge.heat} calor)`,
    });
    render();
  }

  function addPickIce() {
    if (state.executing || state.executed) {
      return;
    }
    if (getTransitCurrentNode() !== "despensa" || hasPickedIceInPlan()) {
      return;
    }
    state.steps.push({
      type: "ice",
      id: "pick-ice",
      time: TRANSIT_LIMITS.iceTimeCost,
      shield: TRANSIT_LIMITS.iceShield,
      label: "Pegar gelo (1 min, absorve 3 de calor)",
    });
    render();
  }

  function moveStep(index, delta) {
    if (state.executing || state.executed) {
      return;
    }
    const target = index + delta;
    if (target < 0 || target >= state.steps.length) {
      return;
    }
    const copy = [...state.steps];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    state.steps = copy;
    render();
  }

  function removeStep(index) {
    if (state.executing || state.executed) {
      return;
    }
    const level = getCurrentLevel();
    if (level.mode === "route-planner") {
      // Ao remover em rota conectada, descarta do índice em diante para manter o trajeto contínuo
      state.steps = state.steps.slice(0, index);
    } else {
      state.steps.splice(index, 1);
    }
    render();
  }

  function undoLastStep() {
    if (state.executing || state.executed || state.steps.length === 0) {
      return;
    }
    state.steps.pop();
    render();
  }

  function clearSteps() {
    if (state.executing || state.executed) {
      return;
    }
    state.steps = [];
    render();
  }

  function retryKeepingOrder() {
    clearTimers();
    state.executing = false;
    state.executed = false;
    resetSceneVisuals();
    hideOutcome();
    render();
  }

  function loadLevel(index) {
    clearTimers();
    state.currentLevelIndex = index;
    state.steps = [];
    state.activeClueId = null;
    state.failedOrders = 0;
    state.executing = false;
    state.executed = false;

    const level = getCurrentLevel();
    els.sceneBg.src = level.bgSrc;
    els.sceneBg.alt = level.bgAlt;
    for (const layer of els.sceneLayers) {
      layer.classList.toggle("hidden", layer.dataset.levelLayer !== level.id);
    }

    resetSceneVisuals();
    hideOutcome();
    render();
  }

  function canExecuteCurrentOrder() {
    if (state.executing || state.executed || state.steps.length === 0) {
      return false;
    }
    const level = getCurrentLevel();
    if (level.mode === "route-planner") {
      return getTransitCurrentNode() === "mesa";
    }
    return true;
  }

  function executeOrder() {
    if (!canExecuteCurrentOrder()) {
      return;
    }

    const level = getCurrentLevel();
    state.executing = true;
    resetSceneVisuals();
    hideOutcome();
    renderControls();

    if (level.id === "tutorial") {
      els.scene.dataset.lamp = "on";
      els.trainingLampState.textContent = "Luz acesa";
      finishExecution({
        success: true,
        title: "Treino concluído!",
        message: "Você leu a pista, montou uma ordem e executou o comando.",
        trace: [{ ok: true, text: "Ligar a luz — comando cumprido." }],
      });
      els.nextBtn.focus();
    } else if (level.id === "a-festa") {
      runFestaExecution();
    } else if (level.id === "o-convite-errado") {
      runConviteExecution();
    } else {
      runSorveteExecution();
    }
  }

  function finishExecution(result) {
    state.executing = false;
    state.executed = true;
    els.scene.classList.remove("state-idle", "state-fail", "state-success");
    els.scene.classList.add(result.success ? "state-success" : "state-fail");
    els.scene.dataset.state = result.success ? "state-success" : "state-fail";
    if (getCurrentLevel().id !== "tutorial") {
      if (result.success) {
        const points = Math.max(250, 1000 - state.failedOrders * 150);
        state.score += points;
        if (state.score > state.record) {
          state.record = state.score;
          try {
            localStorage.setItem(SCORE_STORAGE_KEY, String(state.record));
          } catch {
            // O placar da sessão segue disponível se o navegador bloquear armazenamento local.
          }
        }
        result.message += ` Você ganhou ${scoreFormat.format(points)} pontos.`;
        renderScore();
      } else {
        state.failedOrders += 1;
      }
    }
    showOutcome(result);
    renderControls();
  }

  /* Execução passo a passo — Fase 1: A Festa */
  function runFestaExecution() {
    const steps = [...state.steps];
    const world = {
      candleLit: true,
      ornamentPresent: true,
      cakeDry: true,
      confettiOnCake: false,
    };
    const trace = [];
    let firstError = null;

    function runStepAt(idx) {
      if (idx >= steps.length || firstError) {
        if (!firstError && world.candleLit) {
          firstError = "A vela continuou acesa porque faltou apagá-la.";
          trace.push({
            ok: false,
            text: "Resultado: a vela permaneceu acesa.",
          });
        }
        const success =
          !firstError && !world.candleLit && world.cakeDry && !world.confettiOnCake;
        finishExecution({
          success,
          title: success ? "Fase concluída!" : "A ordem falhou",
          message: success
            ? "O enfeite foi retirado primeiro e a cúpula apagou a vela mantendo o bolo seco e sem confete."
            : firstError,
          trace,
        });
        return;
      }

      const step = steps[idx];

      if (step.id === "remove-ornament") {
        if (world.ornamentPresent) {
          world.ornamentPresent = false;
          els.scene.dataset.ornament = "removed";
          trace.push({
            ok: true,
            text: `${step.label} — cumprido (moldura liberada).`,
          });
        } else {
          firstError = "O enfeite já havia sido retirado da moldura.";
          trace.push({
            ok: false,
            text: `${step.label} — erro: não há mais enfeite para retirar.`,
          });
        }
      } else if (step.id === "cover-dome") {
        if (world.ornamentPresent) {
          els.scene.dataset.dome = "blocked";
          firstError =
            "A cúpula bateu no enfeite da moldura, ficou travada e a vela continuou acesa.";
          trace.push({
            ok: false,
            text: `${step.label} — falhou: o enfeite bloqueou a descida da cúpula.`,
          });
        } else {
          world.candleLit = false;
          els.scene.dataset.dome = "placed";
          els.scene.dataset.candle = "out";
          trace.push({
            ok: true,
            text: `${step.label} — cumprido (chama abafada sem tocar no bolo).`,
          });
        }
      } else if (step.id === "blow-candle") {
        world.candleLit = false;
        world.confettiOnCake = true;
        els.scene.dataset.wind = "active";
        els.scene.dataset.candle = "out";
        els.scene.dataset.confetti = "dirty";
        firstError =
          "O sopro apagou a vela, mas espalhou o confete solto sobre a cobertura do bolo.";
        trace.push({
          ok: false,
          text: `${step.label} — falhou: confete espalhado na cobertura.`,
        });
      } else if (step.id === "pour-water") {
        world.candleLit = false;
        world.cakeDry = false;
        els.scene.dataset.water = "wet";
        els.scene.dataset.candle = "out";
        firstError = "A água apagou a vela, mas deixou o bolo encharcado.";
        trace.push({
          ok: false,
          text: `${step.label} — falhou: o bolo ficou molhado.`,
        });
      }

      scheduleStep(320, () => runStepAt(idx + 1));
    }

    scheduleStep(180, () => runStepAt(0));
  }

  /* Execução passo a passo — Fase 2: O Convite Errado */
  function runConviteExecution() {
    const steps = [...state.steps];
    const trace = [];
    let firstError = null;
    let chosenRecipient = null;
    let chosenMode = null;

    function runStepAt(idx) {
      if (idx >= steps.length || firstError) {
        if (!firstError && !chosenRecipient) {
          firstError = "Faltou indicar qual convidado deve receber o convite.";
          trace.push({ ok: false, text: "Falta escolher um destinatário." });
        } else if (!firstError && !chosenMode) {
          firstError = "Faltou escolher o modo de entrega (bandeja ou sineta).";
          trace.push({ ok: false, text: "Falta escolher o modo de entrega." });
        }

        const success =
          !firstError && chosenRecipient === "lume" && chosenMode === "tray";
        finishExecution({
          success,
          title: success ? "Fase concluída!" : "A ordem falhou",
          message: success
            ? "O convite foi entregue em silêncio pela bandeja a Lume, sem interromper o ensaio."
            : firstError,
          trace,
        });
        return;
      }

      const step = steps[idx];

      if (step.group === "mode") {
        chosenMode = step.deliveryMode;
        if (chosenMode === "bell") {
          els.scene.dataset.noise = "true";
          firstError =
            "A sineta produziu ruído e interrompeu o ensaio que pedia silêncio.";
          trace.push({
            ok: false,
            text: `${step.label} — falhou: o som da sineta interrompeu o ensaio.`,
          });
        } else {
          trace.push({
            ok: true,
            text: `${step.label} — cumprido (entrega silenciosa).`,
          });
        }
      } else if (step.group === "recipient") {
        const ghost = CONVITE_GHOSTS[step.target];
        chosenRecipient = ghost.id;
        els.scene.dataset.recipient = ghost.id;

        if (ghost.hat === "cartola" && ghost.brooch === "lua") {
          trace.push({
            ok: true,
            text: `${step.label} — cumprido (atende às pistas da lista e do bilhete).`,
          });
        } else {
          const issues = [];
          if (ghost.hat !== "cartola") {
            issues.push("a lista de convidados pede cartola");
          }
          if (ghost.brooch !== "lua") {
            issues.push("o bilhete pede broche de lua");
          }
          firstError = `${ghost.name} recebeu o convite, mas ${issues.join(" e ")}.`;
          trace.push({
            ok: false,
            text: `${step.label} — falhou: ${ghost.name} usa ${ghost.hat} e broche de ${ghost.brooch}.`,
          });
        }
      }

      scheduleStep(320, () => runStepAt(idx + 1));
    }

    scheduleStep(180, () => runStepAt(0));
  }

  /* Execução passo a passo — Fase 3: O Sorvete em Trânsito */
  function runSorveteExecution() {
    const steps = [...state.steps];
    const sim = {
      node: "retirada",
      time: 0,
      heat: 0,
      ice: 0,
    };
    const trace = [];
    let firstError = null;

    updateTransitStats(TRANSIT_NODES[sim.node].label, sim.time, sim.heat, sim.ice);

    function runStepAt(idx) {
      if (idx >= steps.length || firstError) {
        if (!firstError && sim.node !== "mesa") {
          firstError = "O itinerário não chegou até a Mesa.";
        }
        const success =
          !firstError &&
          sim.node === "mesa" &&
          sim.time <= TRANSIT_LIMITS.maxTime &&
          sim.heat <= TRANSIT_LIMITS.maxHeat;

        if (sim.heat > TRANSIT_LIMITS.maxHeat) {
          els.scene.dataset.icecream = "melted";
        } else if (sim.node === "mesa") {
          els.scene.dataset.icecream = "intact";
        }

        finishExecution({
          success,
          title: success
            ? "Jogo concluído — você venceu todas as fases!"
            : "A entrega falhou",
          message: success
            ? `O robô chegou à Mesa em ${sim.time} min com ${sim.heat} pontos de calor acumulado e entregou o sorvete intacto!`
            : firstError,
          trace,
        });
        return;
      }

      const step = steps[idx];

      if (step.type === "ice") {
        sim.time += step.time;
        sim.ice += step.shield;
        updateTransitStats(TRANSIT_NODES[sim.node].label, sim.time, sim.heat, sim.ice);

        if (sim.time > TRANSIT_LIMITS.maxTime) {
          firstError = `Tempo excedido ao pegar gelo (${sim.time} min; limite: ${TRANSIT_LIMITS.maxTime} min).`;
          trace.push({
            ok: false,
            text: `${step.label} — falhou: tempo chegou a ${sim.time} min.`,
          });
        } else {
          trace.push({
            ok: true,
            text: `${step.label} — cumprido (tempo: ${sim.time} min, gelo: ${sim.ice}).`,
          });
        }
      } else if (step.type === "edge") {
        sim.time += step.time;
        const absorbed = Math.min(sim.ice, step.heat);
        sim.ice -= absorbed;
        const netHeat = step.heat - absorbed;
        sim.heat += netHeat;
        sim.node = step.to;

        const targetPos = TRANSIT_NODES[sim.node];
        els.sorveteRobotPos.style.transform = `translate(${targetPos.x}px, ${targetPos.y}px)`;
        updateTransitStats(targetPos.label, sim.time, sim.heat, sim.ice);

        const overTime = sim.time > TRANSIT_LIMITS.maxTime;
        const overHeat = sim.heat > TRANSIT_LIMITS.maxHeat;

        if (overTime && overHeat) {
          firstError = `Limites excedidos em ${targetPos.label}: ${sim.time} min (máx. 7) e ${sim.heat} de calor (máx. 3).`;
          trace.push({
            ok: false,
            text: `${step.label} — falhou: tempo ${sim.time} min e calor ${sim.heat}.`,
          });
        } else if (overHeat) {
          firstError = `Calor acumulado excedeu 3 pontos ao chegar em ${targetPos.label} (${sim.heat} de calor em ${sim.time} min) e o sorvete derreteu.`;
          trace.push({
            ok: false,
            text: `${step.label} — falhou: calor chegou a ${sim.heat} (gelo restante: ${sim.ice}).`,
          });
        } else if (overTime) {
          firstError = `O sorvete chegou intacto em ${sim.time} min, com ${sim.heat} pontos de calor. A entrega passou do prazo de ${TRANSIT_LIMITS.maxTime} min.`;
          trace.push({
            ok: false,
            text: `${step.label} — falhou: tempo chegou a ${sim.time} min.`,
          });
        } else {
          const shieldNote = absorbed > 0 ? `, gelo absorveu ${absorbed}` : "";
          trace.push({
            ok: true,
            text: `${step.label} — cumprido (tempo: ${sim.time} min, calor: ${sim.heat}${shieldNote}).`,
          });
        }
      }

      scheduleStep(420, () => runStepAt(idx + 1));
    }

    scheduleStep(220, () => runStepAt(0));
  }

  function renderHeader() {
    const level = getCurrentLevel();
    els.phaseBadge.textContent = level.badge;
    els.phaseTitle.textContent = level.title;
    els.phaseGoal.innerHTML = `<strong>Objetivo:</strong> ${level.goal}`;
    els.nextBtn.textContent = level.id === "tutorial" ? "Começar a Fase 1" : "Próxima fase";
    document.title = `Foi o Que Você Pediu — ${level.badge}`;
  }

  function renderClues() {
    const level = getCurrentLevel();
    els.cluesControls.innerHTML = "";

    for (const clue of level.clues) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `clue-chip${state.activeClueId === clue.id ? " is-active" : ""}`;
      btn.textContent = clue.label;
      btn.setAttribute("aria-pressed", String(state.activeClueId === clue.id));
      btn.addEventListener("click", () => selectClue(clue.id));
      els.cluesControls.appendChild(btn);
    }

    const hotspots = els.scene.querySelectorAll(".hotspot-btn");
    for (const hs of hotspots) {
      const isSelected = hs.dataset.clueId === state.activeClueId;
      hs.classList.toggle("is-active", isSelected);
      hs.setAttribute("aria-pressed", String(isSelected));
    }

    const active = level.clues.find((c) => c.id === state.activeClueId);
    if (active) {
      const colonIdx = active.text.indexOf(":");
      if (colonIdx !== -1) {
        const prefix = active.text.slice(0, colonIdx + 1);
        const body = active.text.slice(colonIdx + 1);
        els.clueReadout.innerHTML = `<strong>${prefix}</strong>${body}`;
      } else {
        els.clueReadout.textContent = active.text;
      }
    } else {
      els.clueReadout.textContent =
        "Selecione um ponto marcado na cena ou um botão acima para ler a pista.";
    }
  }

  function renderMapEdges() {
    const level = getCurrentLevel();
    if (level.id !== "o-sorvete-em-transito" || !els.mapEdgesLayer) {
      return;
    }

    const currentNode = getTransitCurrentNode();
    const chosenEdgeIds = new Set(
      state.steps.filter((s) => s.type === "edge").map((s) => s.id)
    );
    const locked = state.executing || state.executed;

    els.mapEdgesLayer.innerHTML = "";
    const svgNs = "http://www.w3.org/2000/svg";

    for (const edge of TRANSIT_EDGES) {
      const isAvailable = !locked && edge.from === currentNode;
      const isChosen = chosenEdgeIds.has(edge.id);

      const g = document.createElementNS(svgNs, "g");
      let cls = "map-edge-group";
      if (isAvailable) {
        cls += " is-available";
      } else if (isChosen) {
        cls += " is-chosen is-disabled";
      } else {
        cls += " is-dimmed is-disabled";
      }
      g.setAttribute("class", cls);

      const path = document.createElementNS(svgNs, "path");
      path.setAttribute("class", "map-edge-line");
      path.setAttribute("d", edge.d);
      path.setAttribute(
        "marker-end",
        isAvailable || isChosen ? "url(#arrowActive)" : "url(#arrowBase)"
      );
      g.appendChild(path);

      const badge = document.createElementNS(svgNs, "g");
      badge.setAttribute("class", "map-edge-badge");
      badge.setAttribute("transform", `translate(${edge.labelX}, ${edge.labelY})`);

      const rect = document.createElementNS(svgNs, "rect");
      rect.setAttribute("x", "-68");
      rect.setAttribute("y", "-20");
      rect.setAttribute("width", "136");
      rect.setAttribute("height", "38");
      rect.setAttribute("rx", "19");

      const text = document.createElementNS(svgNs, "text");
      text.setAttribute("x", "0");
      text.setAttribute("y", "6");
      text.setAttribute("text-anchor", "middle");
      text.textContent = `${edge.time}m · ${edge.heat} cal`;

      badge.append(rect, text);
      g.appendChild(badge);

      if (isAvailable) {
        g.addEventListener("click", () => addTransitEdge(edge.id));
      }
      els.mapEdgesLayer.appendChild(g);
    }
  }

  function renderCommands() {
    const level = getCurrentLevel();
    const locked = state.executing || state.executed;
    els.commandOptions.innerHTML = "";

    if (level.mode === "ordered-steps") {
      els.transitStats.classList.add("hidden");
      els.undoBtn.classList.add("hidden");
      const stepLabel = level.maxSteps === 1 ? "passo" : "passos";
      els.commandLimitNote.textContent = `${state.steps.length}/${level.maxSteps} ${stepLabel}`;

      const atLimit = state.steps.length >= level.maxSteps;
      const cluePending = level.requiredClue && state.activeClueId !== level.requiredClue;
      for (const cmd of level.commands) {
        const groupUsed =
          cmd.group && state.steps.some((s) => s.group === cmd.group);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cmd-btn";
        btn.disabled = locked || atLimit || groupUsed || Boolean(cluePending);

        const labelSpan = document.createElement("span");
        labelSpan.textContent = cmd.label;
        btn.appendChild(labelSpan);

        if (cmd.meta) {
          const metaSpan = document.createElement("span");
          metaSpan.className = "cmd-meta";
          metaSpan.textContent = cmd.meta;
          btn.appendChild(metaSpan);
        }

        btn.addEventListener("click", () => addOrderedStep(cmd));
        els.commandOptions.appendChild(btn);
      }
    } else {
      els.transitStats.classList.remove("hidden");
      els.undoBtn.classList.remove("hidden");
      const currentNode = getTransitCurrentNode();
      els.commandLimitNote.textContent = `Rota em: ${TRANSIT_NODES[currentNode].label}`;

      if (!state.executing && !state.executed) {
        updateTransitStats(TRANSIT_NODES.retirada.label, 0, 0, 0);
      }

      if (currentNode === "despensa" && !hasPickedIceInPlan()) {
        const iceBtn = document.createElement("button");
        iceBtn.type = "button";
        iceBtn.className = "cmd-btn";
        iceBtn.disabled = locked;
        iceBtn.innerHTML =
          `<span>Pegar gelo (uma vez)</span><span class="cmd-meta">1 min · absorve 3 cal</span>`;
        iceBtn.addEventListener("click", addPickIce);
        els.commandOptions.appendChild(iceBtn);
      }

      const outgoing = TRANSIT_EDGES.filter((e) => e.from === currentNode);
      if (outgoing.length === 0) {
        const doneNote = document.createElement("p");
        doneNote.className = "order-empty";
        if (state.executed) {
          doneNote.textContent = "Rota simulada. Confira o resultado.";
        } else if (state.executing) {
          doneNote.textContent = "Simulando a rota…";
        } else {
          doneNote.textContent = "A rota termina na Mesa. Execute a ordem para testá-la.";
        }
        els.commandOptions.appendChild(doneNote);
      } else {
        for (const edge of outgoing) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cmd-btn";
          btn.disabled = locked;
          btn.innerHTML =
            `<span>Ir para ${TRANSIT_NODES[edge.to].label}</span>` +
            `<span class="cmd-meta">${edge.time} min · ${edge.heat} calor</span>`;
          btn.addEventListener("click", () => addTransitEdge(edge.id));
          els.commandOptions.appendChild(btn);
        }
      }
    }
  }

  function renderOrderList() {
    const level = getCurrentLevel();
    const locked = state.executing || state.executed;

    if (state.steps.length === 0) {
      els.orderPreviewBox.classList.remove("has-items");
      els.orderEmpty.classList.remove("hidden");
      els.orderList.classList.add("hidden");
      els.orderList.innerHTML = "";
    } else {
      els.orderPreviewBox.classList.add("has-items");
      els.orderEmpty.classList.add("hidden");
      els.orderList.classList.remove("hidden");
      els.orderList.innerHTML = "";

      state.steps.forEach((step, idx) => {
        const li = document.createElement("li");
        li.className = "order-step-item";

        const row = document.createElement("div");
        row.className = "order-step-row";

        const textSpan = document.createElement("span");
        textSpan.textContent = step.label;
        row.appendChild(textSpan);

        const ctrls = document.createElement("span");
        ctrls.className = "order-step-controls";

        if (level.reorderable) {
          const upBtn = document.createElement("button");
          upBtn.type = "button";
          upBtn.className = "step-action-btn";
          upBtn.textContent = "↑";
          upBtn.setAttribute("aria-label", `Mover passo ${idx + 1} para cima`);
          upBtn.disabled = locked || idx === 0;
          upBtn.addEventListener("click", () => moveStep(idx, -1));

          const downBtn = document.createElement("button");
          downBtn.type = "button";
          downBtn.className = "step-action-btn";
          downBtn.textContent = "↓";
          downBtn.setAttribute("aria-label", `Mover passo ${idx + 1} para baixo`);
          downBtn.disabled = locked || idx === state.steps.length - 1;
          downBtn.addEventListener("click", () => moveStep(idx, 1));

          ctrls.append(upBtn, downBtn);
        }

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "step-action-btn";
        removeBtn.textContent = "×";
        removeBtn.setAttribute("aria-label", `Remover passo ${idx + 1}`);
        removeBtn.disabled = locked;
        removeBtn.addEventListener("click", () => removeStep(idx));
        ctrls.appendChild(removeBtn);

        row.appendChild(ctrls);
        li.appendChild(row);
        els.orderList.appendChild(li);
      });
    }
  }

  function renderControls() {
    renderMapEdges();
    renderCommands();
    renderOrderList();

    const locked = state.executing || state.executed;
    els.undoBtn.disabled = locked || state.steps.length === 0;
    els.clearBtn.disabled = locked || state.steps.length === 0;
    els.executeBtn.disabled = !canExecuteCurrentOrder();
    els.gameMenuBtn.disabled = state.executing;

    const inTutorial = getCurrentLevel().id === "tutorial";
    els.tutorialHint.hidden = !inTutorial;
    if (inTutorial) {
      if (state.executed) {
        els.tutorialHint.textContent = "Luz acesa. Você já pode começar a primeira fase.";
      } else if (state.steps.length > 0) {
        els.tutorialHint.textContent = "3. Clique em Executar ordem.";
      } else if (state.activeClueId) {
        els.tutorialHint.textContent = "2. Adicione o comando Ligar a luz.";
      } else {
        els.tutorialHint.textContent = "1. Abra a pista Interruptor.";
      }
    }
  }

  function render() {
    renderHeader();
    renderClues();
    renderControls();
  }

  function bindHotspots() {
    const hotspots = els.scene.querySelectorAll(".hotspot-btn");
    for (const hs of hotspots) {
      hs.addEventListener("click", () => selectClue(hs.dataset.clueId));
    }
  }

  function init() {
    bindHotspots();
    els.undoBtn.addEventListener("click", undoLastStep);
    els.clearBtn.addEventListener("click", clearSteps);
    els.executeBtn.addEventListener("click", executeOrder);
    els.retryBtn.addEventListener("click", retryKeepingOrder);
    els.nextBtn.addEventListener("click", () => {
      if (state.currentLevelIndex < LEVEL_ORDER.length - 1) {
        loadLevel(state.currentLevelIndex + 1);
        els.phaseTitle.focus();
      }
    });
    els.playAgainBtn.addEventListener("click", () => {
      startNewGame();
      els.phaseTitle.focus();
    });

    startNewGame();
  }

  return { init, startNewGame };
}

document.addEventListener("DOMContentLoaded", () => {
  const game = createGameController();
  game.init();
  initArcade(game.startNewGame, Object.values(LEVELS).map((level) => level.bgSrc));
});
