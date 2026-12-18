MINI ROAD RACER 3D — ADVANCED GRAPHICS & STARTUP FIX

START
1. Extract the complete ZIP (right-click > Extract All).
2. Open the extracted Mini_Road_Racer_3D_ADVANCED folder.
3. Double-click START_GAME.bat.
4. The launcher starts a local server and opens your browser automatically.

REQUIREMENTS
- Python 3 installed and available as `py` or `python`.
- Internet connection to load Three.js from its CDN.
- A browser with WebGL enabled.

UPDATES
- Fixed PowerShell Start-Process redirection error.
- Launcher checks all required files and chooses a free port.
- Enhanced highway shoulders, rumble strips, reflective studs, vehicle wheel hubs and lights.
- Improved shadows, collision tolerance and frame-time handling.

CONTROLS
- Arrow keys or WASD to steer/accelerate/brake.
- Use on-screen controls on touch devices.
- Avoid traffic; collisions end the race.

NOTE
The launcher and archive structure were checked in this build environment. Actual Windows browser gameplay should be tested on your PC before publishing.

UPDATE NOTES (Collision + Visual Upgrade)
- Traffic collisions now use the actual rendered car positions and body-to-body overlap dimensions. The crash is triggered only when the visible car bodies reach each other, rather than from the steering target position.
- Updated sports-car body details, paint, glass, lighting, wheels, road surface texture, shadows and camera framing.

Collision update: traffic crashes are now detected by intersection of the visible car body bounding boxes, not an approximate centre-distance threshold. Road-edge crashes occur only when the visible player-car body crosses the road edge.
