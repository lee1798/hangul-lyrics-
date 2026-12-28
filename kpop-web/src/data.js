// Placeholder songs. Later, replace this file with calls to your server.
const titles = ['Moonlit Letter', 'Paper Comet', 'Second Spring', 'Blue Signal', 'Slow Orbit', 'Winter Ink'];
const artists = ['Haneul', 'NOVA9', 'Yuri Han', 'The Tides', 'MIRAE'];
export const groups = ['NOVA9', 'The Tides', 'MIRAE'];
export const daysAgo = n => new Date(Date.now() - n * 86400000).toDateString();

export const songs = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  title: `${titles[i % 6]} ${i + 1}`,
  artist: artists[i % 5],
  lang: ['Korean', 'Japanese', 'Chinese', 'English'][i % 4],
  drama: i % 3 === 0 ? ['Harbor Town', 'Winter Clinic'][i % 2] : '',
  date: daysAgo(i % 5),
  views: (i * 37) % 101,
  lyrics: ['A', 'A', 'B', 'B', 'All', 'All'].map((who, n) => ({ who, text: `[Sample line ${n + 1}]` })),
}));
