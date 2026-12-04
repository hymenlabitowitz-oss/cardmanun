const CUSTOM_STORAGE_KEY = 'recessarcade_custom_games_v1';

const state = {
  baseGames: [],
  customGames: [],
  activeCategory: 'All',
  searchQuery: '',
  activeGameId: null,
};

const els = {
  gamesGrid: document.getElementById('games-grid'),
  catalogCount: document.getElementById('catalog-count'),
  emptyState: document.getElementById('empty-state'),
  searchInput: document.getElementById('game-search'),
  filterButtons: Array.from(document.querySelectorAll('#category-filters .filter-tab')),
  navLinks: Array.from(document.querySelectorAll('.top-nav [data-category-nav]')),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  randomGameBtn: document.getElementById('random-game-btn'),
  heroPlayBtn: document.getElementById('hero-play-btn'),
  featuredLaunchBtn: document.getElementById('featured-launch-btn'),
  featuredTitle: document.getElementById('featured-title'),
  featuredMeta: document.getElementById('featured-meta'),
  featuredDesc: document.getElementById('featured-desc'),
  featuredThumb: document.getElementById('featured-thumb'),
  playerStage: document.getElementById('player-stage'),
  playerTitle: document.getElementById('player-title'),
  playerMeta: document.getElementById('player-meta'),
  playerControlsText: document.getElementById('player-controls-text'),
  playerIframeUrl: document.getElementById('player-iframe-url'),
  gameIframe: document.getElementById('game-iframe'),
  iframeWrapper: document.getElementById('iframe-wrapper'),
  playerReloadBtn: document.getElementById('player-reload-btn'),
  playerFullscreenBtn: document.getElementById('player-fullscreen-btn'),
  playerCloseBtn: document.getElementById('player-close-btn'),
  modal: document.getElementById('custom-game-modal'),
  openAddModalBtn: document.getElementById('open-add-modal-btn'),
  viewJsonBtn: document.getElementById('view-json-btn'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  addGameForm: document.getElementById('add-game-form'),
  inputTitle: document.getElementById('input-title'),
  inputCategory: document.getElementById('input-category'),
  inputControls: document.getElementById('input-controls'),
  inputIframe: document.getElementById('input-iframe'),
  inputDescription: document.getElementById('input-description'),
  resetCustomBtn: document.getElementById('reset-custom-btn'),
  jsonPreviewCode: document.getElementById('json-preview-code'),
  copyJsonBtn: document.getElementById('copy-json-btn'),
};

function getAllGames() {
  return [...state.baseGames, ...state.customGames];
}

function loadCustomGames() {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomGames(games) {
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(games));
  } catch {
    // Ignore storage quota errors
  }
}

function isSafeIframeUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/games/') ||
    trimmed.startsWith('./games/') ||
    trimmed.startsWith('./public/games/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createSvgArtwork(type, title) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 300');
  svg.setAttribute('aria-label', title);
  svg.setAttribute('role', 'img');

  const bg = document.createElementNS(svgNS, 'rect');
  bg.setAttribute('width', '400');
  bg.setAttribute('height', '300');
  bg.setAttribute('fill', '#111722');
  svg.appendChild(bg);

  if (type === 'svg:pong') {
    const centerLine = document.createElementNS(svgNS, 'line');
    centerLine.setAttribute('x1', '200');
    centerLine.setAttribute('y1', '24');
    centerLine.setAttribute('x2', '200');
    centerLine.setAttribute('y2', '276');
    centerLine.setAttribute('stroke', '#334155');
    centerLine.setAttribute('stroke-width', '4');
    centerLine.setAttribute('stroke-dasharray', '12 10');
    svg.appendChild(centerLine);

    const leftPaddle = document.createElementNS(svgNS, 'rect');
    leftPaddle.setAttribute('x', '42');
    leftPaddle.setAttribute('y', '95');
    leftPaddle.setAttribute('width', '14');
    leftPaddle.setAttribute('height', '96');
    leftPaddle.setAttribute('rx', '4');
    leftPaddle.setAttribute('fill', '#f8fafc');
    svg.appendChild(leftPaddle);

    const rightPaddle = document.createElementNS(svgNS, 'rect');
    rightPaddle.setAttribute('x', '344');
    rightPaddle.setAttribute('y', '125');
    rightPaddle.setAttribute('width', '14');
    rightPaddle.setAttribute('height', '96');
    rightPaddle.setAttribute('rx', '4');
    rightPaddle.setAttribute('fill', '#94a3b8');
    svg.appendChild(rightPaddle);

    const trail = document.createElementNS(svgNS, 'line');
    trail.setAttribute('x1', '64');
    trail.setAttribute('y1', '145');
    trail.setAttribute('x2', '266');
    trail.setAttribute('y2', '104');
    trail.setAttribute('stroke', 'rgba(245, 158, 11, 0.35)');
    trail.setAttribute('stroke-width', '6');
    trail.setAttribute('stroke-linecap', 'round');
    svg.appendChild(trail);

    const ball = document.createElementNS(svgNS, 'circle');
    ball.setAttribute('cx', '266');
    ball.setAttribute('cy', '104');
    ball.setAttribute('r', '11');
    ball.setAttribute('fill', '#f59e0b');
    svg.appendChild(ball);
    return svg;
  }

  if (type === 'svg:memory') {
    const colors = ['#1e293b', '#f59e0b', '#1e293b', '#334155', '#334155', '#10b981', '#1e293b', '#f59e0b'];
    const positions = [
      [76, 46],
      [164, 46],
      [252, 46],
      [76, 158],
      [164, 158],
      [252, 158],
    ];
    positions.forEach(([x, y], idx) => {
      const card = document.createElementNS(svgNS, 'rect');
      card.setAttribute('x', String(x));
      card.setAttribute('y', String(y));
      card.setAttribute('width', '72');
      card.setAttribute('height', '92');
      card.setAttribute('rx', '8');
      card.setAttribute('fill', idx === 1 || idx === 5 ? '#1b2433' : '#161f2d');
      card.setAttribute('stroke', idx === 1 ? '#f59e0b' : idx === 5 ? '#10b981' : '#334155');
      card.setAttribute('stroke-width', '2');
      svg.appendChild(card);

      if (idx === 1) {
        const diamond = document.createElementNS(svgNS, 'polygon');
        diamond.setAttribute('points', `${x + 36},${y + 24} ${x + 54},${y + 46} ${x + 36},${y + 68} ${x + 18},${y + 46}`);
        diamond.setAttribute('fill', '#f59e0b');
        svg.appendChild(diamond);
      } else if (idx === 5) {
        const ring = document.createElementNS(svgNS, 'circle');
        ring.setAttribute('cx', String(x + 36));
        ring.setAttribute('cy', String(y + 46));
        ring.setAttribute('r', '16');
        ring.setAttribute('fill', 'none');
        ring.setAttribute('stroke', '#10b981');
        ring.setAttribute('stroke-width', '5');
        svg.appendChild(ring);
      } else {
        const dot = document.createElementNS(svgNS, 'rect');
        dot.setAttribute('x', String(x + 28));
        dot.setAttribute('y', String(y + 38));
        dot.setAttribute('width', '16');
        dot.setAttribute('height', '16');
        dot.setAttribute('rx', '3');
        dot.setAttribute('fill', colors[idx]);
        svg.appendChild(dot);
      }
    });
    return svg;
  }

  // Generic custom iframe artwork
  const frame = document.createElementNS(svgNS, 'rect');
  frame.setAttribute('x', '52');
  frame.setAttribute('y', '44');
  frame.setAttribute('width', '296');
  frame.setAttribute('height', '212');
  frame.setAttribute('rx', '12');
  frame.setAttribute('fill', '#171e2b');
  frame.setAttribute('stroke', '#334155');
  frame.setAttribute('stroke-width', '2');
  svg.appendChild(frame);

  const playTriangle = document.createElementNS(svgNS, 'polygon');
  playTriangle.setAttribute('points', '178,116 178,184 236,150');
  playTriangle.setAttribute('fill', '#f59e0b');
  svg.appendChild(playTriangle);

  return svg;
}

function createThumbFallback(title) {
  const fallback = document.createElement('div');
  fallback.className = 'thumb-fallback';
  const label = document.createElement('span');
  label.textContent = title;
  fallback.appendChild(label);
  return fallback;
}

function renderThumbnail(game) {
  const wrapper = document.createElement('div');
  wrapper.className = 'card-thumb';

  if (game.thumbnail && game.thumbnail.startsWith('svg:')) {
    wrapper.appendChild(createSvgArtwork(game.thumbnail, game.title));
    return wrapper;
  }

  if (game.thumbnail) {
    const img = document.createElement('img');
    img.src = game.thumbnail;
    img.alt = `${game.title} game preview`;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      wrapper.replaceChildren(createThumbFallback(game.title));
    });
    wrapper.appendChild(img);
    return wrapper;
  }

  wrapper.appendChild(createSvgArtwork('svg:custom', game.title));
  return wrapper;
}

function getFilteredGames() {
  const query = state.searchQuery.trim().toLowerCase();
  return getAllGames().filter((game) => {
    const matchesCategory =
      state.activeCategory === 'All' ||
      game.category.toLowerCase() === state.activeCategory.toLowerCase();
    const matchesQuery =
      !query ||
      game.title.toLowerCase().includes(query) ||
      game.category.toLowerCase().includes(query) ||
      (game.description && game.description.toLowerCase().includes(query));
    return matchesCategory && matchesQuery;
  });
}

function renderCatalog() {
  const allGames = getAllGames();
  const filtered = getFilteredGames();

  els.gamesGrid.replaceChildren();

  const totalLabel = `${filtered.length} of ${allGames.length} games`;
  els.catalogCount.textContent =
    state.activeCategory === 'All'
      ? `${totalLabel} ready in iframe`
      : `${totalLabel} in ${state.activeCategory}`;

  if (filtered.length === 0) {
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;

  filtered.forEach((game) => {
    const card = document.createElement('article');
    card.className = 'game-card';
    if (game.id === state.activeGameId) {
      card.classList.add('is-playing');
    }

    card.appendChild(renderThumbnail(game));

    const body = document.createElement('div');
    body.className = 'card-body';

    const meta = document.createElement('p');
    meta.className = 'card-meta';
    meta.textContent = `${game.category} · ${game.controls || 'Keyboard / Mouse'}`;

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = game.title;

    const desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = game.description || 'Playable directly inside the iframe viewport.';

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className =
      game.id === state.activeGameId
        ? 'btn btn-primary card-play-btn'
        : 'btn btn-secondary card-play-btn';
    playBtn.textContent = game.id === state.activeGameId ? 'Playing Now' : 'Play Now';
    playBtn.addEventListener('click', () => launchGame(game));

    actions.appendChild(playBtn);
    body.append(meta, title, desc, actions);
    card.appendChild(body);
    els.gamesGrid.appendChild(card);
  });
}

function updateCategoryUI(category) {
  state.activeCategory = category;

  els.filterButtons.forEach((btn) => {
    const isActive = btn.dataset.category === category;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  els.navLinks.forEach((link) => {
    const isActive = link.dataset.categoryNav === category;
    link.classList.toggle('is-active', isActive);
  });

  renderCatalog();
}

function launchGame(game) {
  if (!game || !isSafeIframeUrl(game.iframe)) return;

  state.activeGameId = game.id;
  els.playerTitle.textContent = game.title;
  els.playerMeta.textContent = `${game.category} · ${game.description || 'Active iframe session'}`;
  els.playerControlsText.textContent = `Controls: ${game.controls || 'Keyboard / Mouse'}`;
  els.playerIframeUrl.textContent = `iframe: ${game.iframe}`;
  els.gameIframe.title = `${game.title} Game Viewport`;
  els.gameIframe.src = game.iframe;
  els.playerStage.hidden = false;

  renderCatalog();

  els.playerStage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  els.gameIframe.focus();
}

function closePlayer() {
  state.activeGameId = null;
  els.gameIframe.removeAttribute('src');
  els.playerStage.hidden = true;
  renderCatalog();
}

function reloadPlayer() {
  const current = getAllGames().find((g) => g.id === state.activeGameId);
  if (!current) return;
  els.gameIframe.removeAttribute('src');
  window.setTimeout(() => {
    els.gameIframe.src = current.iframe;
    els.gameIframe.focus();
  }, 40);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    if (els.iframeWrapper.requestFullscreen) {
      els.iframeWrapper.requestFullscreen().catch(() => {});
    }
  } else if (document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

function updateFeaturedSection() {
  const featured = getAllGames()[0];
  if (!featured) return;

  els.featuredTitle.textContent = featured.title;
  els.featuredMeta.textContent = `Featured · ${featured.category} · ${featured.controls}`;
  els.featuredDesc.textContent = featured.description;
  if (featured.thumbnail && !featured.thumbnail.startsWith('svg:')) {
    els.featuredThumb.src = featured.thumbnail;
    els.featuredThumb.alt = `${featured.title} preview`;
  }
}

function updateJsonPreview() {
  els.jsonPreviewCode.textContent = JSON.stringify(getAllGames(), null, 2);
}

function openModal(scrollToJson = false) {
  updateJsonPreview();
  els.modal.showModal();
  if (scrollToJson) {
    els.jsonPreviewCode.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function wireEvents() {
  els.searchInput.addEventListener('input', (event) => {
    state.searchQuery = event.target.value;
    renderCatalog();
  });

  els.filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCategoryUI(btn.dataset.category || 'All');
    });
  });

  els.navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const cat = link.dataset.categoryNav || 'All';
      updateCategoryUI(cat);
    });
  });

  els.resetFiltersBtn.addEventListener('click', () => {
    state.searchQuery = '';
    els.searchInput.value = '';
    updateCategoryUI('All');
  });

  els.randomGameBtn.addEventListener('click', () => {
    const games = getAllGames();
    if (games.length === 0) return;
    const pool =
      games.length > 1 ? games.filter((g) => g.id !== state.activeGameId) : games;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    launchGame(pick);
  });

  const launchFeatured = () => {
    const featured = getAllGames()[0];
    if (featured) launchGame(featured);
  };

  els.heroPlayBtn.addEventListener('click', launchFeatured);
  els.featuredLaunchBtn.addEventListener('click', launchFeatured);

  els.playerReloadBtn.addEventListener('click', reloadPlayer);
  els.playerFullscreenBtn.addEventListener('click', toggleFullscreen);
  els.playerCloseBtn.addEventListener('click', closePlayer);

  els.openAddModalBtn.addEventListener('click', () => openModal(false));
  els.viewJsonBtn.addEventListener('click', () => openModal(true));
  els.closeModalBtn.addEventListener('click', () => els.modal.close());

  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) {
      els.modal.close();
    }
  });

  els.addGameForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = els.inputTitle.value.trim();
    const category = els.inputCategory.value;
    const iframe = els.inputIframe.value.trim();
    const controls = els.inputControls.value.trim() || 'Keyboard / Mouse';
    const description =
      els.inputDescription.value.trim() || 'Custom iframe game added to your local catalog.';

    if (!title || !isSafeIframeUrl(iframe)) return;

    const newGame = {
      id: `custom-${Date.now()}`,
      title,
      category,
      controls,
      description,
      thumbnail: 'svg:custom',
      iframe,
    };

    state.customGames.push(newGame);
    saveCustomGames(state.customGames);
    els.addGameForm.reset();
    updateJsonPreview();
    renderCatalog();
    els.modal.close();
    launchGame(newGame);
  });

  els.resetCustomBtn.addEventListener('click', () => {
    state.customGames = [];
    saveCustomGames([]);
    updateJsonPreview();
    renderCatalog();
  });

  els.copyJsonBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(getAllGames(), null, 2));
      const original = els.copyJsonBtn.textContent;
      els.copyJsonBtn.textContent = 'Copied';
      window.setTimeout(() => {
        els.copyJsonBtn.textContent = original;
      }, 1600);
    } catch {
      // Fallback selection
      const range = document.createRange();
      range.selectNodeContents(els.jsonPreviewCode);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  });
}

async function loadGamesCatalog() {
  const candidates = ['./games.json', './public/games.json'];
  for (const url of candidates) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        if (url.includes('/public/')) {
          return list.map((g) => ({
            ...g,
            iframe: typeof g.iframe === 'string' && g.iframe.startsWith('./games/')
              ? g.iframe.replace('./games/', './public/games/')
              : g.iframe,
          }));
        }
        return list;
      }
    } catch {
      // Try next candidate
    }
  }
  throw new Error('Unable to load games.json');
}

async function init() {
  state.customGames = loadCustomGames();
  wireEvents();

  try {
    state.baseGames = await loadGamesCatalog();
    updateFeaturedSection();
    updateCategoryUI('All');
  } catch (err) {
    els.catalogCount.textContent = 'Unable to load games.json';
    els.emptyState.hidden = false;
    console.error('Failed to load games.json:', err);
  }
}

init();
