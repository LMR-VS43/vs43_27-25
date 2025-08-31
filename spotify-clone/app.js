(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const state = {
    queue: [],
    queueIndex: -1,
    shuffled: false,
    repeatMode: 'off', // 'off' | 'one' | 'all'
    likedTrackIds: new Set(),
    currentPlaylistId: null,
  };

  const audio = $('#audio');

  function setQueueByTrackIds(trackIds, startIndex = 0){
    state.queue = trackIds.map(MockAPI.getTrackById);
    state.queueIndex = startIndex;
    if (state.shuffled) shuffleQueueKeepCurrent();
    playCurrent();
  }

  function shuffleQueueKeepCurrent(){
    if (state.queue.length <= 1) return;
    const currentTrack = state.queue[state.queueIndex];
    const rest = state.queue.filter((_,i)=>i!==state.queueIndex);
    for (let i=rest.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [rest[i],rest[j]] = [rest[j],rest[i]];
    }
    state.queue = [currentTrack, ...rest];
    state.queueIndex = 0;
  }

  function playCurrent(){
    const track = state.queue[state.queueIndex];
    if (!track) return;
    audio.src = track.audioUrl;
    audio.play();
    updateNowPlaying(track);
    updateSeekUI();
  }

  function updateNowPlaying(track){
    $('#np-cover').src = track.coverUrl;
    $('#np-title').textContent = track.title;
    $('#np-artist').textContent = MockAPI.getArtistById(track.artistId)?.name || '';
    $('#btn-play').textContent = '⏸';
    $('#time-current').textContent = '0:00';
    $('#time-total').textContent = MockAPI.formatDuration(track.durationSec);
  }

  function togglePlay(){
    if (audio.paused) { audio.play(); $('#btn-play').textContent = '⏸'; }
    else { audio.pause(); $('#btn-play').textContent = '▶'; }
  }

  function nextTrack(){
    if (state.queue.length === 0) return;
    if (state.repeatMode === 'one') { playCurrent(); return; }
    if (state.queueIndex < state.queue.length - 1) {
      state.queueIndex += 1;
    } else if (state.repeatMode === 'all') {
      state.queueIndex = 0;
    } else {
      audio.pause();
      return;
    }
    playCurrent();
  }

  function prevTrack(){
    if (audio.currentTime > 3){ audio.currentTime = 0; return; }
    if (state.queueIndex > 0){ state.queueIndex -= 1; playCurrent(); }
  }

  function updateSeekUI(){
    const track = state.queue[state.queueIndex];
    if (!track) return;
    const percent = (audio.currentTime / track.durationSec) * 100;
    $('#seek').value = `${Math.min(100, Math.max(0, percent || 0))}`;
    $('#time-current').textContent = MockAPI.formatDuration(audio.currentTime);
  }

  function setRepeatMode(){
    const order = ['off','one','all'];
    const idx = order.indexOf(state.repeatMode);
    state.repeatMode = order[(idx+1)%order.length];
    $('#btn-repeat').textContent = state.repeatMode === 'one' ? '🔂' : (state.repeatMode === 'all' ? '🔁' : '🔁');
  }

  function setShuffle(){
    state.shuffled = !state.shuffled;
    $('#btn-shuffle').style.color = state.shuffled ? '#1db954' : '#fff';
    if (state.shuffled) shuffleQueueKeepCurrent();
  }

  // Views
  function switchView(view){
    $$('.view').forEach(v=>v.classList.remove('active'));
    $(`#view-${view}`).classList.add('active');
    $$('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
    $('#search-bar').style.display = view === 'search' ? 'block' : 'none';
  }

  // Render helpers
  function renderHome(){
    const quick = $('#home-quick');
    quick.innerHTML = '';
    MockAPI.PLAYLISTS.slice(0,6).forEach((pl) => {
      const el = document.createElement('div');
      el.className = 'quick-card';
      el.innerHTML = `<img src="${pl.coverUrl}" alt=""/><div>${pl.title}</div>`;
      el.addEventListener('click', () => openPlaylist(pl.id));
      quick.appendChild(el);
    });

    const row = $('#home-made-for-you');
    row.innerHTML = '';
    MockAPI.TRACKS.forEach((t) => {
      const artist = MockAPI.getArtistById(t.artistId)?.name || '';
      const el = document.createElement('div');
      el.className = 'card';
      el.innerHTML = `
        <img src="${t.coverUrl}" alt="" />
        <div class="meta">
          <div class="title">${t.title}</div>
          <div class="desc">${artist}</div>
        </div>`;
      el.addEventListener('click', () => setQueueByTrackIds([t.id], 0));
      row.appendChild(el);
    });
  }

  function renderLibrary(){
    const lib = $('#library-list');
    lib.innerHTML = '';
    MockAPI.PLAYLISTS.forEach((pl) => {
      const el = document.createElement('div');
      el.className = 'card';
      el.innerHTML = `
        <img src="${pl.coverUrl}" alt="" />
        <div class="meta">
          <div class="title">${pl.title}</div>
          <div class="desc">${pl.description}</div>
        </div>`;
      el.addEventListener('click', () => openPlaylist(pl.id));
      lib.appendChild(el);
    });
  }

  function openPlaylist(playlistId){
    const pl = MockAPI.getPlaylistById(playlistId);
    if (!pl) return;
    state.currentPlaylistId = playlistId;
    $('#playlist-cover').src = pl.coverUrl;
    $('#playlist-title').textContent = pl.title;
    $('#playlist-desc').textContent = pl.description;
    const totalMs = pl.trackIds.map(id => MockAPI.getTrackById(id)?.durationSec || 0).reduce((a,b)=>a+b,0);
    $('#playlist-stats').textContent = `${pl.trackIds.length} songs, ${MockAPI.formatDuration(totalMs)}`;
    const container = $('#playlist-tracks');
    container.innerHTML = '';
    pl.trackIds.map(MockAPI.getTrackById).forEach((t,idx) => {
      const row = document.createElement('div');
      row.className = 'track';
      row.innerHTML = `
        <div>${idx+1}</div>
        <div>
          <div class="title">${t.title}</div>
          <div class="artist">${MockAPI.getArtistById(t.artistId)?.name || ''}</div>
        </div>
        <div class="duration">${MockAPI.formatDuration(t.durationSec)}</div>
        <div><button class="play-button">▶</button></div>
      `;
      row.querySelector('.play-button').addEventListener('click', (e)=>{
        e.stopPropagation();
        setQueueByTrackIds(pl.trackIds, idx);
      });
      container.appendChild(row);
    });
    switchView('playlist');
  }

  function renderSidebar(){
    const list = $('#playlist-list');
    list.innerHTML = '';
    MockAPI.PLAYLISTS.forEach(pl => {
      const li = document.createElement('li');
      li.textContent = pl.title;
      li.addEventListener('click', () => openPlaylist(pl.id));
      list.appendChild(li);
    });
  }

  function search(term){
    const q = term.trim().toLowerCase();
    const results = MockAPI.TRACKS.filter(t => (
      t.title.toLowerCase().includes(q) ||
      MockAPI.getArtistById(t.artistId)?.name.toLowerCase().includes(q)
    ));
    const row = $('#search-results');
    row.innerHTML = '';
    results.forEach((t) => {
      const el = document.createElement('div');
      el.className = 'card';
      el.innerHTML = `
        <img src="${t.coverUrl}" alt="" />
        <div class="meta">
          <div class="title">${t.title}</div>
          <div class="desc">${MockAPI.getArtistById(t.artistId)?.name || ''}</div>
        </div>`;
      el.addEventListener('click', () => setQueueByTrackIds([t.id], 0));
      row.appendChild(el);
    });
  }

  // Wire controls
  $('#btn-play').addEventListener('click', togglePlay);
  $('#btn-next').addEventListener('click', nextTrack);
  $('#btn-prev').addEventListener('click', prevTrack);
  $('#btn-repeat').addEventListener('click', setRepeatMode);
  $('#btn-shuffle').addEventListener('click', setShuffle);
  $('#vol').addEventListener('input', (e)=> audio.volume = Number(e.target.value));
  $('#seek').addEventListener('input', (e)=>{
    const track = state.queue[state.queueIndex];
    if (!track) return;
    const percent = Number(e.target.value)/100;
    audio.currentTime = track.durationSec * percent;
  });
  audio.addEventListener('timeupdate', updateSeekUI);
  audio.addEventListener('ended', nextTrack);

  // Navigation
  $$('.nav-item').forEach(b => b.addEventListener('click', ()=> switchView(b.dataset.view)));
  $('#search-input').addEventListener('input', (e) => search(e.target.value));
  $('#playlist-play').addEventListener('click', () => {
    const pl = MockAPI.getPlaylistById(state.currentPlaylistId);
    if (pl) setQueueByTrackIds(pl.trackIds, 0);
  });

  // Initial render
  renderSidebar();
  renderHome();
  renderLibrary();
  switchView('home');
})();

