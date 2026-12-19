/**
 * TEN RUPEES A RIDE - Main Script
 * Handles navigation, audio player, news, games, and video player.
 * All functionality is local/offline (no external APIs).
 */

document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  initBackToTop();
  initFeaturedCards();
  await loadMediaFromServer();
  initAudioPlayer();
  initNews();
  initGames();
  initVideoPlayer();
  showNetworkUrl();
  handlePageParams();
  preventMediaDownload();
  startMediaAutoRefresh();
});

function preventMediaDownload() {
  // Best-effort UI restriction (not DRM). Removes obvious download controls.
  document.querySelectorAll('audio, video').forEach(el => {
    el.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback');
    el.setAttribute('disablepictureinpicture', '');
    el.addEventListener('contextmenu', e => e.preventDefault());
  });
}

function handlePageParams() {
  const params = new URLSearchParams(window.location.search);

  const track = params.get('track') ?? params.get('autoplay');
  if (track !== null && window.__portalPlayAudioByIndex) {
    const idx = parseInt(track, 10);
    if (!Number.isNaN(idx)) window.__portalPlayAudioByIndex(idx);
  }

  const article = params.get('article');
  if (article !== null && window.__portalOpenNewsByIndex) {
    const idx = parseInt(article, 10);
    if (!Number.isNaN(idx)) window.__portalOpenNewsByIndex(idx);
  }

  const game = params.get('game');
  if (game && window.__portalSwitchGame) {
    window.__portalSwitchGame(game);
  }
}

async function showNetworkUrl() {
  const el = document.getElementById('network-url');
  if (!el) return;

  const host = window.location.hostname;
  const port = window.location.port || '8000';
  const proto = window.location.protocol || 'http:';
  const currentUrl = `${proto}//${window.location.host}`;

  // If already opened via a LAN IP, show it directly.
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    el.textContent = `Phone/other device URL: ${currentUrl}`;
    return;
  }

  // If on localhost, ask the server for detected LAN IPs.
  try {
    const res = await fetch('api/info', { cache: 'no-store' });
    if (!res.ok) throw new Error('no info');
    const info = await res.json();
    if (Array.isArray(info.urls) && info.urls.length > 0) {
      el.textContent = `Phone/other device URL: ${info.urls.join('  |  ')}`;
      return;
    }
  } catch (e) {
    // ignore
  }

  el.textContent = `Current URL: ${currentUrl} (run start_server.bat to see your phone URL)`;
}

let _lastMediaSignature = '';

function mediaSignature(data) {
  try {
    const a = (data.audio || []).map(x => x.src).join('|');
    const v = (data.videos || []).map(x => x.src).join('|');
    const n = (data.news || []).map(x => x.id || x.title).join('|');
    return a + '::' + v + '::' + n;
  } catch (e) { return ''; }
}

async function loadMediaFromServer(silent) {

  // Auto-detect media files from the local server (server.py provides /api/media).
  // Falls back to the static lists in content-data.js when not available.
  try {
    const res = await fetch('api/media', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();

    const existingAudio = Array.isArray(AUDIO_TRACKS) ? AUDIO_TRACKS : [];
    const existingVideo = Array.isArray(VIDEO_ITEMS) ? VIDEO_ITEMS : [];

    const findExisting = (list, item) => list.find(e => {
      const eSrc = (e.src || '').toLowerCase();
      const iSrc = (item.src || '').toLowerCase();
      const eName = decodeURIComponent(eSrc.split('/').pop() || '');
      const iName = (item.filename || decodeURIComponent(iSrc.split('/').pop() || '')).toLowerCase();
      return eSrc === iSrc || eName.toLowerCase() === iName;
    });

    if (Array.isArray(data.audio)) {
      AUDIO_TRACKS = data.audio.map(item => {
        const prev = findExisting(existingAudio, item);
        return {
          title: (prev && prev.title) || item.title || item.filename || 'Untitled track',
          artist: (prev && prev.artist) || item.artist || 'Local audio file',
          src: item.src,
          duration: (prev && prev.duration) || item.duration || ''
        };
      });
    }

    if (Array.isArray(data.videos)) {
      VIDEO_ITEMS = data.videos.map(item => {
        const prev = findExisting(existingVideo, item);
        return {
          title: (prev && prev.title) || item.title || item.filename || 'Untitled video',
          description: (prev && prev.description) || item.description || 'Local video file from the videos folder.',
          src: item.src,
          duration: (prev && prev.duration) || item.duration || ''
        };
      });
    }

    if (Array.isArray(data.news) && data.news.length > 0) {
      const existingNews = Array.isArray(NEWS_ARTICLES) ? NEWS_ARTICLES : [];
      const existingIds = new Set(existingNews.map(n => (n.id || n.title || '').toLowerCase()));
      const extra = data.news.filter(n => !existingIds.has((n.id || n.title || '').toLowerCase()));
      if (extra.length > 0) {
        NEWS_ARTICLES = existingNews.concat(extra);
      }
    }

    const sig = mediaSignature(data);
    const changed = sig && sig !== _lastMediaSignature;
    _lastMediaSignature = sig || _lastMediaSignature;
    if (changed && silent) {
      document.dispatchEvent(new CustomEvent('media-updated'));
    }
    return changed;
  } catch (err) {
    // No API available (for example opened without server.py) ? use static data.
    if (!silent) console.info('Media auto-scan unavailable, using built-in content list.');
    return false;
  }
}

function startMediaAutoRefresh() {
  // Poll server for newly added files while the platform is running.
  setInterval(async () => {
    await loadMediaFromServer(true);
  }, 8000);
}

/* -------------------- NAV -------------------- */
function initNav() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function setHeaderState() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  function openMenu() {
    toggle.classList.add('open');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    toggle.classList.remove('open');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMenu();
    });

    document.addEventListener('click', (e) => {
      if (window.innerWidth > 768) return;
      if (!menu.classList.contains('open')) return;
      if (header && !header.contains(e.target)) closeMenu();
    });
  }

  // Active link on scroll
  const sections = navLinks
    .map(link => {
      const id = link.getAttribute('href');
      if (!id || !id.startsWith('#')) return null;
      const section = document.querySelector(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  function updateActiveLink() {
    const offset = 120;
    let current = null;
    sections.forEach(({ link, section }) => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        current = link;
      }
    });
    navLinks.forEach(link => link.classList.remove('active'));
    if (current) current.classList.add('active');
  }

  window.addEventListener('scroll', () => {
    setHeaderState();
    updateActiveLink();
  }, { passive: true });

  setHeaderState();
  updateActiveLink();
}

/* -------------------- BACK TO TOP -------------------- */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  function toggleBtn() {
    btn.classList.toggle('show', window.scrollY > 500);
  }

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', toggleBtn, { passive: true });
  toggleBtn();
}

/* -------------------- FEATURED CARDS -------------------- */
function initFeaturedCards() {
  const cards = document.querySelectorAll('.feature-card[data-jump]');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const target = card.getAttribute('data-jump');
      const track = card.getAttribute('data-track');
      const news = card.getAttribute('data-news');
      const game = card.getAttribute('data-game');

      if (target === 'audio' && track !== null) {
        const index = parseInt(track, 10);
        if (!Number.isNaN(index)) {
          window.__portalPlayAudioByIndex?.(index);
        }
      }

      if (target === 'news' && news !== null) {
        const index = parseInt(news, 10);
        if (!Number.isNaN(index)) {
          window.__portalOpenNewsByIndex?.(index);
        }
      }

      if (target === 'games' && game) {
        window.__portalSwitchGame?.(game);
      }

      const section = document.getElementById(target);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* -------------------- AUDIO PLAYER -------------------- */
function initAudioPlayer() {
  const audio = document.getElementById('audio-element');
  if (!audio) return;
  const titleEl = document.getElementById('audio-title');
  const artistEl = document.getElementById('audio-artist');
  const playBtn = document.getElementById('audio-play');
  const prevBtn = document.getElementById('audio-prev');
  const nextBtn = document.getElementById('audio-next');
  const progress = document.getElementById('audio-progress');
  const progressBar = document.getElementById('audio-progress-bar');
  const currentEl = document.getElementById('audio-current');
  const durationEl = document.getElementById('audio-duration');
  const volume = document.getElementById('audio-volume');
  const playlistEl = document.getElementById('audio-playlist');
  const emptyEl = document.getElementById('audio-empty');
  const countEl = document.getElementById('audio-count');
  const noteEl = document.getElementById('audio-note');

  let tracks = Array.isArray(AUDIO_TRACKS) ? AUDIO_TRACKS : [];
  let currentIndex = 0;
  let isReady = false;

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function renderPlaylist() {
    playlistEl.innerHTML = '';
    countEl.textContent = tracks.length + (tracks.length === 1 ? ' track' : ' tracks');

    if (tracks.length === 0) {
      emptyEl.classList.add('show');
      playlistEl.style.display = 'none';
      playBtn.disabled = true;
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      titleEl.textContent = 'No audio available';
      artistEl.textContent = 'Add local audio files to get started';
      if (noteEl) noteEl.style.display = 'none';
      return;
    }

    emptyEl.classList.remove('show');
    playlistEl.style.display = 'flex';
    playBtn.disabled = false;
    prevBtn.disabled = false;
    nextBtn.disabled = false;

    tracks.forEach((track, index) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'playlist-item' + (index === currentIndex ? ' active' : '');
      btn.dataset.index = String(index);
      btn.innerHTML = `
        <span class="track-num">${index + 1}</span>
        <span class="track-meta">
          <span class="track-title">${escapeHtml(track.title || 'Untitled track')}</span>
          <span class="track-artist">${escapeHtml(track.artist || 'Local audio')}</span>
        </span>
        <span class="track-duration">${escapeHtml(track.duration || '--:--')}</span>
      `;
      btn.addEventListener('click', () => {
        loadTrack(index, true);
      });
      li.appendChild(btn);
      playlistEl.appendChild(li);
    });
  }

  function updatePlaylistActive() {
    const items = playlistEl.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
      item.classList.toggle('active', index === currentIndex);
    });
  }

  function loadTrack(index, autoplay) {
    if (tracks.length === 0) return;
    currentIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentIndex];
    audio.src = track.src;
    titleEl.textContent = track.title || 'Untitled track';
    artistEl.textContent = track.artist || 'Local audio';
    progressBar.style.width = '0%';
    currentEl.textContent = '0:00';
    durationEl.textContent = track.duration || '0:00';
    updatePlaylistActive();
    isReady = true;

    if (autoplay) {
      playAudio();
    } else {
      pauseAudio(false);
    }
  }

  function playAudio() {
    if (tracks.length === 0) return;
    if (!isReady) loadTrack(currentIndex, false);

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        playBtn.classList.add('playing');
        playBtn.setAttribute('aria-label', 'Pause');
      }).catch(() => {
        // Autoplay restrictions or missing file; keep UI consistent.
        playBtn.classList.remove('playing');
        playBtn.setAttribute('aria-label', 'Play');
      });
    }
  }

  function pauseAudio(updateButton) {
    audio.pause();
    if (updateButton !== false) {
      playBtn.classList.remove('playing');
      playBtn.setAttribute('aria-label', 'Play');
    }
  }

  function togglePlay() {
    if (tracks.length === 0) return;
    if (audio.paused) playAudio();
    else pauseAudio();
  }

  function nextTrack() {
    if (tracks.length === 0) return;
    loadTrack(currentIndex + 1, true);
  }

  function prevTrack() {
    if (tracks.length === 0) return;
    // If we're a few seconds in, restart track; otherwise go previous.
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(currentIndex - 1, true);
  }

  function updateProgress() {
    const duration = audio.duration || 0;
    const current = audio.currentTime || 0;
    const percent = duration > 0 ? (current / duration) * 100 : 0;
    progressBar.style.width = percent + '%';
    progress.setAttribute('aria-valuenow', String(Math.round(percent)));
    currentEl.textContent = formatTime(current);
    if (duration > 0) durationEl.textContent = formatTime(duration);
  }

  function seek(e) {
    const duration = audio.duration;
    if (!duration) return;
    const rect = progress.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    audio.currentTime = ratio * duration;
    updateProgress();
  }

  playBtn.addEventListener('click', togglePlay);
  nextBtn.addEventListener('click', nextTrack);
  prevBtn.addEventListener('click', prevTrack);

  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateProgress);
  audio.addEventListener('ended', () => {
    if (currentIndex < tracks.length - 1) {
      nextTrack();
    } else {
      pauseAudio();
      audio.currentTime = 0;
      updateProgress();
    }
  });

  audio.addEventListener('error', () => {
    if (tracks.length === 0) return;
    titleEl.textContent = 'Could not load this audio file';
    artistEl.textContent = 'Check that the file exists in the audio/ folder.';
    pauseAudio();
  });

  // Progress click/drag
  let seeking = false;
  progress.addEventListener('mousedown', (e) => { seeking = true; seek(e); });
  window.addEventListener('mousemove', (e) => { if (seeking) seek(e); });
  window.addEventListener('mouseup', () => { seeking = false; });
  progress.addEventListener('touchstart', (e) => { seeking = true; seek(e); }, { passive: true });
  window.addEventListener('touchmove', (e) => { if (seeking) seek(e); }, { passive: true });
  window.addEventListener('touchend', () => { seeking = false; });

  // Keyboard seek
  progress.addEventListener('keydown', (e) => {
    if (!audio.duration) return;
    if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); }
    if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); }
  });

  // Volume
  volume.addEventListener('input', () => {
    audio.volume = Number(volume.value) / 100;
  });
  audio.volume = Number(volume.value) / 100;

  renderPlaylist();
  if (tracks.length > 0) {
    loadTrack(0, false);
  }

  // Expose helper for featured cards
  window.__portalPlayAudioByIndex = (index) => {
    if (index >= 0 && index < tracks.length) {
      loadTrack(index, true);
    }
  };

  document.addEventListener('media-updated', () => {
    const next = Array.isArray(AUDIO_TRACKS) ? AUDIO_TRACKS : [];
    const currentSrc = (tracks[currentIndex] && tracks[currentIndex].src) ? tracks[currentIndex].src : null;
    const wasEmpty = tracks.length === 0;
    tracks = next;
    renderPlaylist();

    if (currentSrc) {
      const newIndex = tracks.findIndex(t => t.src === currentSrc);
      if (newIndex >= 0) {
        currentIndex = newIndex;
        updatePlaylistActive();
      } else {
        // Current track disappeared; stop.
        pauseAudio();
        audio.removeAttribute('src');
        audio.load();
        isReady = false;
        titleEl.textContent = tracks.length ? 'Select a track' : 'No audio available';
        artistEl.textContent = tracks.length ? 'Offline audio player' : 'Add local audio files to get started';
      }
    } else if (wasEmpty && tracks.length > 0) {
      loadTrack(0, false);
      playBtn.disabled = false;
      prevBtn.disabled = false;
      nextBtn.disabled = false;
    }
  });
}

/* -------------------- NEWS -------------------- */
function initNews() {
  const listEl = document.getElementById('news-list');
  if (!listEl) return;
  const emptyReader = document.getElementById('news-reader-empty');
  const contentEl = document.getElementById('news-reader-content');
  const tagEl = document.getElementById('news-reader-tag');
  const sourceEl = document.getElementById('news-reader-source');
  const titleEl = document.getElementById('news-reader-title');
  const dateEl = document.getElementById('news-reader-date');
  const bodyEl = document.getElementById('news-reader-body');

  const articles = Array.isArray(NEWS_ARTICLES) ? NEWS_ARTICLES : [];

  function renderList() {
    listEl.innerHTML = '';
    if (articles.length === 0) {
      listEl.innerHTML = '<div class="empty-state show"><div class="empty-icon">📰</div><h4>No articles available</h4><p>Local news and information articles will appear here.</p></div>';
      return;
    }

    articles.forEach((article, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'news-card' + (index === 0 ? ' active' : '');
      btn.dataset.index = String(index);
      btn.innerHTML = `
        <div class="news-card-top">
          <span class="news-tag">${escapeHtml(article.tag || 'Info')}</span>
          <span class="news-date">${escapeHtml(article.date || '')}</span>
        </div>
        <h3>${escapeHtml(article.title || 'Untitled article')}</h3>
        <p>${escapeHtml(article.summary || '')}</p>
      `;
      btn.addEventListener('click', () => openArticle(index));
      listEl.appendChild(btn);
    });
  }

  function openArticle(index) {
    if (!articles[index]) return;
    const article = articles[index];

    listEl.querySelectorAll('.news-card').forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });

    tagEl.textContent = article.tag || 'Info';
    sourceEl.textContent = 'Sample local content';
    titleEl.textContent = article.title || '';
    dateEl.textContent = article.date || '';
    bodyEl.innerHTML = '';

    const paragraphs = Array.isArray(article.body) ? article.body : [String(article.body || '')];
    paragraphs.forEach(text => {
      const p = document.createElement('p');
      p.textContent = text;
      bodyEl.appendChild(p);
    });

    emptyReader.style.display = 'none';
    contentEl.hidden = false;
  }

  renderList();
  if (articles.length > 0) {
    openArticle(0);
  }

  window.__portalOpenNewsByIndex = (index) => {
    if (index >= 0 && index < articles.length) {
      openArticle(index);
      // On small screens, scroll the reader into view for clarity
      const reader = document.getElementById('news-reader');
      if (reader && window.innerWidth < 960) {
        reader.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };
}

/* -------------------- GAMES -------------------- */
function initGames() {
  initGameTabs();
  initTicTacToe();
  initQuiz();
}

function initGameTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-game-tab]'));
  if (tabs.length === 0) return;
  const panels = {
    tictactoe: document.getElementById('game-tictactoe'),
    quiz: document.getElementById('game-quiz')
  };

  function switchGame(name) {
    tabs.forEach(tab => {
      const isActive = tab.dataset.gameTab === name;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    Object.keys(panels).forEach(key => {
      const panel = panels[key];
      if (!panel) return;
      panel.hidden = key !== name;
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => switchGame(tab.dataset.gameTab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const current = tabs.findIndex(t => t === tab);
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const next = (current + delta + tabs.length) % tabs.length;
      tabs[next].focus();
      switchGame(tabs[next].dataset.gameTab);
    });
  });

  window.__portalSwitchGame = (name) => {
    if (panels[name]) switchGame(name);
  };
}

function initTicTacToe() {
  const cells = Array.from(document.querySelectorAll('.ttt-cell'));
  if (cells.length === 0) return;
  const statusEl = document.getElementById('ttt-status');
  const restartBtn = document.getElementById('ttt-restart');
  const resetScoresBtn = document.getElementById('ttt-reset-scores');
  const modePvpBtn = document.getElementById('ttt-mode-pvp');
  const modeCpuBtn = document.getElementById('ttt-mode-cpu');
  const scoreXEl = document.getElementById('score-x');
  const scoreOEl = document.getElementById('score-o');
  const scoreDrawEl = document.getElementById('score-draw');

  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  let board = Array(9).fill('');
  let currentPlayer = 'X';
  let gameActive = true;
  let vsComputer = false;
  let scores = { X: 0, O: 0, draw: 0 };

  function renderBoard() {
    cells.forEach((cell, i) => {
      cell.textContent = board[i];
      cell.className = 'ttt-cell';
      if (board[i]) {
        cell.classList.add('filled');
        cell.classList.add(board[i].toLowerCase());
      }
      cell.disabled = !gameActive || board[i] !== '' || (vsComputer && currentPlayer === 'O');
    });
  }

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = 'ttt-status' + (type ? ' ' + type : '');
  }

  function updateScores() {
    scoreXEl.textContent = String(scores.X);
    scoreOEl.textContent = String(scores.O);
    scoreDrawEl.textContent = String(scores.draw);
  }

  function checkWinner(b) {
    for (const [a, c, d] of wins) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) {
        return { winner: b[a], line: [a, c, d] };
      }
    }
    if (b.every(Boolean)) return { winner: 'draw', line: [] };
    return null;
  }

  function endRound(result) {
    gameActive = false;
    if (result.winner === 'draw') {
      scores.draw += 1;
      setStatus("It's a draw! Good game.", 'draw');
    } else {
      scores[result.winner] += 1;
      const name = (vsComputer && result.winner === 'O') ? 'Computer (O)' : `Player ${result.winner}`;
      setStatus(`${name} wins!`, 'win');
      result.line.forEach(i => cells[i].classList.add('win'));
    }
    updateScores();
    renderBoard();
    // keep win highlight but disable
    if (result.line.length) {
      result.line.forEach(i => cells[i].classList.add('win'));
    }
  }

  function computerMove() {
    if (!gameActive || !vsComputer || currentPlayer !== 'O') return;

    // Small delay so it feels natural
    setStatus('Computer is thinking...', '');
    cells.forEach(cell => { if (!cell.textContent) cell.disabled = true; });

    window.setTimeout(() => {
      if (!gameActive) return;
      const move = pickComputerMove(board);
      if (move === null || move === undefined) return;
      board[move] = 'O';
      const result = checkWinner(board);
      if (result) {
        endRound(result);
        return;
      }
      currentPlayer = 'X';
      setStatus("Player X's turn", '');
      renderBoard();
    }, 350);
  }

  function pickComputerMove(b) {
    const empty = b.map((v, i) => v === '' ? i : null).filter(v => v !== null);
    if (empty.length === 0) return null;

    // 1. Win
    for (const i of empty) {
      const copy = b.slice();
      copy[i] = 'O';
      if (checkWinner(copy)?.winner === 'O') return i;
    }
    // 2. Block
    for (const i of empty) {
      const copy = b.slice();
      copy[i] = 'X';
      if (checkWinner(copy)?.winner === 'X') return i;
    }
    // 3. Center
    if (b[4] === '') return 4;
    // 4. Corner
    const corners = [0, 2, 6, 8].filter(i => b[i] === '');
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    // 5. Any
    return empty[Math.floor(Math.random() * empty.length)];
  }

  function handleCellClick(index) {
    if (!gameActive || board[index] !== '') return;
    if (vsComputer && currentPlayer !== 'X') return;

    board[index] = currentPlayer;
    const result = checkWinner(board);
    renderBoard();

    if (result) {
      endRound(result);
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    if (vsComputer && currentPlayer === 'O') {
      renderBoard();
      computerMove();
    } else {
      setStatus(`Player ${currentPlayer}'s turn`, '');
      renderBoard();
    }
  }

  function restartRound() {
    board = Array(9).fill('');
    currentPlayer = 'X';
    gameActive = true;
    setStatus("Player X's turn", '');
    renderBoard();
  }

  function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    updateScores();
    restartRound();
  }

  function setMode(cpu) {
    vsComputer = cpu;
    modePvpBtn.classList.toggle('active', !cpu);
    modeCpuBtn.classList.toggle('active', cpu);
    modePvpBtn.setAttribute('aria-pressed', String(!cpu));
    modeCpuBtn.setAttribute('aria-pressed', String(cpu));
    resetScores();
  }

  cells.forEach((cell, index) => {
    cell.addEventListener('click', () => handleCellClick(index));
  });

  restartBtn.addEventListener('click', restartRound);
  resetScoresBtn.addEventListener('click', resetScores);
  modePvpBtn.addEventListener('click', () => setMode(false));
  modeCpuBtn.addEventListener('click', () => setMode(true));

  updateScores();
  renderBoard();
}

function initQuiz() {
  const questionEl = document.getElementById('quiz-question');
  if (!questionEl) return;
  const optionsEl = document.getElementById('quiz-options');
  const feedbackEl = document.getElementById('quiz-feedback');
  const nextBtn = document.getElementById('quiz-next');
  const restartBtn = document.getElementById('quiz-restart');
  const playAgainBtn = document.getElementById('quiz-play-again');
  const progressEl = document.getElementById('quiz-progress');
  const scoreEl = document.getElementById('quiz-score');
  const questionWrap = document.getElementById('quiz-question-wrap');
  const resultEl = document.getElementById('quiz-result');
  const resultTitle = document.getElementById('quiz-result-title');
  const resultScore = document.getElementById('quiz-result-score');
  const resultMessage = document.getElementById('quiz-result-message');

  const questions = Array.isArray(QUIZ_QUESTIONS) ? QUIZ_QUESTIONS : [];
  let current = 0;
  let score = 0;
  let answered = false;

  function updateMeta() {
    const total = questions.length;
    progressEl.textContent = `Question ${Math.min(current + 1, total)} / ${total}`;
    scoreEl.textContent = `Score: ${score}`;
  }

  function renderQuestion() {
    if (questions.length === 0) {
      questionEl.textContent = 'No quiz questions available.';
      optionsEl.innerHTML = '';
      nextBtn.disabled = true;
      return;
    }

    answered = false;
    nextBtn.disabled = true;
    feedbackEl.textContent = '';
    feedbackEl.className = 'quiz-feedback';
    questionWrap.hidden = false;
    resultEl.hidden = true;

    const q = questions[current];
    questionEl.textContent = q.question;
    optionsEl.innerHTML = '';

    q.options.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = option;
      btn.addEventListener('click', () => selectAnswer(index));
      optionsEl.appendChild(btn);
    });

    updateMeta();
  }

  function selectAnswer(index) {
    if (answered) return;
    answered = true;

    const q = questions[current];
    const buttons = Array.from(optionsEl.querySelectorAll('.option-btn'));

    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('correct');
      if (i === index && i !== q.answer) btn.classList.add('wrong');
    });

    if (index === q.answer) {
      score += 1;
      feedbackEl.textContent = 'Correct! ' + (q.explanation || '');
      feedbackEl.className = 'quiz-feedback correct';
    } else {
      feedbackEl.textContent = 'Not quite. ' + (q.explanation || '');
      feedbackEl.className = 'quiz-feedback wrong';
    }

    scoreEl.textContent = `Score: ${score}`;
    nextBtn.disabled = false;
    nextBtn.textContent = current === questions.length - 1 ? 'See results' : 'Next question';
  }

  function showResult() {
    questionWrap.hidden = true;
    resultEl.hidden = false;

    const total = questions.length;
    const percent = total > 0 ? Math.round((score / total) * 100) : 0;
    resultTitle.textContent = 'Quiz complete!';
    resultScore.textContent = `You scored ${score} out of ${total} (${percent}%)`;

    let message = '';
    if (percent === 100) message = 'Perfect score! You really know your journey basics.';
    else if (percent >= 60) message = 'Great job! You have solid travel smarts.';
    else message = 'Nice try! Play again and see if you can beat your score.';
    resultMessage.textContent = message;
  }

  function next() {
    if (!answered) return;
    if (current < questions.length - 1) {
      current += 1;
      renderQuestion();
    } else {
      showResult();
    }
  }

  function restart() {
    current = 0;
    score = 0;
    renderQuestion();
  }

  nextBtn.addEventListener('click', next);
  restartBtn.addEventListener('click', restart);
  playAgainBtn.addEventListener('click', restart);

  renderQuestion();
}

/* -------------------- VIDEO PLAYER -------------------- */
function initVideoPlayer() {
  const video = document.getElementById('video-element');
  if (!video) return;
  const listEl = document.getElementById('video-list');
  const countEl = document.getElementById('video-count');
  const emptyEl = document.getElementById('video-empty');
  const placeholder = document.getElementById('video-placeholder');
  const titleEl = document.getElementById('video-title');
  const descEl = document.getElementById('video-desc');

  let videos = Array.isArray(VIDEO_ITEMS) ? VIDEO_ITEMS : [];
  let currentIndex = -1;

  function renderList() {
    listEl.innerHTML = '';
    countEl.textContent = videos.length + (videos.length === 1 ? ' video' : ' videos');

    if (videos.length === 0) {
      emptyEl.classList.add('show');
      listEl.style.display = 'none';
      placeholder.classList.remove('hidden');
      return;
    }

    emptyEl.classList.remove('show');
    listEl.style.display = 'flex';

    videos.forEach((item, index) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'video-item';
      btn.dataset.index = String(index);
      btn.innerHTML = `
        <span class="video-item-icon" aria-hidden="true">▶</span>
        <span class="video-item-meta">
          <span class="video-item-title">${escapeHtml(item.title || 'Untitled video')}</span>
          <span class="video-item-desc">${escapeHtml(item.description || 'Local video file')}</span>
        </span>
      `;
      btn.addEventListener('click', () => selectVideo(index, true));
      li.appendChild(btn);
      listEl.appendChild(li);
    });
  }

  function selectVideo(index, autoplay) {
    const item = videos[index];
    if (!item) return;
    currentIndex = index;

    listEl.querySelectorAll('.video-item').forEach((el, i) => {
      el.classList.toggle('active', i === index);
    });

    titleEl.textContent = item.title || 'Untitled video';
    descEl.textContent = item.description || 'Local video file';
    placeholder.classList.add('hidden');

    // Only change src if needed
    const newSrc = item.src;
    if (video.getAttribute('data-src') !== newSrc) {
      video.src = newSrc;
      video.setAttribute('data-src', newSrc);
      video.load();
    }

    if (autoplay) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Browser may block autoplay; user can press play manually.
        });
      }
    }
  }

  video.addEventListener('error', () => {
    if (currentIndex < 0) return;
    titleEl.textContent = 'Could not load this video';
    descEl.textContent = 'Check that the video file exists in the videos/ folder and is a supported format (like MP4).';
    placeholder.classList.remove('hidden');
  });

  renderList();
  // Load the first video (no autoplay) so it's ready, but keep it simple.
  if (videos.length > 0) {
    selectVideo(0, false);
  }

  document.addEventListener('media-updated', () => {
    const next = Array.isArray(VIDEO_ITEMS) ? VIDEO_ITEMS : [];
    const currentSrc = (currentIndex >= 0 && videos[currentIndex]) ? videos[currentIndex].src : null;
    videos = next;
    renderList();
    if (currentSrc) {
      const newIndex = videos.findIndex(v => v.src === currentSrc);
      if (newIndex >= 0) {
        currentIndex = newIndex;
        listEl.querySelectorAll('.video-item').forEach((el, i) => el.classList.toggle('active', i === currentIndex));
      }
    } else if (videos.length > 0 && currentIndex === -1) {
      selectVideo(0, false);
    }
  });
}

/* -------------------- UTILITY -------------------- */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
