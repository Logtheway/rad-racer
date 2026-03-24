Rad Racer — Synthwave Turn-Based Racing

This is a small demo project: a 1980s-style turn-based racing game with a shop to buy/sell cars. It's built with plain HTML, CSS and vanilla JavaScript.

How to run (macOS zsh):

1. Start a static server from the project root. You can use Python 3's http.server:
   python3 -m http.server 8000
2. Open http://localhost:8000 in your browser.

Project structure:
- index.html — main page
- src/ — JavaScript modules (game, UI, shop, storage)
- styles/ — CSS files
- assets/ — placeholder assets

Controls and notes:
- Use the Main Menu to open the Shop, Garage, or start a Quick Race.
- Buy cars in the Shop if you have money; sell from the Garage for 60% of the price.
- Player data is saved to localStorage.

TODOs:
- Improve race simulation and add visual track
- Add items and more varied AI
- Replace placeholder assets with pixel-art sprites
