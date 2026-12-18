// Loads the game engine and shows a useful message if the Three.js CDN is unreachable.
import('./game.js').catch((error => {
  console.error('Mini Road Racer 3D failed to load:', error);
  const host = document.getElementById('gameHost');
  if (host) {
    const panel = document.createElement('div');
    panel.style.cssText = 'position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:24px;background:#071321;color:#fff;font:16px/1.6 Arial,sans-serif;text-align:center';
    panel.innerHTML = '<div style="max-width:560px"><h2>3D engine could not load</h2><p>This game needs an internet connection to download Three.js. Check your connection, then refresh the page. Also make sure you extracted the ZIP and opened the game through START_GAME.bat or VS Code Live Server — not from inside the ZIP preview.</p><button onclick="location.reload()" style="padding:12px 20px;border:0;border-radius:8px;font-weight:bold;cursor:pointer">RETRY</button></div>';
    host.appendChild(panel);
  }
}));
