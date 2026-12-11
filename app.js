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
  emptyTitle: document.getElementById('empty-title'),
  emptyDesc: document.getElementById('empty-desc'),
  searchInput: document.getElementById('game-search'),
  filterButtons: Array.from(document.querySelectorAll('#category-filters .filter-tab')),
  navLinks: Array.from(document.querySelectorAll('.top-nav [data-category-nav]')),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  randomGameBtn: document.getElementById('random-game-btn'),
  heroPlayBtn: document.getElementById('hero-play-btn'),
  featuredCard: document.getElementById('hero-featured-card'),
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

function extractIframeSrc(rawInput) {
  const value = String(rawInput || '').trim();
  if (!value) return '';
  if (value.toLowerCase().includes('<iframe')) {
    const match = value.match(/src\s*=\s*["']([^"']+)["']/i);
    if (match && match[1]) {
      const doc = new DOMParser().parseFromString(match[1], 'text/html');
      return (doc.documentElement.textContent || match[1]).trim();
    }
  }
  return value;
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

  if (type === 'svg:build-royale') {
    const sky = document.createElementNS(svgNS, 'rect');
    sky.setAttribute('width', '400');
    sky.setAttribute('height', '220');
    sky.setAttribute('fill', '#1c3b5a');
    svg.appendChild(sky);

    const grass = document.createElementNS(svgNS, 'rect');
    grass.setAttribute('y', '210');
    grass.setAttribute('width', '400');
    grass.setAttribute('height', '90');
    grass.setAttribute('fill', '#2d6a3e');
    svg.appendChild(grass);

    const wall = document.createElementNS(svgNS, 'rect');
    wall.setAttribute('x', '104');
    wall.setAttribute('y', '128');
    wall.setAttribute('width', '76');
    wall.setAttribute('height', '86');
    wall.setAttribute('rx', '4');
    wall.setAttribute('fill', '#c99a5b');
    wall.setAttribute('stroke', '#8a5a2b');
    wall.setAttribute('stroke-width', '3');
    svg.appendChild(wall);

    const ramp = document.createElementNS(svgNS, 'polygon');
    ramp.setAttribute('points', '180,214 274,214 274,132');
    ramp.setAttribute('fill', '#d6a966');
    ramp.setAttribute('stroke', '#8a5a2b');
    ramp.setAttribute('stroke-width', '3');
    svg.appendChild(ramp);

    const chest = document.createElementNS(svgNS, 'rect');
    chest.setAttribute('x', '286');
    chest.setAttribute('y', '186');
    chest.setAttribute('width', '42');
    chest.setAttribute('height', '28');
    chest.setAttribute('rx', '4');
    chest.setAttribute('fill', '#f59e0b');
    chest.setAttribute('stroke', '#92400e');
    chest.setAttribute('stroke-width', '3');
    svg.appendChild(chest);

    const crossRing = document.createElementNS(svgNS, 'circle');
    crossRing.setAttribute('cx', '200');
    crossRing.setAttribute('cy', '96');
    crossRing.setAttribute('r', '22');
    crossRing.setAttribute('fill', 'none');
    crossRing.setAttribute('stroke', '#ffd23f');
    crossRing.setAttribute('stroke-width', '3');
    svg.appendChild(crossRing);

    const crossDot = document.createElementNS(svgNS, 'circle');
    crossDot.setAttribute('cx', '200');
    crossDot.setAttribute('cy', '96');
    crossDot.setAttribute('r', '4');
    crossDot.setAttribute('fill', '#ffd23f');
    svg.appendChild(crossDot);
    return svg;
  }

  if (type === 'svg:retro-bowl') {
    const turf = document.createElementNS(svgNS, 'rect');
    turf.setAttribute('width', '400');
    turf.setAttribute('height', '300');
    turf.setAttribute('fill', '#14532d');
    svg.appendChild(turf);

    const endzone = document.createElementNS(svgNS, 'rect');
    endzone.setAttribute('width', '64');
    endzone.setAttribute('height', '300');
    endzone.setAttribute('fill', '#1e3a8a');
    svg.appendChild(endzone);

    for (let x = 64; x < 400; x += 56) {
      const yard = document.createElementNS(svgNS, 'line');
      yard.setAttribute('x1', String(x));
      yard.setAttribute('y1', '0');
      yard.setAttribute('x2', String(x));
      yard.setAttribute('y2', '300');
      yard.setAttribute('stroke', 'rgba(248,250,252,0.28)');
      yard.setAttribute('stroke-width', '3');
      svg.appendChild(yard);
    }

    const arc = document.createElementNS(svgNS, 'path');
    arc.setAttribute('d', 'M 105 190 Q 200 72 308 138');
    arc.setAttribute('fill', 'none');
    arc.setAttribute('stroke', '#f59e0b');
    arc.setAttribute('stroke-width', '4');
    arc.setAttribute('stroke-dasharray', '10 8');
    svg.appendChild(arc);

    const ball = document.createElementNS(svgNS, 'ellipse');
    ball.setAttribute('cx', '210');
    ball.setAttribute('cy', '132');
    ball.setAttribute('rx', '34');
    ball.setAttribute('ry', '20');
    ball.setAttribute('transform', 'rotate(-18 210 132)');
    ball.setAttribute('fill', '#b45309');
    ball.setAttribute('stroke', '#fde68a');
    ball.setAttribute('stroke-width', '3');
    svg.appendChild(ball);

    const laces = document.createElementNS(svgNS, 'line');
    laces.setAttribute('x1', '196');
    laces.setAttribute('y1', '136');
    laces.setAttribute('x2', '224');
    laces.setAttribute('y2', '128');
    laces.setAttribute('stroke', '#f8fafc');
    laces.setAttribute('stroke-width', '3');
    laces.setAttribute('stroke-linecap', 'round');
    svg.appendChild(laces);

    return svg;
  }

  if (type === 'svg:2048') {
    const tiles = [
      { x: 96, y: 46, bg: '#1e293b', fg: '#f8fafc', label: '2' },
      { x: 204, y: 46, bg: '#d97706', fg: '#0b0f16', label: '16' },
      { x: 96, y: 154, bg: '#059669', fg: '#f8fafc', label: '128' },
      { x: 204, y: 154, bg: '#fbbf24', fg: '#0b0f16', label: '2048' },
    ];

    const board = document.createElementNS(svgNS, 'rect');
    board.setAttribute('x', '80');
    board.setAttribute('y', '30');
    board.setAttribute('width', '240');
    board.setAttribute('height', '240');
    board.setAttribute('rx', '14');
    board.setAttribute('fill', '#171e2b');
    board.setAttribute('stroke', '#334155');
    board.setAttribute('stroke-width', '2');
    svg.appendChild(board);

    tiles.forEach((t) => {
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', String(t.x));
      rect.setAttribute('y', String(t.y));
      rect.setAttribute('width', '100');
      rect.setAttribute('height', '100');
      rect.setAttribute('rx', '10');
      rect.setAttribute('fill', t.bg);
      svg.appendChild(rect);

      const text = document.createElementNS(svgNS, 'text');
      text.setAttribute('x', String(t.x + 50));
      text.setAttribute('y', String(t.y + 60));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', t.fg);
      text.setAttribute('font-family', 'system-ui, sans-serif');
      text.setAttribute('font-weight', '700');
      text.setAttribute('font-size', t.label.length > 3 ? '28' : '34');
      text.textContent = t.label;
      svg.appendChild(text);
    });

    return svg;
  }

  if (type === 'svg:tetris') {
    const well = document.createElementNS(svgNS, 'rect');
    well.setAttribute('x', '118');
    well.setAttribute('y', '24');
    well.setAttribute('width', '164');
    well.setAttribute('height', '252');
    well.setAttribute('rx', '10');
    well.setAttribute('fill', '#171e2b');
    well.setAttribute('stroke', '#334155');
    well.setAttribute('stroke-width', '2');
    svg.appendChild(well);

    const blocks = [
      [130, 234, '#f59e0b'], [166, 234, '#f59e0b'], [202, 234, '#f59e0b'], [238, 234, '#10b981'],
      [130, 198, '#0ea5e9'], [166, 198, '#0ea5e9'], [238, 198, '#10b981'],
      [166, 162, '#0ea5e9'], [202, 162, '#ea580c'], [238, 162, '#10b981'],
      [166, 78, '#f43f5e'], [202, 78, '#f43f5e'], [202, 42, '#f43f5e'], [238, 78, '#f43f5e'],
    ];

    blocks.forEach(([x, y, color]) => {
      const cell = document.createElementNS(svgNS, 'rect');
      cell.setAttribute('x', String(x));
      cell.setAttribute('y', String(y));
      cell.setAttribute('width', '32');
      cell.setAttribute('height', '32');
      cell.setAttribute('rx', '4');
      cell.setAttribute('fill', color);
      svg.appendChild(cell);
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

  if (allGames.length === 0) {
    els.emptyTitle.textContent = 'No games in catalog';
    els.emptyDesc.textContent = 'Add an iframe URL via Manage Iframes & JSON or populate public/games.json.';
    els.resetFiltersBtn.textContent = 'Add Game Iframe';
    els.emptyState.hidden = false;
    return;
  }

  if (filtered.length === 0) {
    els.emptyTitle.textContent = 'No matching games found';
    els.emptyDesc.textContent = 'Try clearing your search term or switching back to all categories.';
    els.resetFiltersBtn.textContent = 'Reset Filters';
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
  if (!featured) {
    els.featuredCard.hidden = true;
    els.heroPlayBtn.textContent = 'Add First Game';
    els.randomGameBtn.disabled = true;
    return;
  }

  els.featuredCard.hidden = false;
  els.heroPlayBtn.textContent = 'Play Featured Game';
  els.randomGameBtn.disabled = false;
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
    if (getAllGames().length === 0) {
      openModal(false);
      return;
    }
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
    if (featured) {
      launchGame(featured);
    } else {
      openModal(false);
    }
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
    const iframe = extractIframeSrc(els.inputIframe.value);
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
    updateFeaturedSection();
    renderCatalog();
    els.modal.close();
    launchGame(newGame);
  });

  els.resetCustomBtn.addEventListener('click', () => {
    state.customGames = [];
    saveCustomGames([]);
    updateJsonPreview();
    updateFeaturedSection();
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
            iframe:
              typeof g.iframe === 'string' && g.iframe.startsWith('./games/')
                ? g.iframe.replace('./games/', './public/games/')
                : typeof g.iframe === 'string' && g.iframe.startsWith('./assets/')
                  ? g.iframe.replace('./assets/', './public/assets/')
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
