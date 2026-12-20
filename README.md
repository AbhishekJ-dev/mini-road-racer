# Mini Road Racer 3D – Responsive Milestone Upgrade

## What changed
- Engine audio is louder and responds to speed/RPM; master volume slider and sound toggle are available in settings.
- Added a horn (H on keyboard and HORN touch button).
- Added mobile acceleration, brake, steering and nitro touch controls.
- Actual maximum speed increases with each level, using the selected car's base performance and a level progression formula.
- Ordinary level transitions no longer open a modal. A brief HUD message is shown instead.
- Car purchase offer appears only after milestone levels 10, 20, 30, 40, 50, etc.
- Environment palette changes through Downtown, Coastal, Highlands, Neon City and Future District themes as the level advances.
- Added responsive CSS for narrow screens, touch controls, modal sizing and safe-area spacing.
- Existing local demo registration, login, garage and saved account progress are retained.

## Run on Windows
1. Extract the ZIP completely.
2. Install Python 3 if it is not installed.
3. Double-click `START_GAME.bat`.
4. Keep the command window open and use the browser tab opened at `http://localhost:8000`.
5. Internet is required because Three.js is loaded from jsDelivr CDN.

Do not open `index.html` directly with `file://`.

## Controls
- Keyboard: Arrow keys / WASD to steer, accelerate and brake; Space for nitro; H for horn; P to pause.
- Touch: left, right, brake, horn, nitro and GO buttons at the bottom of the screen. Landscape is recommended on phones.

## Important prototype limitations
- Accounts and progress use browser localStorage for this demo. This is not secure production authentication and does not sync between devices or browsers. Do not reuse an important password.
- Engine and horn sounds are synthesised with Web Audio; they are configurable procedural sounds, not licensed recordings of real car engines.
- Environment themes change lighting, sky, fog and ground/road/water palettes. This build does not yet contain separate high-detail city asset packs or unique licensed 3D car models.
- The garage car names are fictional/inspired styling labels; no manufacturer affiliation is implied.

## GitHub Pages
GitHub Pages can host the static files, but it will not run the local Python server. Upload the contents of this folder to the repository and enable Pages in repository Settings. Ensure the browser has internet access for the Three.js CDN.


## Visual and gameplay improvement pass
- Added distinct procedural player-car silhouettes for starter, sports, muscle, luxury, racing, SUV, hypercar and electric categories. These are original Three.js primitive-based models, not licensed real-world vehicle meshes.
- Added vehicle-category-specific synthesised engine profiles and dual-tone press-and-hold horns. These are Web Audio synthesis, not recorded engine/horn samples.
- Added a high-beam courtesy response (F on desktop) for a nearby same-direction traffic vehicle only when a clear adjacent lane is detected. This is a simplified prototype AI, not full road-network traffic simulation.
- Added responsive text wrapping and component overflow hardening.
- Added high-beam mobile control and Back to Game control.

## Limitations
This package is an incremental improvement of the supplied source. Side-road joining traffic, fully realistic opposing-direction traffic, advanced lane reservations, genuine recorded vehicle audio, detailed 3D asset packs, and full automated browser/device testing are not implemented. The project should be tested in a browser after extraction.
