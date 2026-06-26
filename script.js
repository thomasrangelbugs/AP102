const CURRENCY = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const WEATHER_TICKER_STEP_EVENT = "weather:ticker-step";

const weatherCodeMap = {
  0: "Céu limpo",
  1: "Predomínio de sol",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Nevoeiro",
  48: "Nevoeiro com geada",
  51: "Garoa fraca",
  53: "Garoa moderada",
  55: "Garoa forte",
  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",
  71: "Neve fraca",
  73: "Neve moderada",
  75: "Neve forte",
  77: "Granizo",
  80: "Pancadas fracas",
  81: "Pancadas moderadas",
  82: "Pancadas fortes",
  95: "Trovoada",
  96: "Trovoada com granizo",
  99: "Trovoada severa",
};

const moonPhaseMap = {
  new: "Lua Nova",
  "waxing-crescent": "Lua Crescente",
  "first-quarter": "Quarto Crescente",
  "waxing-gibbous": "Gibosa Crescente",
  full: "Lua Cheia",
  "waning-gibbous": "Gibosa Minguante",
  "last-quarter": "Quarto Minguante",
  "waning-crescent": "Lua Minguante",
};

const southernSeasonMap = {
  verao: "Verão",
  outono: "Outono",
  inverno: "Inverno",
  primavera: "Primavera",
};

const weatherVisualGroups = {
  tempestade: new Set([95, 96, 99]),
  temporal: new Set([65, 67, 82, 86]),
  rain: new Set([51, 53, 55, 56, 57, 61, 63, 66, 80, 81, 85]),
  cloudy: new Set([2, 3, 45, 48, 71, 73, 75, 77]),
};

const WEATHER_POINT = {
  label: "Lajeado/RS",
  latitude: -29.4378673,
  longitude: -51.9531807,
};

const weatherChipHelpMap = {
  temp: {
    label: "Temperatura",
    detail: "Temperatura real do ar medida a aproximadamente 2 metros do solo.",
  },
  feels: {
    label: "Sensação térmica",
    detail: "Percepção de calor/frio no corpo considerando vento, umidade e radiação solar.",
  },
  humidity: {
    label: "Umidade relativa",
    detail: "Quantidade de vapor de água no ar em relação ao máximo possível para a temperatura atual.",
  },
  wind: {
    label: "Vento médio",
    detail: "Velocidade média do vento em torno de 10 metros de altura.",
  },
  gust: {
    label: "Rajadas",
    detail: "Picos mais fortes de vento em curtos intervalos de tempo.",
  },
  condition: {
    label: "Condição do céu",
    detail: "Resumo do estado atual, como céu limpo, nublado, chuva ou trovoada.",
  },
  rain: {
    label: "Precipitação",
    detail: "Volume de chuva no período recente, em milímetros (mm).",
  },
  cloud: {
    label: "Cobertura de nuvens",
    detail: "Percentual do céu coberto por nuvens.",
  },
  pressure: {
    label: "Pressão atmosférica",
    detail: "Pressão do ar ao nível médio do mar (hPa), útil para identificar mudanças de tempo.",
  },
  uv: {
    label: "Índice UV",
    detail: "Intensidade da radiação ultravioleta solar no momento.",
  },
  dewPoint: {
    label: "Ponto de orvalho",
    detail: "Temperatura em que o ar começa a condensar umidade; quanto maior, maior sensação de abafamento.",
  },
  pollen: {
    label: "Pólen",
    detail: "Nível estimado de pólen no ar (baixo, médio ou alto), relevante para alergias respiratórias.",
  },
  moon: {
    label: "Fase da lua",
    detail: "Fase lunar calculada para a data local.",
  },
  season: {
    label: "Estação",
    detail: "Estação atual no hemisfério sul.",
  },
  risk: {
    label: "Risco de tempestade",
    detail: "Estimativa de chance de tempestade baseada no código de tempo atual e intensidade do vento.",
  },
};

const fallbackHeadlines = [
  {
    source: "G1",
    title: "Acompanhe os destaques nacionais e internacionais do dia no portal G1.",
    link: "https://g1.globo.com/",
    publishedAt: "",
  },
  {
    source: "New York Times",
    title: "Veja a cobertura global mais recente em política, economia e sociedade.",
    link: "https://www.nytimes.com/section/world",
    publishedAt: "",
  },
  {
    source: "BBC News",
    title: "Atualizações contínuas de acontecimentos globais em tempo real.",
    link: "https://www.bbc.com/news/world",
    publishedAt: "",
  },
  {
    source: "Reuters",
    title: "Noticiário internacional com foco em fatos e dados.",
    link: "https://www.reuters.com/world/",
    publishedAt: "",
  },
];

function formatCurrency(value) {
  return CURRENCY.format(value || 0);
}

function formatNewsDate(dateString) {
  if (!dateString) {
    return "Atualização recente";
  }
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return "Atualização recente";
  }
  return parsed.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatWeatherTimestamp(dateValue = new Date()) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return "--:--";
  }
  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
}

function getStormRisk(weatherCode, windSpeed) {
  const codeChanceMap = {
    95: 95,
    96: 97,
    99: 99,
    82: 76,
    81: 68,
    80: 58,
    65: 52,
    63: 40,
    61: 30,
    55: 24,
    53: 18,
    51: 14,
  };

  let chance = codeChanceMap[weatherCode] ?? 6;
  chance += Math.max(0, Math.min(24, Math.round((windSpeed - 14) * 0.6)));
  chance = Math.max(1, Math.min(99, chance));

  if (chance >= 70) {
    return { chance, level: "Alto", className: "risk-high" };
  }
  if (chance >= 35) {
    return { chance, level: "Moderado", className: "risk-medium" };
  }
  return { chance, level: "Baixo", className: "risk-low" };
}

function getLajeadoHour(localTime = "") {
  if (localTime && localTime.length >= 13) {
    const maybeHour = Number(localTime.slice(11, 13));
    if (!Number.isNaN(maybeHour)) {
      return maybeHour;
    }
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hour12: false,
    timeZone: "America/Sao_Paulo",
  }).formatToParts(new Date());
  const hourPart = parts.find((part) => part.type === "hour")?.value;
  const hour = Number(hourPart);
  return Number.isNaN(hour) ? 12 : hour;
}

function getDayPhase(hour) {
  if (hour >= 6 && hour < 12) {
    return "dia";
  }
  if (hour >= 12 && hour < 18) {
    return "tarde";
  }
  return "noite";
}

function getWeatherVisualState(weatherCode, windSpeed) {
  if (weatherVisualGroups.tempestade.has(weatherCode) || windSpeed >= 75) {
    return "tempestade";
  }
  if (weatherVisualGroups.temporal.has(weatherCode) || windSpeed >= 55) {
    return "temporal";
  }
  if (weatherVisualGroups.rain.has(weatherCode)) {
    return "rain";
  }
  if (weatherVisualGroups.cloudy.has(weatherCode)) {
    return "cloudy";
  }
  return "clear";
}

function getLajeadoDate(localTime = "") {
  if (localTime) {
    const normalized = localTime.length === 16 ? `${localTime}:00` : localTime;
    const hasOffset = /(?:[zZ]|[+-]\d{2}:\d{2})$/.test(normalized);
    const parsed = new Date(hasOffset ? normalized : `${normalized}-03:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

function getSouthernSeason(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const md = month * 100 + day;

  if (md >= 1221 || md < 320) {
    return "verao";
  }
  if (md >= 320 && md < 621) {
    return "outono";
  }
  if (md >= 621 && md < 922) {
    return "inverno";
  }
  return "primavera";
}

function getSeasonLabel(season) {
  return southernSeasonMap[season] || "Estação indefinida";
}

function getMoonPhase(date) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSinceNewMoon = (date.getTime() - knownNewMoon) / 86400000;
  const moonAge = ((daysSinceNewMoon % synodicMonth) + synodicMonth) % synodicMonth;
  const ratio = moonAge / synodicMonth;

  if (ratio < 0.03 || ratio >= 0.97) {
    return "new";
  }
  if (ratio < 0.22) {
    return "waxing-crescent";
  }
  if (ratio < 0.28) {
    return "first-quarter";
  }
  if (ratio < 0.47) {
    return "waxing-gibbous";
  }
  if (ratio < 0.53) {
    return "full";
  }
  if (ratio < 0.72) {
    return "waning-gibbous";
  }
  if (ratio < 0.78) {
    return "last-quarter";
  }
  return "waning-crescent";
}

function getMoonPhaseLabel(phase) {
  return moonPhaseMap[phase] || "Fase não definida";
}

function syncWeatherTickerContent() {
  const weatherList = document.querySelector(".weather-topbar-list");
  if (!weatherList) {
    return 0;
  }

  const baseChips = [...weatherList.querySelectorAll('.weather-chip:not([data-ticker-clone="true"])')];
  if (!baseChips.length) {
    return 0;
  }

  [...weatherList.querySelectorAll('.weather-chip[data-ticker-clone="true"]')].forEach((chip) => chip.remove());

  const cloneFragment = document.createDocumentFragment();
  baseChips.forEach((chip) => {
    const clone = chip.cloneNode(true);
    clone.dataset.tickerClone = "true";
    clone.setAttribute("aria-hidden", "true");
    clone.removeAttribute("data-tooltip-open");
    clone.removeAttribute("tabindex");
    clone.removeAttribute("role");
    clone.removeAttribute("aria-label");
    [...clone.querySelectorAll("[id]")].forEach((node) => node.removeAttribute("id"));
    cloneFragment.append(clone);
  });

  weatherList.append(cloneFragment);
  return weatherList.scrollWidth / 2;
}

function startWeatherChipTooltips() {
  const weatherList = document.querySelector(".weather-topbar-list");
  if (!weatherList || typeof window === "undefined") {
    return;
  }

  const mobileQuery = window.matchMedia("(max-width: 700px)");
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const tooltipEl = document.createElement("div");
  tooltipEl.className = "weather-chip-tooltip";
  tooltipEl.hidden = true;
  document.body.append(tooltipEl);

  let activeChip = null;
  let hideTimer = 0;

  function getChipFromNode(node) {
    return node instanceof Element ? node.closest(".weather-chip") : null;
  }

  function getChipHelp(chip) {
    const key = chip?.dataset?.weatherKey || "";
    return weatherChipHelpMap[key] || {
      label: "Métrica do clima",
      detail: "Indicador meteorológico em tempo real.",
    };
  }

  function clearOpenStates() {
    weatherList.querySelectorAll('.weather-chip[data-tooltip-open="true"]').forEach((chip) => {
      chip.removeAttribute("data-tooltip-open");
    });
  }

  function placeTooltip(chip) {
    const chipRect = chip.getBoundingClientRect();
    const tipRect = tooltipEl.getBoundingClientRect();
    const pad = 8;
    let left = chipRect.left + chipRect.width / 2 - tipRect.width / 2;
    let top = chipRect.top - tipRect.height - 10;

    left = Math.max(pad, Math.min(left, window.innerWidth - tipRect.width - pad));
    if (top < pad || mobileQuery.matches) {
      top = chipRect.bottom + 10;
    }
    if (top + tipRect.height > window.innerHeight - pad) {
      top = Math.max(pad, window.innerHeight - tipRect.height - pad);
    }

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function setTooltipContent(chip) {
    const info = getChipHelp(chip);
    const value = chip.querySelector("strong")?.textContent?.trim() || "-";
    tooltipEl.textContent = "";
    const title = document.createElement("strong");
    title.textContent = `${info.label}: ${value}`;
    const description = document.createElement("span");
    description.textContent = info.detail;
    tooltipEl.append(title, description);
  }

  function showTooltip(chip) {
    if (!chip) {
      return;
    }
    clearTimeout(hideTimer);
    activeChip = chip;
    clearOpenStates();
    chip.setAttribute("data-tooltip-open", "true");
    setTooltipContent(chip);
    tooltipEl.hidden = false;
    placeTooltip(chip);
  }

  function hideTooltip(delay = 0) {
    clearTimeout(hideTimer);
    if (delay > 0) {
      hideTimer = window.setTimeout(() => hideTooltip(0), delay);
      return;
    }
    activeChip = null;
    clearOpenStates();
    tooltipEl.hidden = true;
  }

  function markChipsAccessible() {
    weatherList.querySelectorAll('.weather-chip:not([data-ticker-clone="true"])').forEach((chip) => {
      if (!chip.hasAttribute("tabindex")) {
        chip.setAttribute("tabindex", "0");
      }
      if (!chip.hasAttribute("role")) {
        chip.setAttribute("role", "button");
      }
      if (!chip.hasAttribute("aria-label")) {
        const info = getChipHelp(chip);
        chip.setAttribute("aria-label", `${info.label}: abrir explicação`);
      }
    });
  }

  markChipsAccessible();
  document.addEventListener(
    "weather:ticker-sync",
    () => {
      markChipsAccessible();
      if (activeChip && !tooltipEl.hidden) {
        if (!activeChip.isConnected) {
          hideTooltip();
          return;
        }
        placeTooltip(activeChip);
      }
    },
    { passive: true },
  );

  weatherList.addEventListener(
    "pointerover",
    (event) => {
      if (!hoverQuery.matches) {
        return;
      }
      const chip = getChipFromNode(event.target);
      if (!chip) {
        return;
      }
      showTooltip(chip);
    },
    { passive: true },
  );

  weatherList.addEventListener(
    "pointerout",
    (event) => {
      if (!hoverQuery.matches) {
        return;
      }
      const chip = getChipFromNode(event.target);
      if (!chip) {
        return;
      }
      const nextChip = getChipFromNode(event.relatedTarget);
      if (nextChip && weatherList.contains(nextChip)) {
        showTooltip(nextChip);
        return;
      }
      hideTooltip(70);
    },
    { passive: true },
  );

  weatherList.addEventListener("click", (event) => {
    const chip = getChipFromNode(event.target);
    if (!chip) {
      return;
    }
    event.preventDefault();
    if (activeChip === chip && !tooltipEl.hidden) {
      hideTooltip();
      return;
    }
    showTooltip(chip);
    if (!hoverQuery.matches || mobileQuery.matches) {
      hideTooltip(4300);
    }
  });

  weatherList.addEventListener("keydown", (event) => {
    const chip = getChipFromNode(event.target);
    if (!chip) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showTooltip(chip);
      if (!hoverQuery.matches || mobileQuery.matches) {
        hideTooltip(4300);
      }
    } else if (event.key === "Escape") {
      hideTooltip();
    }
  });

  window.addEventListener(
    "resize",
    () => {
      if (!activeChip || tooltipEl.hidden) {
        return;
      }
      if (!activeChip.isConnected) {
        hideTooltip();
        return;
      }
      placeTooltip(activeChip);
    },
    { passive: true },
  );

  window.addEventListener(
    "scroll",
    () => {
      if (!activeChip || tooltipEl.hidden) {
        return;
      }
      if (!activeChip.isConnected) {
        hideTooltip();
        return;
      }
      placeTooltip(activeChip);
    },
    { passive: true, capture: true },
  );

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (tooltipEl.hidden) {
        return;
      }
      const target = event.target;
      if (target instanceof Node && (weatherList.contains(target) || tooltipEl.contains(target))) {
        return;
      }
      hideTooltip();
    },
    { passive: true },
  );
}

function startWeatherQuickControls() {
  const weatherList = document.querySelector(".weather-topbar-list");
  const prevBtn = document.getElementById("weatherScrollPrev");
  const nextBtn = document.getElementById("weatherScrollNext");
  if (!weatherList || !prevBtn || !nextBtn) {
    return;
  }

  function step(direction = 1) {
    const stepSize = Math.max(130, Math.round(weatherList.clientWidth * 0.62));
    const stepPx = direction * stepSize;
    const stepEvent = new CustomEvent(WEATHER_TICKER_STEP_EVENT, {
      cancelable: true,
      detail: { stepPx },
    });
    const handledByAutoScroll = !document.dispatchEvent(stepEvent);
    if (handledByAutoScroll) {
      return;
    }
    weatherList.scrollBy({
      left: stepPx,
      behavior: "smooth",
    });
  }

  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
}

function applyDynamicSkyTheme({
  weatherCode = 0,
  windSpeed = 0,
  localTime = "",
} = {}) {
  const hour = getLajeadoHour(localTime);
  const phase = getDayPhase(hour);
  const weather = getWeatherVisualState(weatherCode, windSpeed);
  const date = getLajeadoDate(localTime);
  const season = getSouthernSeason(date);
  const moon = getMoonPhase(date);

  document.body.dataset.phase = phase;
  document.body.dataset.weather = weather;
  document.body.dataset.season = season;
  document.body.dataset.moon = moon;
}

function startUiEffects() {
  const scrollBar = document.getElementById("scrollBar");
  const sections = [...document.querySelectorAll("main .main-block[id]")];
  const menuLinks = [...document.querySelectorAll(".menu-links a")];
  const menuToggle = document.getElementById("menuToggle");
  const menuContainer = document.getElementById("menuLinks");
  const topHeader = document.querySelector(".top-header");
  const mainNav = document.querySelector(".main-nav");
  const revealElements = [...document.querySelectorAll(".reveal")];
  const liveClock = document.getElementById("liveClock");
  const MOBILE_MENU_BREAKPOINT = 820;

  function isMobileMenuMode() {
    return window.innerWidth <= MOBILE_MENU_BREAKPOINT;
  }

  function setMobileMenuState(isOpen) {
    menuContainer.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "Fechar" : "Menu";
    if (topHeader) {
      topHeader.classList.toggle("menu-open", isOpen);
    }
  }

  function updateScrollProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
    scrollBar.style.width = `${ratio * 100}%`;
  }

  function setActiveMenu() {
    const checkpoint = window.scrollY + 150;
    let activeId = sections[0]?.id || "";
    sections.forEach((section) => {
      if (checkpoint >= section.offsetTop) {
        activeId = section.id;
      }
    });

    menuLinks.forEach((link) => {
      const target = link.getAttribute("href");
      link.classList.toggle("active", target === `#${activeId}`);
    });
  }

  function openBlockFromHash(hash = window.location.hash) {
    if (!hash) {
      return;
    }
    const block = document.querySelector(`main .main-block${hash}`);
    if (block instanceof HTMLDetailsElement) {
      block.open = true;
    }
  }

  function closeMobileMenu() {
    setMobileMenuState(false);
  }

  menuToggle.addEventListener("click", () => {
    if (!isMobileMenuMode()) {
      return;
    }
    const isOpen = !menuContainer.classList.contains("open");
    setMobileMenuState(isOpen);
  });

  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
      const hash = link.getAttribute("href") || "";
      openBlockFromHash(hash);
    });
  });

  document.addEventListener("click", (event) => {
    if (!isMobileMenuMode() || !menuContainer.classList.contains("open")) {
      return;
    }
    if (!(event.target instanceof Node)) {
      return;
    }
    if (mainNav?.contains(event.target)) {
      return;
    }
    closeMobileMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuContainer.classList.contains("open")) {
      closeMobileMenu();
    }
  });

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) {
      return;
    }
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollProgress();
      setActiveMenu();
      scrollTicking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      updateScrollProgress();
      if (!isMobileMenuMode()) {
        closeMobileMenu();
      }
    },
    { passive: true },
  );
  window.addEventListener("hashchange", () => {
    openBlockFromHash();
    setActiveMenu();
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );

    revealElements.forEach((element) => {
      if (!element.classList.contains("visible")) {
        revealObserver.observe(element);
      }
    });
  } else {
    revealElements.forEach((element) => element.classList.add("visible"));
  }

  function updateClock() {
    liveClock.textContent = new Date().toLocaleTimeString("pt-BR");
  }

  updateClock();
  setInterval(updateClock, 1000);
  closeMobileMenu();
  openBlockFromHash();
  updateScrollProgress();
  setActiveMenu();
}

function startLinksAccordion() {
  const accordions = [...document.querySelectorAll("#links .link-accordion")];
  const toggleAllButton = document.getElementById("toggleAllLinks");
  if (!accordions.length) {
    return;
  }

  function updateToggleLabel() {
    if (!toggleAllButton) {
      return;
    }
    const allOpen = accordions.every((accordion) => accordion.open);
    toggleAllButton.textContent = allOpen
      ? "Fechar tudo"
      : "Abrir tudo";
    toggleAllButton.setAttribute("aria-pressed", String(allOpen));
  }

  accordions.forEach((accordion) =>
    accordion.addEventListener("toggle", updateToggleLabel),
  );

  if (toggleAllButton) {
    toggleAllButton.addEventListener("click", () => {
      const shouldOpenAll = !accordions.every((accordion) => accordion.open);
      accordions.forEach((accordion) => {
        accordion.open = shouldOpenAll;
      });
      updateToggleLabel();
    });
  }

  updateToggleLabel();
}

async function loadLiveHeadlines() {
  const statusEl = document.getElementById("newsStatus");
  const cardEl = document.getElementById("headlineCard");
  const sourceEl = document.getElementById("headlineSource");
  const titleEl = document.getElementById("headlineTitle");
  const metaEl = document.getElementById("headlineMeta");
  const linkEl = document.getElementById("headlineLink");
  const tickerEl = document.getElementById("headlineTicker");

  let headlines = [];
  let rotateIndex = 0;
  let rotateTimer = null;

  function renderTicker(items) {
    const line = items
      .map((item) => `${item.source}: ${item.title}`)
      .join("  //  ");
    tickerEl.textContent = `${line}  //  ${line}`;
  }

  function showHeadline(item) {
    sourceEl.textContent = item.source;
    titleEl.textContent = item.title;
    metaEl.textContent = formatNewsDate(item.publishedAt);
    linkEl.href = item.link || "#";
    statusEl.textContent = "Rodando manchetes:";
    cardEl.hidden = false;
  }

  function startRotation(items) {
    if (!items.length) {
      return;
    }
    showHeadline(items[0]);
    rotateIndex = 0;
    if (rotateTimer) {
      clearInterval(rotateTimer);
    }
    rotateTimer = setInterval(() => {
      rotateIndex = (rotateIndex + 1) % items.length;
      showHeadline(items[rotateIndex]);
    }, 6000);
  }

  statusEl.textContent = "Buscando manchetes...";

  try {
    if (window.location.protocol === "file:") {
      throw new Error("Modo arquivo local sem feed ao vivo.");
    }

    const response = await fetch("/.netlify/functions/headlines", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Função de manchetes indisponível.");
    }

    const payload = await response.json();
    if (!Array.isArray(payload?.headlines)) {
      throw new Error("Resposta inválida da função de manchetes.");
    }
    headlines = payload.headlines
      .filter((item) => item && item.title && item.link)
      .map((item) => ({
        source: item.source || "Feed",
        title: String(item.title),
        link: String(item.link),
        publishedAt: item.publishedAt || "",
      }));

    const uniqueTitles = new Set();
    headlines = headlines.filter((item) => {
      if (uniqueTitles.has(item.title)) {
        return false;
      }
      uniqueTitles.add(item.title);
      return true;
    });
  } catch (error) {
    headlines = [];
  }

  if (!headlines.length) {
    statusEl.textContent = "Sem feed ao vivo. Usando links rápidos:";
    headlines = [...fallbackHeadlines];
  }

  renderTicker(headlines);
  startRotation(headlines);
}

function startWeatherModule() {
  const weatherEls = {
    temp: document.getElementById("topWeatherTemp"),
    feels: document.getElementById("topWeatherFeels"),
    humidity: document.getElementById("topWeatherHumidity"),
    wind: document.getElementById("topWeatherWind"),
    gust: document.getElementById("topWeatherGust"),
    condition: document.getElementById("topWeatherCondition"),
    rain: document.getElementById("topWeatherRain"),
    cloud: document.getElementById("topWeatherCloud"),
    pressure: document.getElementById("topWeatherPressure"),
    uv: document.getElementById("topWeatherUv"),
    dewPoint: document.getElementById("topWeatherDewPoint"),
    pollen: document.getElementById("topWeatherPollen"),
    moon: document.getElementById("topWeatherMoon"),
    season: document.getElementById("topWeatherSeason"),
    risk: document.getElementById("topWeatherRisk"),
    updated: document.getElementById("topWeatherUpdated"),
    refreshBtn: document.getElementById("refreshWeather"),
  };

  if (!weatherEls.refreshBtn || !weatherEls.updated) {
    return;
  }

  function parseNumber(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function formatMetric(value, options = {}) {
    const { decimals = 0, suffix = "" } = options;
    const numeric = parseNumber(value);
    if (numeric === null) {
      return "-";
    }

    const formatted = decimals > 0 ? numeric.toFixed(decimals) : String(Math.round(numeric));
    return `${formatted}${suffix}`;
  }

  function setText(el, value) {
    if (el) {
      el.textContent = value;
    }
  }

  function getPollenLabel(value) {
    if (value === null) {
      return "N/D";
    }

    const rounded = Math.round(value);
    if (value < 10) {
      return `Baixo ${rounded}`;
    }
    if (value < 50) {
      return `Médio ${rounded}`;
    }
    return `Alto ${rounded}`;
  }

  async function fetchPollenPeak(referenceTime = "") {
    const pollenUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${WEATHER_POINT.latitude}&longitude=${WEATHER_POINT.longitude}&hourly=alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,ragweed_pollen&timezone=America%2FSao_Paulo&forecast_days=1`;
    const pollenFields = [
      "alder_pollen",
      "birch_pollen",
      "grass_pollen",
      "mugwort_pollen",
      "ragweed_pollen",
    ];

    try {
      const response = await fetch(pollenUrl, { cache: "no-store" });
      if (!response.ok) {
        return null;
      }

      const payload = await response.json();
      const hourly = payload?.hourly || {};
      const timeSlots = Array.isArray(hourly.time) ? hourly.time : [];
      if (!timeSlots.length) {
        return null;
      }

      const targetHour = referenceTime && referenceTime.length >= 13
        ? `${referenceTime.slice(0, 13)}:00`
        : "";
      const fallbackIndex = Math.max(0, Math.min(timeSlots.length - 1, getLajeadoHour(referenceTime)));
      const targetIndex = targetHour ? timeSlots.indexOf(targetHour) : -1;
      const selectedIndex = targetIndex >= 0 ? targetIndex : fallbackIndex;

      let peak = null;
      pollenFields.forEach((field) => {
        const samples = Array.isArray(hourly[field]) ? hourly[field] : [];
        const value = parseNumber(samples[selectedIndex]);
        if (value === null) {
          return;
        }
        peak = peak === null ? value : Math.max(peak, value);
      });

      return peak;
    } catch (error) {
      return null;
    }
  }

  async function loadWeather() {
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${WEATHER_POINT.latitude}&longitude=${WEATHER_POINT.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,weather_code,is_day,precipitation,cloud_cover,pressure_msl,uv_index,dew_point_2m&timezone=America%2FSao_Paulo`;

    weatherEls.refreshBtn.disabled = true;
    weatherEls.refreshBtn.classList.add("is-loading");
    weatherEls.updated.textContent = "Atualizando clima...";

    try {
      const response = await fetch(apiUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Falha ao consultar clima.");
      }

      const data = await response.json();
      const current = data.current || {};
      const weatherCode = Number(current.weather_code);
      const wind = parseNumber(current.wind_speed_10m) ?? 0;
      const risk = getStormRisk(weatherCode, wind);
      const dateRef = getLajeadoDate(current.time || "");
      const moonPhase = getMoonPhase(dateRef);
      const moonLabel = getMoonPhaseLabel(moonPhase);
      const seasonKey = getSouthernSeason(dateRef);
      const seasonLabel = getSeasonLabel(seasonKey);
      const conditionLabel = weatherCodeMap[weatherCode] || "Condição não mapeada";
      const refreshedAt = formatWeatherTimestamp(new Date());
      const pollenPeak = await fetchPollenPeak(current.time || "");

      setText(weatherEls.temp, formatMetric(current.temperature_2m, { decimals: 1, suffix: " °C" }));
      setText(weatherEls.feels, formatMetric(current.apparent_temperature, { decimals: 1, suffix: " °C" }));
      setText(weatherEls.humidity, formatMetric(current.relative_humidity_2m, { suffix: "%" }));
      setText(weatherEls.wind, formatMetric(current.wind_speed_10m, { decimals: 1, suffix: " km/h" }));
      setText(weatherEls.gust, formatMetric(current.wind_gusts_10m, { decimals: 1, suffix: " km/h" }));
      setText(weatherEls.condition, conditionLabel);
      setText(weatherEls.rain, formatMetric(current.precipitation, { decimals: 1, suffix: " mm" }));
      setText(weatherEls.cloud, formatMetric(current.cloud_cover, { suffix: "%" }));
      setText(weatherEls.pressure, formatMetric(current.pressure_msl, { suffix: " hPa" }));
      setText(weatherEls.uv, formatMetric(current.uv_index, { decimals: 1 }));
      setText(weatherEls.dewPoint, formatMetric(current.dew_point_2m, { decimals: 1, suffix: " °C" }));
      setText(weatherEls.pollen, getPollenLabel(pollenPeak));
      setText(weatherEls.moon, moonLabel);
      if (weatherEls.season) {
        weatherEls.season.textContent = seasonLabel;
      }
      if (weatherEls.risk) {
        weatherEls.risk.textContent = `${risk.chance}%`;
        weatherEls.risk.className = `risk-tag ${risk.className}`;
        weatherEls.risk.title = `Chance de tempestade: ${risk.chance}% (${risk.level})`;
        weatherEls.risk.setAttribute("aria-label", `Chance de tempestade ${risk.chance}%`);
      }
      weatherEls.updated.textContent = `Atualizado às ${refreshedAt}`;
      syncWeatherTickerContent();
      document.dispatchEvent(new Event("weather:ticker-sync"));

      applyDynamicSkyTheme({
        weatherCode,
        windSpeed: wind,
        localTime: current.time || "",
      });
    } catch (error) {
      setText(weatherEls.temp, "-");
      setText(weatherEls.feels, "-");
      setText(weatherEls.humidity, "-");
      setText(weatherEls.wind, "-");
      setText(weatherEls.gust, "-");
      setText(weatherEls.condition, "-");
      setText(weatherEls.rain, "-");
      setText(weatherEls.cloud, "-");
      setText(weatherEls.pressure, "-");
      setText(weatherEls.uv, "-");
      setText(weatherEls.dewPoint, "-");
      setText(weatherEls.pollen, "N/D");
      setText(weatherEls.moon, "-");
      if (weatherEls.season) {
        weatherEls.season.textContent = getSeasonLabel(getSouthernSeason(new Date()));
      }
      if (weatherEls.risk) {
        weatherEls.risk.textContent = "--%";
        weatherEls.risk.className = "risk-tag";
        weatherEls.risk.removeAttribute("title");
        weatherEls.risk.removeAttribute("aria-label");
      }
      weatherEls.updated.textContent = "Falha ao atualizar clima";
      syncWeatherTickerContent();
      document.dispatchEvent(new Event("weather:ticker-sync"));
      applyDynamicSkyTheme({
        weatherCode: 3,
        windSpeed: 20,
      });
    } finally {
      weatherEls.refreshBtn.disabled = false;
      weatherEls.refreshBtn.classList.remove("is-loading");
    }
  }

  applyDynamicSkyTheme();
  weatherEls.refreshBtn.addEventListener("click", loadWeather);
  loadWeather();
  setInterval(loadWeather, 10 * 60 * 1000);
}

function startWeatherAutoScroll() {
  const weatherList = document.querySelector(".weather-topbar-list");
  if (!weatherList || typeof window === "undefined") {
    return;
  }

  const SPEED_PX_PER_SECOND = 9;
  const START_PAUSE_MS = 650;
  const MANUAL_PAUSE_MS = 3000;
  const EDGE_THRESHOLD = 2;
  const PROGRAMMATIC_GUARD_MS = 260;

  let rafId = 0;
  let lastTimestamp = 0;
  let pauseUntil = 0;
  let programmaticScrollUntil = 0;
  let cycleWidth = 0;
  let virtualScrollLeft = 0;

  function nowMs() {
    return Date.now();
  }

  function holdAutoScroll(ms = MANUAL_PAUSE_MS) {
    pauseUntil = nowMs() + ms;
  }

  function normalizeCyclePosition(position) {
    if (cycleWidth <= EDGE_THRESHOLD) {
      return Math.max(0, position);
    }
    return ((position % cycleWidth) + cycleWidth) % cycleWidth;
  }

  function setAutoScroll(position) {
    virtualScrollLeft = position;
    programmaticScrollUntil = nowMs() + PROGRAMMATIC_GUARD_MS;
    weatherList.scrollLeft = Math.max(0, position);
  }

  function rebuildTicker() {
    cycleWidth = syncWeatherTickerContent();
    if (cycleWidth <= EDGE_THRESHOLD) {
      cycleWidth = Math.max(0, weatherList.scrollWidth - weatherList.clientWidth);
    }
    if (cycleWidth > EDGE_THRESHOLD) {
      setAutoScroll(normalizeCyclePosition(weatherList.scrollLeft));
      return;
    }
    setAutoScroll(0);
  }

  function tick(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }
    const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;

    const now = nowMs();
    const canAutoScroll = cycleWidth > EDGE_THRESHOLD && now >= pauseUntil && !document.hidden;

    if (canAutoScroll) {
      const nextScroll = virtualScrollLeft + SPEED_PX_PER_SECOND * delta;
      if (nextScroll >= cycleWidth - EDGE_THRESHOLD) {
        setAutoScroll(nextScroll - cycleWidth);
      } else {
        setAutoScroll(nextScroll);
      }
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId) {
      return;
    }
    lastTimestamp = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function onManualStart() {
    virtualScrollLeft = weatherList.scrollLeft;
    holdAutoScroll(5200);
  }

  function onManualMove() {
    holdAutoScroll(4200);
  }

  function onManualEnd() {
    holdAutoScroll(MANUAL_PAUSE_MS);
  }

  weatherList.addEventListener("pointerdown", onManualStart, { passive: true });
  weatherList.addEventListener("pointerup", onManualEnd, { passive: true });
  weatherList.addEventListener("pointercancel", onManualEnd, { passive: true });
  weatherList.addEventListener("touchstart", onManualStart, { passive: true });
  weatherList.addEventListener("touchmove", onManualMove, { passive: true });
  weatherList.addEventListener("touchend", onManualEnd, { passive: true });
  weatherList.addEventListener("wheel", onManualEnd, { passive: true });
  weatherList.addEventListener(
    "scroll",
    () => {
      if (nowMs() <= programmaticScrollUntil) {
        return;
      }
      virtualScrollLeft = weatherList.scrollLeft;
      holdAutoScroll(MANUAL_PAUSE_MS);
    },
    { passive: true },
  );

  document.addEventListener(
    WEATHER_TICKER_STEP_EVENT,
    (event) => {
      const stepPx = Number(event.detail?.stepPx);
      if (!Number.isFinite(stepPx) || stepPx === 0) {
        return;
      }
      event.preventDefault();

      const maxScroll = Math.max(0, weatherList.scrollWidth - weatherList.clientWidth);
      if (maxScroll <= EDGE_THRESHOLD) {
        return;
      }

      let targetPosition = weatherList.scrollLeft + stepPx;
      if (cycleWidth > EDGE_THRESHOLD) {
        if (targetPosition < 0) {
          targetPosition = cycleWidth + targetPosition;
        } else if (targetPosition > maxScroll) {
          targetPosition = targetPosition - cycleWidth;
        }
        virtualScrollLeft = normalizeCyclePosition(targetPosition);
      } else {
        targetPosition = Math.max(0, Math.min(maxScroll, targetPosition));
        virtualScrollLeft = targetPosition;
      }

      programmaticScrollUntil = nowMs() + PROGRAMMATIC_GUARD_MS;
      holdAutoScroll(4600);
      weatherList.scrollTo({
        left: Math.max(0, Math.min(maxScroll, targetPosition)),
        behavior: "smooth",
      });
    },
    { passive: false },
  );

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        holdAutoScroll(1500);
      }
    },
    { passive: true },
  );
  window.addEventListener(
    "resize",
    () => {
      rebuildTicker();
      holdAutoScroll(900);
    },
    { passive: true },
  );
  document.addEventListener(
    "weather:ticker-sync",
    () => {
      rebuildTicker();
      holdAutoScroll(500);
    },
    { passive: true },
  );

  rebuildTicker();
  holdAutoScroll(START_PAUSE_MS);
  startLoop();
}

function startSkyCombat() {
  const scene = document.querySelector(".space-scene");
  const overlay = document.querySelector(".space-overlay");
  const effectsLayer = document.getElementById("skyEffects");
  const furyFlash = document.getElementById("thorFuryFlash");
  const mjolnir =
    overlay?.querySelector(".mjolnir") || scene?.querySelector(".mjolnir");
  const thor =
    overlay?.querySelector(".thor-fly") || scene?.querySelector(".thor-fly");
  const ships = [
    ...document.querySelectorAll(".space-scene .fighter, .space-scene .ufo"),
    ...document.querySelectorAll(".space-overlay .fighter, .space-overlay .ufo"),
  ];

  if (!scene || !effectsLayer || !mjolnir || !ships.length) {
    return;
  }

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = window.matchMedia("(max-width: 700px)");
  if (reduceMotionQuery.matches) {
    return;
  }

  let strikeTimer = null;
  let furyActive = false;
  const hammerCycleMs = 24000;
  const hammerThrowStart = 0.52;
  const hammerThrowEnd = 0.68;
  const hammerStormStart = 0.56;
  const hammerStormEnd = 0.64;
  const hammerCycleOrigin = performance.now();
  let lastHammerStormCycle = -1;
  const weatherCombatConfig = {
    clear: {
      chance: 0.78,
      minDelay: 1800,
      maxDelay: 4200,
      impactScale: 0.92,
      burstChance: 0.18,
      furyChance: 0.08,
    },
    cloudy: {
      chance: 0.84,
      minDelay: 1400,
      maxDelay: 3000,
      impactScale: 1.04,
      burstChance: 0.28,
      furyChance: 0.12,
    },
    rain: {
      chance: 0.9,
      minDelay: 1100,
      maxDelay: 2400,
      impactScale: 1.18,
      burstChance: 0.42,
      furyChance: 0.16,
    },
    temporal: {
      chance: 0.96,
      minDelay: 700,
      maxDelay: 1700,
      impactScale: 1.32,
      burstChance: 0.58,
      furyChance: 0.22,
    },
    tempestade: {
      chance: 0.99,
      minDelay: 460,
      maxDelay: 1200,
      impactScale: 1.46,
      burstChance: 0.72,
      furyChance: 0.3,
    },
  };

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function trimEffects(maxNodes = mobileQuery.matches ? 70 : 160) {
    while (effectsLayer.childElementCount > maxNodes) {
      effectsLayer.firstElementChild?.remove();
    }
  }

  function getHammerCycleProgress() {
    const elapsed = performance.now() - hammerCycleOrigin;
    return ((elapsed % hammerCycleMs) + hammerCycleMs) % hammerCycleMs / hammerCycleMs;
  }

  function getHammerCycleIndex() {
    return Math.floor((performance.now() - hammerCycleOrigin) / hammerCycleMs);
  }

  function isHammerThrowing(progress = getHammerCycleProgress()) {
    if (furyActive) {
      return true;
    }
    return progress >= hammerThrowStart && progress <= hammerThrowEnd;
  }

  function isHammerStormWindow(progress = getHammerCycleProgress()) {
    if (furyActive) {
      return true;
    }
    return progress >= hammerStormStart && progress <= hammerStormEnd;
  }

  function syncHammerAttackClass(progress = getHammerCycleProgress()) {
    overlay?.classList.toggle("hammer-throwing", isHammerThrowing(progress));
    overlay?.classList.toggle("hammer-storm", isHammerStormWindow(progress));
  }

  function getCombatConfig() {
    const weather = document.body.dataset.weather || "clear";
    const base = weatherCombatConfig[weather] || weatherCombatConfig.clear;
    if (!mobileQuery.matches) {
      return base;
    }
    return {
      chance: Math.min(0.9, base.chance * 0.88),
      minDelay: base.minDelay * 1.55,
      maxDelay: base.maxDelay * 1.85,
      impactScale: base.impactScale * 0.9,
      burstChance: base.burstChance * 0.55,
      furyChance: base.furyChance * 0.6,
    };
  }

  function isOnScreen(rect) {
    return rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  }

  function getAvailableTargets() {
    const now = performance.now();
    return ships.filter((ship) => {
      if (ship.classList.contains("ship-gone")) {
        return false;
      }

      const cooldownUntil = Number(ship.dataset.cooldownUntil || 0);
      if (now < cooldownUntil) {
        return false;
      }

      const style = window.getComputedStyle(ship);
      if (style.display === "none" || style.visibility === "hidden") {
        return false;
      }

      const rect = ship.getBoundingClientRect();
      return isOnScreen(rect);
    });
  }

  function createStrike(fromX, fromY, targetX, targetY) {
    const dx = targetX - fromX;
    const dy = targetY - fromY;
    const strike = document.createElement("span");
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    trimEffects();
    strike.className = "mjolnir-strike";
    strike.style.setProperty("--strike-x", `${fromX}px`);
    strike.style.setProperty("--strike-y", `${fromY}px`);
    strike.style.setProperty("--strike-length", `${length}px`);
    strike.style.setProperty("--strike-angle", `${angle}deg`);
    effectsLayer.appendChild(strike);

    window.setTimeout(() => strike.remove(), 420);
  }

  function createImpact(x, y, impactScale) {
    const impact = document.createElement("span");
    const size = randomRange(10, 16) * impactScale;
    trimEffects();
    impact.className = "ship-impact";
    impact.style.setProperty("--impact-x", `${x}px`);
    impact.style.setProperty("--impact-y", `${y}px`);
    impact.style.setProperty("--impact-size", `${size}px`);
    effectsLayer.appendChild(impact);
    window.setTimeout(() => impact.remove(), 520);
  }

  function createDust(x, y, impactScale) {
    const dustCount = Math.max(8, Math.round(randomRange(8, 16) * impactScale));

    for (let i = 0; i < dustCount; i += 1) {
      const dust = document.createElement("span");
      trimEffects();
      dust.className = "ship-dust";
      dust.style.setProperty("--dust-origin-x", `${x}px`);
      dust.style.setProperty("--dust-origin-y", `${y}px`);
      dust.style.setProperty("--dust-size", `${randomRange(2, 5)}px`);
      dust.style.setProperty("--dust-x", `${randomRange(-90, 90) * impactScale}px`);
      dust.style.setProperty("--dust-y", `${randomRange(-96, -18) * impactScale}px`);
      dust.style.setProperty("--dust-life", `${randomRange(700, 1300)}ms`);
      effectsLayer.appendChild(dust);
      window.setTimeout(() => dust.remove(), 1600);
    }
  }

  function createWreck(x, y, shipRect, impactScale) {
    const wreck = document.createElement("span");
    trimEffects();
    wreck.className = "ship-wreck";
    wreck.style.setProperty("--wreck-x", `${x}px`);
    wreck.style.setProperty("--wreck-y", `${y}px`);
    wreck.style.setProperty("--wreck-w", `${Math.max(46, shipRect.width * 0.9)}px`);
    wreck.style.setProperty("--wreck-h", `${Math.max(30, shipRect.height * 0.9)}px`);
    wreck.style.setProperty("--wreck-rot", `${randomRange(-24, 24)}deg`);

    const core = document.createElement("span");
    core.className = "ship-wreck-core";
    wreck.appendChild(core);

    const fragments = [
      { className: "piece-a", x: randomRange(-90, -28), y: randomRange(-94, -24), r: randomRange(-210, -70) },
      { className: "piece-b", x: randomRange(-22, 22), y: randomRange(-104, -40), r: randomRange(-160, 160) },
      { className: "piece-c", x: randomRange(30, 94), y: randomRange(-96, -22), r: randomRange(70, 210) },
    ];

    fragments.forEach((fragment) => {
      const piece = document.createElement("span");
      piece.className = `ship-wreck-piece ${fragment.className}`;
      piece.style.setProperty("--frag-x", `${fragment.x * impactScale}px`);
      piece.style.setProperty("--frag-y", `${fragment.y * impactScale}px`);
      piece.style.setProperty("--frag-rot", `${fragment.r}deg`);
      piece.style.setProperty("--frag-life", `${randomRange(700, 1120)}ms`);
      wreck.appendChild(piece);
    });

    effectsLayer.appendChild(wreck);
    window.setTimeout(() => wreck.remove(), 1400);
  }

  function triggerFuryFlash() {
    if (!furyFlash) {
      return;
    }
    furyFlash.classList.remove("active");
    void furyFlash.offsetWidth;
    furyFlash.classList.add("active");
    window.setTimeout(() => furyFlash.classList.remove("active"), 900);
  }

  function triggerShipHit(ship, config, forceHit = false) {
    if (!forceHit && !furyActive && !isHammerThrowing()) {
      return;
    }

    const shipRect = ship.getBoundingClientRect();
    const mjolnirRect = mjolnir.getBoundingClientRect();

    if (!isOnScreen(shipRect)) {
      return;
    }

    const fromX = clamp(
      mjolnirRect.left + mjolnirRect.width * 0.58,
      -40,
      window.innerWidth + 40,
    );
    const fromY = clamp(
      mjolnirRect.top + mjolnirRect.height * 0.42,
      -40,
      window.innerHeight + 40,
    );
    const targetX = shipRect.left + shipRect.width * 0.5;
    const targetY = shipRect.top + shipRect.height * 0.52;

    createStrike(fromX, fromY, targetX, targetY);
    createImpact(targetX, targetY, config.impactScale);
    window.setTimeout(() => createWreck(targetX, targetY, shipRect, config.impactScale), 30);
    window.setTimeout(() => createDust(targetX, targetY, config.impactScale), 70);

    ship.classList.add("ship-gone");
    ship.dataset.cooldownUntil = String(performance.now() + randomRange(5200, 10000));
    window.setTimeout(() => ship.classList.remove("ship-gone"), randomRange(3200, 6200));
  }

  function triggerThorFury(config) {
    if (furyActive) {
      return;
    }

    const targets = getAvailableTargets();
    if (!targets.length) {
      return;
    }

    furyActive = true;
    syncHammerAttackClass();
    thor?.classList.add("fury-hold");
    mjolnir.classList.add("fury-hold");
    triggerFuryFlash();

    const maxTargets = mobileQuery.matches ? 4 : 8;
    const shuffledTargets = [...targets].sort(() => Math.random() - 0.5);
    const chosenTargets = shuffledTargets.slice(0, maxTargets);
    let chainDelay = 0;

    chosenTargets.forEach((ship) => {
      chainDelay += randomRange(80, 180);
      window.setTimeout(() => {
        triggerShipHit(ship, { ...config, impactScale: config.impactScale * 1.3 });
      }, chainDelay);
    });

    window.setTimeout(() => {
      thor?.classList.remove("fury-hold");
      mjolnir.classList.remove("fury-hold");
      furyActive = false;
      syncHammerAttackClass();
    }, mobileQuery.matches ? 900 : 1300);
  }

  function triggerHammerStorm(config, targets) {
    const cycleIndex = getHammerCycleIndex();
    if (cycleIndex === lastHammerStormCycle) {
      return false;
    }

    const weather = document.body.dataset.weather || "clear";
    const weatherExtraTargets =
      weather === "tempestade" ? 4 :
      weather === "temporal" ? 3 :
      weather === "rain" ? 2 : 1;
    const baseTargets = mobileQuery.matches ? 3 : 5;
    const maxTargets = Math.min(targets.length, baseTargets + weatherExtraTargets);

    if (!maxTargets) {
      return false;
    }

    lastHammerStormCycle = cycleIndex;
    triggerFuryFlash();

    const chosenTargets = [...targets]
      .sort(() => Math.random() - 0.5)
      .slice(0, maxTargets);

    let waveDelay = 0;
    chosenTargets.forEach((ship, index) => {
      waveDelay += randomRange(18, 70);
      window.setTimeout(() => {
        triggerShipHit(ship, {
          ...config,
          impactScale: config.impactScale * (index < 3 ? 1.34 : 1.18),
        }, true);
      }, waveDelay);
    });

    return true;
  }

  function runSkyCombatCycle() {
    const cycleProgress = getHammerCycleProgress();
    syncHammerAttackClass(cycleProgress);

    if (document.hidden) {
      scheduleNextCycle();
      return;
    }

    const config = getCombatConfig();
    const targets = getAvailableTargets();

    if (!targets.length) {
      scheduleNextCycle(560, 1200);
      return;
    }

    if (!furyActive && !isHammerThrowing(cycleProgress)) {
      scheduleNextCycle(280, 620);
      return;
    }

    if (!furyActive && isHammerStormWindow(cycleProgress) && triggerHammerStorm(config, targets)) {
      scheduleNextCycle(180, 360);
      return;
    }

    if (!furyActive && Math.random() < config.furyChance) {
      triggerThorFury(config);
      scheduleNextCycle(config.minDelay * 1.15, config.maxDelay * 1.45);
      return;
    }

    if (Math.random() < config.chance) {
      const targetIndex = (Math.random() * targets.length) | 0;
      const target = targets[targetIndex];
      triggerShipHit(target, config);

      if (targets.length > 1 && Math.random() < config.burstChance) {
        const fallbackTargets = targets.filter((candidate, index) => index !== targetIndex);
        const burstTarget = fallbackTargets[(Math.random() * fallbackTargets.length) | 0];
        if (burstTarget) {
          window.setTimeout(() => triggerShipHit(burstTarget, config), randomRange(120, 280));
        }
      }
    }

    scheduleNextCycle();
  }

  function scheduleNextCycle(minOverride, maxOverride) {
    const config = getCombatConfig();
    const minDelay = minOverride ?? config.minDelay;
    const maxDelay = maxOverride ?? config.maxDelay;
    if (strikeTimer) {
      window.clearTimeout(strikeTimer);
    }
    strikeTimer = window.setTimeout(
      runSkyCombatCycle,
      randomRange(minDelay, maxDelay),
    );
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (strikeTimer) {
        window.clearTimeout(strikeTimer);
      }
      return;
    }
    syncHammerAttackClass();
    scheduleNextCycle();
  });

  window.setInterval(syncHammerAttackClass, 180);
  syncHammerAttackClass();
  scheduleNextCycle();
}

function startExpenseModule() {
  const expenseForm = document.getElementById("expenseForm");
  const expenseName = document.getElementById("expenseName");
  const expenseValue = document.getElementById("expenseValue");
  const expenseTableBody = document.getElementById("expenseTableBody");
  const totalValue = document.getElementById("totalValue");
  const splitCount = document.getElementById("splitCount");
  const splitValue = document.getElementById("splitValue");
  const reportDate = document.getElementById("reportDate");
  const clearExpensesButton = document.getElementById("clearExpenses");
  const calculateSplitButton = document.getElementById("calculateSplit");
  const saveImageButton = document.getElementById("saveImage");
  const savePdfButton = document.getElementById("savePdf");
  const reportArea = document.getElementById("reportArea");
  const expenses = [];

  function updateReportDate() {
    reportDate.textContent = `Atualizado em ${new Date().toLocaleString("pt-BR")}`;
  }

  function getTotalExpenses() {
    return expenses.reduce((sum, item) => sum + item.value, 0);
  }

  function calculateSplit(showPulse = true) {
    const total = getTotalExpenses();
    const count = Number(splitCount.value || 1);
    const result = total / count;
    splitValue.textContent = formatCurrency(result);

    if (showPulse) {
      splitValue.animate(
        [
          { transform: "scale(1)", opacity: 0.7 },
          { transform: "scale(1.04)", opacity: 1 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 320, easing: "ease-out" },
      );
    }
  }

  function renderExpenses() {
    expenseTableBody.innerHTML = "";

    if (!expenses.length) {
      const emptyRow = document.createElement("tr");
      emptyRow.innerHTML = "<td colspan='3'>Nenhum gasto cadastrado ainda.</td>";
      expenseTableBody.appendChild(emptyRow);
    } else {
      expenses.forEach((expense, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${expense.name}</td>
          <td>${formatCurrency(expense.value)}</td>
          <td><button class="delete-btn" type="button" data-index="${index}">Remover</button></td>
        `;
        expenseTableBody.appendChild(row);
      });
    }

    totalValue.textContent = formatCurrency(getTotalExpenses());
    calculateSplit(false);
    updateReportDate();
  }

  async function captureReportCanvas() {
    await new Promise((resolve) => setTimeout(resolve, 60));
    return window.html2canvas(reportArea, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#08111f",
    });
  }

  async function runButtonAction(button, action) {
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Gerando...";
    try {
      await action();
    } catch (error) {
      button.textContent = "Falha";
      await new Promise((resolve) => setTimeout(resolve, 700));
    } finally {
      button.textContent = originalText;
      button.disabled = false;
    }
  }

  expenseForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = expenseName.value.trim();
    const value = Number(expenseValue.value.replace(",", "."));
    if (!name || Number.isNaN(value) || value < 0) {
      return;
    }

    expenses.push({ name, value });
    expenseForm.reset();
    expenseName.focus();
    renderExpenses();
  });

  expenseTableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-index]");
    if (!button) {
      return;
    }
    const index = Number(button.dataset.index);
    if (!Number.isNaN(index)) {
      expenses.splice(index, 1);
      renderExpenses();
    }
  });

  clearExpensesButton.addEventListener("click", () => {
    expenses.length = 0;
    renderExpenses();
  });

  calculateSplitButton.addEventListener("click", () => calculateSplit(true));
  splitCount.addEventListener("change", () => calculateSplit(false));

  saveImageButton.addEventListener("click", () =>
    runButtonAction(saveImageButton, async () => {
      const canvas = await captureReportCanvas();
      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = `ap102-gastos-${Date.now()}.png`;
      link.click();
    }),
  );

  savePdfButton.addEventListener("click", () =>
    runButtonAction(savePdfButton, async () => {
      const { jsPDF } = window.jspdf || {};
      if (!jsPDF) {
        throw new Error("jsPDF indisponível.");
      }

      const canvas = await captureReportCanvas();
      const image = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const width = canvas.width * ratio;
      const height = canvas.height * ratio;
      const x = (pageWidth - width) / 2;
      const y = 8;
      pdf.addImage(image, "PNG", x, y, width, height, undefined, "FAST");
      pdf.save(`ap102-gastos-${Date.now()}.pdf`);
    }),
  );

  renderExpenses();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function readStoredNumber(key, fallback = 0) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStoredNumber(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch (error) {
    // Ignore storage errors in private mode.
  }
}

function startGameArea() {
  const stage = document.getElementById("gameStage");
  const tabs = [...document.querySelectorAll(".game-tab[data-game-tab]")];
  const panels = [...document.querySelectorAll(".game-panel[data-game-panel]")];
  const fullscreenButton = document.getElementById("toggleGameFullscreen");

  let activeGame = "tetris";
  let gameApis = {};

  function isPortraitModeActive() {
    return document.fullscreenElement === stage || stage.classList.contains("portrait-fallback");
  }

  async function tryLockPortrait() {
    if (screen.orientation?.lock) {
      try {
        await screen.orientation.lock("portrait");
      } catch (error) {
        // Ignore: lock is not supported in all browsers.
      }
    }
  }

  function tryUnlockPortrait() {
    if (screen.orientation?.unlock) {
      try {
        screen.orientation.unlock();
      } catch (error) {
        // Ignore: unlock is not supported in all browsers.
      }
    }
  }

  function updateFullscreenButton() {
    fullscreenButton.textContent = isPortraitModeActive()
      ? "Sair da Tela Cheia"
      : "Tela Cheia Vertical";
  }

  function updateTabsAndPanels() {
    tabs.forEach((tab) => {
      const selected = tab.dataset.gameTab === activeGame;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });

    panels.forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.gamePanel === activeGame);
    });
  }

  function syncGameState() {
    if (gameApis.tetris) {
      gameApis.tetris.setActive(activeGame === "tetris");
    }
    if (gameApis.invaders) {
      gameApis.invaders.setActive(activeGame === "invaders");
    }
  }

  function switchGame(nextGame) {
    if (nextGame === activeGame) {
      return;
    }
    activeGame = nextGame;
    updateTabsAndPanels();
    syncGameState();
  }

  async function enterPortraitMode() {
    let enteredNativeFullscreen = false;

    if (stage.requestFullscreen) {
      try {
        await stage.requestFullscreen();
        enteredNativeFullscreen = true;
      } catch (error) {
        enteredNativeFullscreen = false;
      }
    }

    stage.classList.add("fullscreen-mode");
    document.body.classList.add("game-focus");

    if (!enteredNativeFullscreen) {
      stage.classList.add("portrait-fallback");
    }

    await tryLockPortrait();
    updateFullscreenButton();
  }

  async function exitPortraitMode() {
    if (document.fullscreenElement === stage) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        // Ignore: browser can block this in edge cases.
      }
    }

    stage.classList.remove("portrait-fallback", "fullscreen-mode");
    document.body.classList.remove("game-focus");
    tryUnlockPortrait();
    updateFullscreenButton();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchGame(tab.dataset.gameTab));
  });

  fullscreenButton.addEventListener("click", async () => {
    if (isPortraitModeActive()) {
      await exitPortraitMode();
    } else {
      await enterPortraitMode();
    }
  });

  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement !== stage && !stage.classList.contains("portrait-fallback")) {
      stage.classList.remove("fullscreen-mode");
      document.body.classList.remove("game-focus");
      tryUnlockPortrait();
    }
    updateFullscreenButton();
  });

  updateTabsAndPanels();
  updateFullscreenButton();

  return {
    getActiveGame: () => activeGame,
    attachApis(apis) {
      gameApis = apis;
      syncGameState();
    },
  };
}

function startTetris(getActiveGame) {
  const canvas = document.getElementById("tetrisCanvas");
  const context = canvas.getContext("2d");
  const nextCanvas = document.getElementById("tetrisNextPiece");
  const nextContext = nextCanvas.getContext("2d");
  const overlayStartBtn = document.getElementById("tetrisOverlayStart");
  const scoreEl = document.getElementById("tetrisScore");
  const highScoreEl = document.getElementById("tetrisHighScore");
  const restartBtn = document.getElementById("restartTetris");
  const togglePauseBtn = document.getElementById("toggleTetrisPause");
  const gameStatusEl = document.getElementById("tetrisStatus");
  const touchButtons = [...document.querySelectorAll("#panelTetris .tetris-touch-btn[data-action]")];

  const boardWidth = 10;
  const boardHeight = 20;
  const blockSize = 30;
  context.scale(blockSize, blockSize);
  nextContext.scale(30, 30);

  const arena = createMatrix(boardWidth, boardHeight);
  const colors = [
    null,
    "#00e5ff",
    "#58ffb9",
    "#ffd166",
    "#ff7b7b",
    "#76ff6e",
    "#ffa94d",
    "#c98cff",
  ];

  const player = {
    pos: { x: 0, y: 0 },
    matrix: null,
    nextMatrix: null,
    score: 0,
  };

  let dropCounter = 0;
  let dropInterval = 700;
  let lastTime = 0;
  let isPaused = true;
  let hasGameOver = false;
  let gestureStart = null;
  const holdTimers = new Map();
  let highScore = readStoredNumber("ap102_tetris_highscore", 0);

  function showStartOverlay(text = "START") {
    overlayStartBtn.textContent = text;
    overlayStartBtn.classList.remove("hidden");
  }

  function hideStartOverlay() {
    overlayStartBtn.classList.add("hidden");
  }

  function clearHolds() {
    holdTimers.forEach((timer) => clearInterval(timer));
    holdTimers.clear();
    touchButtons.forEach((button) => button.classList.remove("pressed"));
  }

  function createMatrix(width, height) {
    const matrix = [];
    while (height > 0) {
      matrix.push(new Array(width).fill(0));
      height -= 1;
    }
    return matrix;
  }

  function createPiece(type) {
    switch (type) {
      case "T":
        return [
          [0, 1, 0],
          [1, 1, 1],
          [0, 0, 0],
        ];
      case "O":
        return [
          [2, 2],
          [2, 2],
        ];
      case "L":
        return [
          [0, 0, 3],
          [3, 3, 3],
          [0, 0, 0],
        ];
      case "J":
        return [
          [4, 0, 0],
          [4, 4, 4],
          [0, 0, 0],
        ];
      case "I":
        return [
          [0, 0, 0, 0],
          [5, 5, 5, 5],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ];
      case "S":
        return [
          [0, 6, 6],
          [6, 6, 0],
          [0, 0, 0],
        ];
      default:
        return [
          [7, 7, 0],
          [0, 7, 7],
          [0, 0, 0],
        ];
    }
  }

  function collide(board, currentPlayer) {
    const [matrix, pos] = [currentPlayer.matrix, currentPlayer.pos];
    for (let y = 0; y < matrix.length; y += 1) {
      for (let x = 0; x < matrix[y].length; x += 1) {
        if (
          matrix[y][x] !== 0 &&
          (board[y + pos.y] && board[y + pos.y][x + pos.x]) !== 0
        ) {
          return true;
        }
      }
    }
    return false;
  }

  function merge(board, currentPlayer) {
    currentPlayer.matrix.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          board[y + currentPlayer.pos.y][x + currentPlayer.pos.x] = value;
        }
      });
    });
  }

  function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = arena.length - 1; y > 0; y -= 1) {
      for (let x = 0; x < arena[y].length; x += 1) {
        if (arena[y][x] === 0) {
          continue outer;
        }
      }

      const row = arena.splice(y, 1)[0].fill(0);
      arena.unshift(row);
      y += 1;
      player.score += rowCount * 10;
      rowCount *= 2;
      if (dropInterval > 260) {
        dropInterval -= 10;
      }
    }
  }

  function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; y += 1) {
      for (let x = 0; x < y; x += 1) {
        [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
      }
    }

    if (dir > 0) {
      matrix.forEach((row) => row.reverse());
    } else {
      matrix.reverse();
    }
  }

  function playerRotate(dir) {
    const originalX = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);

    while (collide(arena, player)) {
      player.pos.x += offset;
      offset = -(offset + (offset > 0 ? 1 : -1));
      if (offset > player.matrix[0].length) {
        rotate(player.matrix, -dir);
        player.pos.x = originalX;
        return;
      }
    }
  }

  function drawGrid(targetContext, width, height, stroke) {
    targetContext.save();
    targetContext.strokeStyle = stroke;
    targetContext.lineWidth = 0.02;
    for (let x = 0; x <= width; x += 1) {
      targetContext.beginPath();
      targetContext.moveTo(x, 0);
      targetContext.lineTo(x, height);
      targetContext.stroke();
    }
    for (let y = 0; y <= height; y += 1) {
      targetContext.beginPath();
      targetContext.moveTo(0, y);
      targetContext.lineTo(width, y);
      targetContext.stroke();
    }
    targetContext.restore();
  }

  function drawCell(targetContext, x, y, color) {
    const inset = 0.06;
    const size = 0.88;
    targetContext.fillStyle = color;
    targetContext.fillRect(x + inset, y + inset, size, size);
    targetContext.fillStyle = "rgba(255, 255, 255, 0.18)";
    targetContext.fillRect(x + 0.12, y + 0.12, 0.74, 0.18);
    targetContext.strokeStyle = "rgba(3, 9, 17, 0.7)";
    targetContext.lineWidth = 0.04;
    targetContext.strokeRect(x + inset, y + inset, size, size);
  }

  function drawMatrix(matrix, offset, targetContext = context) {
    matrix.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value !== 0) {
          drawCell(targetContext, x + offset.x, y + offset.y, colors[value]);
        }
      });
    });
  }

  function drawNextPiece() {
    nextContext.fillStyle = "#060d1a";
    nextContext.fillRect(0, 0, 4, 4);
    drawGrid(nextContext, 4, 4, "rgba(73, 215, 255, 0.12)");
    if (!player.nextMatrix) {
      return;
    }
    const offsetX = (4 - player.nextMatrix[0].length) / 2;
    const offsetY = (4 - player.nextMatrix.length) / 2;
    drawMatrix(player.nextMatrix, { x: offsetX, y: offsetY }, nextContext);
  }

  function draw() {
    context.fillStyle = "#050a14";
    context.fillRect(0, 0, boardWidth, boardHeight);
    drawGrid(context, boardWidth, boardHeight, "rgba(73, 215, 255, 0.08)");
    drawMatrix(arena, { x: 0, y: 0 });
    if (player.matrix) {
      drawMatrix(player.matrix, player.pos);
    }
    drawNextPiece();
  }

  function updateScore() {
    scoreEl.textContent = String(player.score);
    if (player.score > highScore) {
      highScore = player.score;
      writeStoredNumber("ap102_tetris_highscore", highScore);
    }
    highScoreEl.textContent = String(highScore);
  }

  function setGameStatus(text) {
    gameStatusEl.textContent = text;
  }

  function randomPiece() {
    const pieces = "TJLOSZI";
    return createPiece(pieces[(pieces.length * Math.random()) | 0]);
  }

  function playerReset() {
    if (!player.nextMatrix) {
      player.matrix = randomPiece();
      player.nextMatrix = randomPiece();
    } else {
      player.matrix = player.nextMatrix;
      player.nextMatrix = randomPiece();
    }

    player.pos.y = 0;
    player.pos.x =
      ((arena[0].length / 2) | 0) - ((player.matrix[0].length / 2) | 0);

    if (collide(arena, player)) {
      arena.forEach((row) => row.fill(0));
      player.score = 0;
      dropInterval = 700;
      hasGameOver = true;
      isPaused = true;
      clearHolds();
      updateScore();
      togglePauseBtn.textContent = "Retomar";
      setGameStatus("Game over. Reinicie.");
      showStartOverlay("START AGAIN");
    }
  }

  function playerDrop() {
    player.pos.y += 1;
    if (collide(arena, player)) {
      player.pos.y -= 1;
      merge(arena, player);
      playerReset();
      arenaSweep();
      updateScore();
    }
    dropCounter = 0;
  }

  function playerMove(direction) {
    player.pos.x += direction;
    if (collide(arena, player)) {
      player.pos.x -= direction;
    }
  }

  function hardDrop() {
    while (!collide(arena, player)) {
      player.pos.y += 1;
    }
    player.pos.y -= 1;
    merge(arena, player);
    playerReset();
    arenaSweep();
    updateScore();
    dropCounter = 0;
  }

  function runAction(action) {
    if (isPaused || getActiveGame() !== "tetris") {
      return;
    }

    if (action === "left") {
      playerMove(-1);
    } else if (action === "right") {
      playerMove(1);
    } else if (action === "down") {
      playerDrop();
    } else if (action === "rotate") {
      playerRotate(1);
    } else if (action === "drop") {
      hardDrop();
    }
  }

  function startHold(button) {
    const action = button.dataset.action;
    const shouldRepeat = button.dataset.repeat === "true";

    button.classList.add("pressed");
    runAction(action);

    if (!shouldRepeat || holdTimers.has(button)) {
      return;
    }

    const timer = setInterval(() => runAction(action), 120);
    holdTimers.set(button, timer);
  }

  function stopHold(button) {
    button.classList.remove("pressed");
    const timer = holdTimers.get(button);
    if (timer) {
      clearInterval(timer);
      holdTimers.delete(button);
    }
  }

  function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;

    if (!isPaused && getActiveGame() === "tetris") {
      dropCounter += deltaTime;
      if (dropCounter > dropInterval) {
        playerDrop();
      }
    }

    draw();
    requestAnimationFrame(update);
  }

  document.addEventListener("keydown", (event) => {
    if (isPaused || getActiveGame() !== "tetris") {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      playerMove(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      playerMove(1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      playerDrop();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      playerRotate(1);
    } else if (event.key === " ") {
      event.preventDefault();
      hardDrop();
    }
  });

  touchButtons.forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      event.preventDefault();
      startHold(button);
      if (button.setPointerCapture) {
        button.setPointerCapture(event.pointerId);
      }
    });

    ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => {
      button.addEventListener(eventName, () => stopHold(button));
    });
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || getActiveGame() !== "tetris") {
      return;
    }
    event.preventDefault();
    gestureStart = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
    };
  });

  canvas.addEventListener("pointerup", (event) => {
    if (!gestureStart || event.pointerType === "mouse" || getActiveGame() !== "tetris") {
      return;
    }
    event.preventDefault();

    const dx = event.clientX - gestureStart.x;
    const dy = event.clientY - gestureStart.y;
    const elapsed = performance.now() - gestureStart.time;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    gestureStart = null;

    if (isPaused) {
      return;
    }

    if (absX < 12 && absY < 12) {
      runAction("rotate");
      return;
    }

    if (absX > absY) {
      if (dx > 18) {
        runAction("right");
      } else if (dx < -18) {
        runAction("left");
      }
      return;
    }

    if (dy < -18) {
      runAction("rotate");
      return;
    }

    if (dy > 18) {
      if (dy > 120 || elapsed < 130) {
        runAction("drop");
      } else {
        runAction("down");
      }
    }
  });

  canvas.addEventListener("pointercancel", () => {
    gestureStart = null;
  });

  function resetGame() {
    clearHolds();
    arena.forEach((row) => row.fill(0));
    player.score = 0;
    dropInterval = 700;
    player.nextMatrix = randomPiece();
    hasGameOver = false;
    isPaused = true;
    updateScore();
    playerReset();
    togglePauseBtn.textContent = "Retomar";
    setGameStatus("Pausado. Toque em Retomar.");
    showStartOverlay("START");
  }

  function resumeGame() {
    if (getActiveGame() !== "tetris") {
      return;
    }

    if (hasGameOver) {
      resetGame();
    }

    if (isPaused) {
      isPaused = false;
      togglePauseBtn.textContent = "Pausar";
      setGameStatus("Missão em andamento.");
      hideStartOverlay();
    }
  }

  function pauseGame() {
    isPaused = true;
    clearHolds();
    togglePauseBtn.textContent = "Retomar";
    if (!hasGameOver) {
      setGameStatus("Pausado. Toque em Retomar.");
    }
  }

  restartBtn.addEventListener("click", resetGame);
  overlayStartBtn.addEventListener("click", resumeGame);
  togglePauseBtn.addEventListener("click", () => {
    if (getActiveGame() !== "tetris") {
      return;
    }
    if (isPaused || hasGameOver) {
      resumeGame();
    } else {
      pauseGame();
    }
  });

  playerReset();
  updateScore();
  setGameStatus("Pausado. Toque em Retomar.");
  togglePauseBtn.textContent = "Retomar";
  showStartOverlay("START");
  drawNextPiece();
  update();

  return {
    setActive(active) {
      if (!active) {
        pauseGame();
        if (!hasGameOver) {
          setGameStatus("Pausado. Volte para Tetris.");
        }
      } else if (!hasGameOver && isPaused) {
        setGameStatus("Pausado. Toque em Retomar.");
        showStartOverlay("START");
      }
    },
    startGame() {
      resumeGame();
    },
  };
}

function startSpaceInvaders(getActiveGame) {
  const canvas = document.getElementById("invadersCanvas");
  const context = canvas.getContext("2d");
  const overlayStartBtn = document.getElementById("invadersOverlayStart");
  const scoreEl = document.getElementById("invadersScore");
  const highScoreEl = document.getElementById("invadersHighScore");
  const livesEl = document.getElementById("invadersLives");
  const statusEl = document.getElementById("invadersStatus");
  const restartButton = document.getElementById("restartInvaders");
  const togglePauseButton = document.getElementById("toggleInvadersPause");
  const touchButtons = [...document.querySelectorAll("#panelInvaders .inv-touch-btn[data-action]")];

  const width = canvas.width;
  const height = canvas.height;

  const player = {
    x: width / 2 - 18,
    y: height - 46,
    w: 36,
    h: 16,
    speed: 260,
    hitCooldown: 0,
  };

  const keys = { left: false, right: false, shoot: false };
  const holdTimers = new Map();

  let invaders = [];
  let bullets = [];
  let enemyBullets = [];
  let asteroids = [];
  let invaderDirection = 1;
  let invaderSpeed = 34;
  let shootCooldown = 0;
  let enemyShootCooldown = 0.8;
  let asteroidSpawnCooldown = 1.2;
  let score = 0;
  let lives = 3;
  let isPaused = true;
  let isGameOver = false;
  let isVictory = false;
  let lastTime = 0;
  let pointerStart = null;
  let highScore = readStoredNumber("ap102_invaders_highscore", 0);

  function showStartOverlay(text = "START") {
    overlayStartBtn.textContent = text;
    overlayStartBtn.classList.remove("hidden");
  }

  function hideStartOverlay() {
    overlayStartBtn.classList.add("hidden");
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    if (score > highScore) {
      highScore = score;
      writeStoredNumber("ap102_invaders_highscore", highScore);
    }
    highScoreEl.textContent = String(highScore);
    livesEl.textContent = String(lives);
  }

  function clearHoldTimers() {
    holdTimers.forEach((timer) => clearInterval(timer));
    holdTimers.clear();
    touchButtons.forEach((button) => button.classList.remove("pressed"));
  }

  function createInvaders() {
    const rows = 4;
    const cols = 7;
    const spacingX = 38;
    const spacingY = 30;
    const startX = 32;
    const startY = 56;
    const created = [];

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        created.push({
          x: startX + col * spacingX,
          y: startY + row * spacingY,
          w: 24,
          h: 16,
          row,
          col,
          alive: true,
        });
      }
    }
    return created;
  }

  function resetGame() {
    invaders = createInvaders();
    bullets = [];
    enemyBullets = [];
    asteroids = [];
    invaderDirection = 1;
    invaderSpeed = 34;
    shootCooldown = 0;
    enemyShootCooldown = 0.8;
    asteroidSpawnCooldown = 1.2;
    score = 0;
    lives = 3;
    isPaused = true;
    isGameOver = false;
    isVictory = false;
    keys.left = false;
    keys.right = false;
    keys.shoot = false;
    player.x = width / 2 - player.w / 2;
    player.hitCooldown = 0;
    clearHoldTimers();
    updateHud();
    togglePauseButton.textContent = "Retomar";
    setStatus("Pausado. Toque em Retomar.");
    showStartOverlay("START");
  }

  function firePlayerShot() {
    if (shootCooldown > 0 || isPaused || getActiveGame() !== "invaders") {
      return;
    }

    bullets.push({
      x: player.x + player.w / 2 - 1.5,
      y: player.y - 10,
      w: 3,
      h: 10,
      vy: -420,
    });
    shootCooldown = 0.22;
  }

  function fireEnemyShot() {
    const aliveInvaders = invaders.filter((invader) => invader.alive);
    if (!aliveInvaders.length) {
      return;
    }

    const byColumn = new Map();
    aliveInvaders.forEach((invader) => {
      const existing = byColumn.get(invader.col);
      if (!existing || invader.y > existing.y) {
        byColumn.set(invader.col, invader);
      }
    });

    const shooters = [...byColumn.values()];
    const shooter = shooters[(Math.random() * shooters.length) | 0];
    enemyBullets.push({
      x: shooter.x + shooter.w / 2 - 2,
      y: shooter.y + shooter.h + 4,
      w: 4,
      h: 10,
      vy: 210 + Math.random() * 90,
    });
  }

  function spawnAsteroid() {
    const size = 10 + Math.random() * 14;
    asteroids.push({
      x: Math.random() * (width - size),
      y: -size,
      w: size,
      h: size,
      vx: (Math.random() - 0.5) * 24,
      vy: 60 + Math.random() * 80,
    });
  }

  function rectsIntersect(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function setPauseState(paused) {
    isPaused = paused;
    if (paused) {
      clearHoldTimers();
    }
    togglePauseButton.textContent = isPaused ? "Retomar" : "Pausar";
    if (isGameOver || isVictory) {
      return;
    }
    setStatus(isPaused ? "Pausado. Toque em Retomar." : "Em andamento.");
  }

  function startGame() {
    if (getActiveGame() !== "invaders") {
      return;
    }

    if (isGameOver || isVictory) {
      resetGame();
    }

    clearHoldTimers();
    keys.left = false;
    keys.right = false;
    keys.shoot = false;
    setPauseState(false);
    hideStartOverlay();
  }

  function loseLife() {
    if (player.hitCooldown > 0) {
      return;
    }
    lives -= 1;
    player.hitCooldown = 1;
    updateHud();

    if (lives <= 0) {
      isGameOver = true;
      setPauseState(true);
      setStatus("Game over. Reinicie.");
      showStartOverlay("START AGAIN");
    }
  }

  function runTouchAction(action) {
    if (getActiveGame() !== "invaders" || isPaused || isGameOver || isVictory) {
      return;
    }

    if (action === "left") {
      player.x = clamp(player.x - 18, 0, width - player.w);
    } else if (action === "right") {
      player.x = clamp(player.x + 18, 0, width - player.w);
    } else if (action === "shoot") {
      firePlayerShot();
    }
  }

  function startHold(button) {
    const action = button.dataset.action;
    const shouldRepeat = button.dataset.repeat === "true";

    button.classList.add("pressed");
    runTouchAction(action);

    if (!shouldRepeat || holdTimers.has(button)) {
      return;
    }

    const timer = setInterval(() => runTouchAction(action), 100);
    holdTimers.set(button, timer);
  }

  function stopHold(button) {
    button.classList.remove("pressed");
    const timer = holdTimers.get(button);
    if (timer) {
      clearInterval(timer);
      holdTimers.delete(button);
    }
  }

  function drawBackground() {
    context.fillStyle = "#050a14";
    context.fillRect(0, 0, width, height);

    context.fillStyle = "rgba(73, 215, 255, 0.25)";
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 41 + (performance.now() * 0.01)) % width;
      const y = (i * 71) % height;
      context.fillRect(x, y, 1.6, 1.6);
    }
  }

  function drawPlayer() {
    const glow = player.hitCooldown > 0 ? 0.5 : 1;
    context.save();
    context.globalAlpha = glow;
    context.fillStyle = "#58ffb9";
    context.beginPath();
    context.moveTo(player.x + player.w / 2, player.y);
    context.lineTo(player.x + player.w, player.y + player.h);
    context.lineTo(player.x, player.y + player.h);
    context.closePath();
    context.fill();

    context.fillStyle = "#d8f8ff";
    context.fillRect(player.x + player.w / 2 - 2, player.y + 4, 4, 6);
    context.restore();
  }

  function drawInvaders() {
    invaders.forEach((invader) => {
      if (!invader.alive) {
        return;
      }
      context.fillStyle = invader.row % 2 ? "#49d7ff" : "#76ff6e";
      context.fillRect(invader.x, invader.y, invader.w, invader.h);
      context.fillStyle = "#04131d";
      context.fillRect(invader.x + 4, invader.y + 4, 4, 4);
      context.fillRect(invader.x + invader.w - 8, invader.y + 4, 4, 4);
    });
  }

  function drawBullets() {
    context.fillStyle = "#ffe68b";
    bullets.forEach((bullet) => context.fillRect(bullet.x, bullet.y, bullet.w, bullet.h));

    context.fillStyle = "#ff7b7b";
    enemyBullets.forEach((bullet) => context.fillRect(bullet.x, bullet.y, bullet.w, bullet.h));
  }

  function drawAsteroids() {
    asteroids.forEach((asteroid) => {
      context.fillStyle = "#8ea6bb";
      context.beginPath();
      context.ellipse(
        asteroid.x + asteroid.w / 2,
        asteroid.y + asteroid.h / 2,
        asteroid.w / 2,
        asteroid.h / 2,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
      context.fillStyle = "rgba(255, 255, 255, 0.25)";
      context.fillRect(asteroid.x + asteroid.w * 0.3, asteroid.y + asteroid.h * 0.25, 2, 2);
    });
  }

  function draw() {
    drawBackground();
    drawInvaders();
    drawAsteroids();
    drawBullets();
    drawPlayer();
  }

  function update(delta) {
    if (getActiveGame() !== "invaders" || isPaused || isGameOver || isVictory) {
      draw();
      requestAnimationFrame(loop);
      return;
    }

    if (keys.left) {
      player.x -= player.speed * delta;
    }
    if (keys.right) {
      player.x += player.speed * delta;
    }
    player.x = clamp(player.x, 0, width - player.w);

    if (keys.shoot) {
      firePlayerShot();
    }

    shootCooldown = Math.max(0, shootCooldown - delta);
    enemyShootCooldown -= delta;
    asteroidSpawnCooldown -= delta;
    player.hitCooldown = Math.max(0, player.hitCooldown - delta);

    const aliveInvaders = invaders.filter((invader) => invader.alive);
    if (aliveInvaders.length) {
      const minX = Math.min(...aliveInvaders.map((invader) => invader.x));
      const maxX = Math.max(...aliveInvaders.map((invader) => invader.x + invader.w));

      if (maxX >= width - 8) {
        invaderDirection = -1;
        aliveInvaders.forEach((invader) => {
          invader.y += 16;
        });
      } else if (minX <= 8) {
        invaderDirection = 1;
        aliveInvaders.forEach((invader) => {
          invader.y += 16;
        });
      }

      aliveInvaders.forEach((invader) => {
        invader.x += invaderDirection * invaderSpeed * delta;
      });

      if (enemyShootCooldown <= 0) {
        fireEnemyShot();
        enemyShootCooldown = 0.75 + Math.random() * 0.8;
      }
    }

    if (asteroidSpawnCooldown <= 0) {
      spawnAsteroid();
      asteroidSpawnCooldown = 1.1 + Math.random() * 1.6;
    }

    bullets = bullets
      .map((bullet) => ({ ...bullet, y: bullet.y + bullet.vy * delta }))
      .filter((bullet) => bullet.y + bullet.h > 0);

    enemyBullets = enemyBullets
      .map((bullet) => ({ ...bullet, y: bullet.y + bullet.vy * delta }))
      .filter((bullet) => bullet.y < height + bullet.h);

    asteroids = asteroids
      .map((asteroid) => ({
        ...asteroid,
        x: asteroid.x + asteroid.vx * delta,
        y: asteroid.y + asteroid.vy * delta,
      }))
      .filter((asteroid) => asteroid.y < height + asteroid.h);

    bullets = bullets.filter((bullet) => {
      let bulletRemoved = false;

      invaders.forEach((invader) => {
        if (bulletRemoved || !invader.alive) {
          return;
        }
        if (rectsIntersect(bullet, invader)) {
          invader.alive = false;
          bulletRemoved = true;
          score += 10;
        }
      });

      if (bulletRemoved) {
        return false;
      }

      const asteroidIndex = asteroids.findIndex((asteroid) => rectsIntersect(bullet, asteroid));
      if (asteroidIndex >= 0) {
        asteroids.splice(asteroidIndex, 1);
        score += 3;
        return false;
      }

      return true;
    });

    enemyBullets = enemyBullets.filter((bullet) => {
      if (rectsIntersect(bullet, player)) {
        loseLife();
        return false;
      }
      return true;
    });

    asteroids = asteroids.filter((asteroid) => {
      if (rectsIntersect(asteroid, player)) {
        loseLife();
        return false;
      }
      return true;
    });

    const invaderAtBase = invaders.some(
      (invader) => invader.alive && invader.y + invader.h >= player.y,
    );
    if (invaderAtBase) {
      isGameOver = true;
      setPauseState(true);
      setStatus("Base invadida. Reinicie.");
      showStartOverlay("START AGAIN");
    }

    const remainingInvaders = invaders.filter((invader) => invader.alive).length;
    if (!remainingInvaders) {
      isVictory = true;
      setPauseState(true);
      setStatus("Vitória total.");
      showStartOverlay("START AGAIN");
    } else {
      invaderSpeed = clamp(34 + (28 - remainingInvaders) * 0.9, 34, 96);
    }

    updateHud();
    draw();
    requestAnimationFrame(loop);
  }

  function loop(time = 0) {
    const delta = Math.min((time - lastTime) / 1000, 0.033);
    lastTime = time;
    update(delta);
  }

  touchButtons.forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      event.preventDefault();
      startHold(button);
      if (button.setPointerCapture) {
        button.setPointerCapture(event.pointerId);
      }
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => {
      button.addEventListener(eventName, () => stopHold(button));
    });
  });

  function moveShipToPointer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const canvasX = (relativeX / rect.width) * width;
    player.x = clamp(canvasX - player.w / 2, 0, width - player.w);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || getActiveGame() !== "invaders") {
      return;
    }
    event.preventDefault();
    pointerStart = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
    };
    moveShipToPointer(event.clientX);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!pointerStart || event.pointerType === "mouse" || getActiveGame() !== "invaders") {
      return;
    }
    event.preventDefault();
    moveShipToPointer(event.clientX);
  });

  canvas.addEventListener("pointerup", (event) => {
    if (!pointerStart || event.pointerType === "mouse" || getActiveGame() !== "invaders") {
      return;
    }
    event.preventDefault();

    const dx = Math.abs(event.clientX - pointerStart.x);
    const dy = Math.abs(event.clientY - pointerStart.y);
    const elapsed = performance.now() - pointerStart.time;
    moveShipToPointer(event.clientX);

    if (dx < 12 && dy < 12 && elapsed < 220 && !isPaused && !isGameOver && !isVictory) {
      firePlayerShot();
    }

    pointerStart = null;
  });

  canvas.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  document.addEventListener("keydown", (event) => {
    if (getActiveGame() !== "invaders") {
      return;
    }

    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      keys.left = true;
      event.preventDefault();
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      keys.right = true;
      event.preventDefault();
    } else if (event.key === " " || event.key === "ArrowUp") {
      if (!isPaused && !isGameOver && !isVictory) {
        firePlayerShot();
      }
      keys.shoot = true;
      event.preventDefault();
    }
  });

  document.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      keys.left = false;
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      keys.right = false;
    } else if (event.key === " " || event.key === "ArrowUp") {
      keys.shoot = false;
    }
  });

  restartButton.addEventListener("click", resetGame);
  overlayStartBtn.addEventListener("click", startGame);
  togglePauseButton.addEventListener("click", () => {
    if (getActiveGame() !== "invaders") {
      return;
    }
    if (isPaused || isGameOver || isVictory) {
      startGame();
    } else {
      clearHoldTimers();
      keys.left = false;
      keys.right = false;
      keys.shoot = false;
      setPauseState(true);
    }
  });

  resetGame();
  draw();
  loop();

  return {
    setActive(active) {
      if (!active) {
        setPauseState(true);
        clearHoldTimers();
        keys.left = false;
        keys.right = false;
        keys.shoot = false;
        if (!isGameOver && !isVictory) {
          setStatus("Pausado. Volte para Invaders.");
        }
      } else if (!isGameOver && !isVictory && isPaused) {
        setStatus("Pausado. Toque em Retomar.");
        showStartOverlay("START");
      }
    },
    startGame,
  };
}

startUiEffects();
startLinksAccordion();
loadLiveHeadlines();
startWeatherModule();
startWeatherChipTooltips();
startWeatherQuickControls();
startWeatherAutoScroll();
startSkyCombat();
startExpenseModule();
const gameArea = startGameArea();
const tetrisGame = startTetris(() => gameArea.getActiveGame());
const invadersGame = startSpaceInvaders(() => gameArea.getActiveGame());
gameArea.attachApis({ tetris: tetrisGame, invaders: invadersGame });
