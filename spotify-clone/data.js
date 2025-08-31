// Mock data for albums, artists, tracks, and playlists

const ARTISTS = [
  { id: 'a1', name: 'The Flares' },
  { id: 'a2', name: 'Neon Drive' },
  { id: 'a3', name: 'Echo Harbor' },
  { id: 'a4', name: 'Midnight Arcade' },
  { id: 'a5', name: 'Skyline Dreams' },
];

const TRACKS = [
  {
    id: 't1',
    title: 'Starlight Avenue',
    artistId: 'a2',
    durationSec: 212,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2021/11/03/audio_1b7d0f7c4e.mp3?filename=future-bass-10874.mp3',
    coverUrl: 'https://picsum.photos/seed/starlight/300',
  },
  {
    id: 't2',
    title: 'City Lights',
    artistId: 'a1',
    durationSec: 198,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/02/audio_7f8c9c7a9e.mp3?filename=chill-ambient-110667.mp3',
    coverUrl: 'https://picsum.photos/seed/city/300',
  },
  {
    id: 't3',
    title: 'Harbor Echoes',
    artistId: 'a3',
    durationSec: 241,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2021/10/29/audio_b2b4b7c4f9.mp3?filename=calm-music-ambient-10711.mp3',
    coverUrl: 'https://picsum.photos/seed/harbor/300',
  },
  {
    id: 't4',
    title: 'Night Runner',
    artistId: 'a4',
    durationSec: 176,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2023/04/13/audio_8a4613e058.mp3?filename=night-street-144384.mp3',
    coverUrl: 'https://picsum.photos/seed/night/300',
  },
  {
    id: 't5',
    title: 'Skylines',
    artistId: 'a5',
    durationSec: 205,
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/09/audio_0bff8a11c8.mp3?filename=deep-ambient-124662.mp3',
    coverUrl: 'https://picsum.photos/seed/skyline/300',
  },
];

const PLAYLISTS = [
  {
    id: 'p1',
    title: 'Daily Mix 1',
    description: 'Synthwave, chill, and late-night drives.',
    coverUrl: 'https://picsum.photos/seed/mix1/400',
    trackIds: ['t1', 't4', 't2'],
  },
  {
    id: 'p2',
    title: 'Focus Flow',
    description: 'Keep your head in the zone.',
    coverUrl: 'https://picsum.photos/seed/focus/400',
    trackIds: ['t3', 't5', 't2'],
  },
  {
    id: 'p3',
    title: 'Chill Vibes',
    description: 'Ambient textures and soft beats.',
    coverUrl: 'https://picsum.photos/seed/chill/400',
    trackIds: ['t2', 't3', 't5'],
  },
];

function getArtistById(artistId){
  return ARTISTS.find(a => a.id === artistId);
}

function getTrackById(trackId){
  return TRACKS.find(t => t.id === trackId);
}

function getPlaylistById(playlistId){
  return PLAYLISTS.find(p => p.id === playlistId);
}

function formatDuration(seconds){
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

window.MockAPI = {
  ARTISTS,
  TRACKS,
  PLAYLISTS,
  getArtistById,
  getTrackById,
  getPlaylistById,
  formatDuration,
};

