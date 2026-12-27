// Reorder titles within each page. To add a card, insert an object such as
// {title:"Music",label:"Listen",url:"https://example.org/",description:"My playlists"}.
// Existing cards keep their HTML as a fallback when JavaScript is unavailable.
const cardsByPage = {
  "index": [
    "VinylPi",
    "Music",
    "Letterboxd",
    "Goodreads",
    "Gaming",
    "Socials",
    "Support",
    "Favorites",
    "Projects",
    "Donate blood in Central Kentucky"
  ],
  "music": ["Last.fm","Apple Music","Concert Archives","VinylPi","Music League"],
  "gaming": [
    "Steam",
    "Retro Achievements",
    "Exophase",
    "Twitch",
    "PlayStation",
    "Xbox",
    "Switch"
  ],
  "socials": [
    "Instagram",
    "LinkedIn",
    "GitHub",
    "AllTrails",
    "Discord"
  ],
  "payments": [
    "PayPal",
    "Zelle", "Amazon Wish List", "Tovala"
  ]
};
const grid = document.querySelector('main');
const originals = new Map(Array.from(grid.children, el => [el.querySelector('h2').textContent, el]));
for (const item of cardsByPage[grid.className] || []) {
  if (typeof item === 'string') {
    const card = originals.get(item);
    if (card) grid.append(card);
    continue;
  }
  if (new URL(item.url, location.href).protocol !== 'https:') continue;
  const card = document.createElement('a');
  card.href = item.url;
  card.style.cssText = 'background:#c3d6e3;color:#20221e';
  const label = document.createElement('small');
  label.textContent = item.label;
  const title = document.createElement('h2');
  title.textContent = item.title;
  const body = document.createElement('div');
  body.append(title,item.description || '');
  card.append(label,body);
  grid.append(card);
}
