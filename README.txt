MINI ROAD RACER
===============

A small, responsive 2D arcade driving game made with plain HTML, CSS and JavaScript.

HOW TO PLAY
-----------
1. Extract the ZIP file.
2. Open index.html in Chrome, Edge or Firefox.
3. Select Start race.

CONTROLS
--------
Keyboard: Left/Right arrows or A/D to steer; Up to accelerate; Down to brake; P to pause/resume.
On-screen controls: Hold the steering, brake and accelerate buttons.

GAME RULES
----------
- Stay inside the white road-edge lines and avoid traffic.
- Complete the finish progress bar to advance to the next level.
- Every new level increases speed and traffic difficulty.
- Every new race starts at Level 1.
- Highest Level Reached is a permanent record and is not reset when you start again.

SAVED RECORDS
-------------
The game saves these records in your browser's localStorage: best score, highest level reached, total races, and the 8 most recent race results. Records are saved when a race ends, when you exit to the main menu, and when the page is closed or refreshed during a race. The Clear saved records button deletes these records after confirmation.

Important: records are stored locally in the browser on this device. They do not automatically sync between devices or browsers. Clearing browser site data may remove them. For multi-device accounts/cloud saves, a backend and database would be required.

EXIT OPTION
-----------
Use Exit to main menu to leave the current race and return to the start screen. The game cannot reliably close a browser tab/window by itself because browsers block websites from closing tabs the user opened. You can close the tab/window normally after exiting.

ONLINE AND OFFLINE
------------------
The game uses no external libraries, fonts, images, APIs or network requests. It works offline by opening index.html directly and can be deployed to a static hosting service such as GitHub Pages, Netlify or Vercel.

FILES
-----
index.html  - game layout and record display
style.css   - responsive styling
game.js     - game logic, controls, levels and local record storage
README.txt  - instructions
