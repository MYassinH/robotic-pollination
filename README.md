# Visual–Haptic Shared Autonomy for Robotic Pollination

A Khalifa University course-project website presenting RGB-D flower perception,
TIAGo simulation, and Touch X shared control.

**Website:** https://myassinh.github.io/robotic-pollination/

The website includes the project overview, control-mode illustration, team, acknowledgements,
current paper, four recorded control plots, and a demonstration-video section. The course is ROBO 755
Cognitive Robotics, instructed by Dr. Jorge Dias. The demonstration
recording is marked as pending until supplied.

## Structure

- `docs/`: published website, assets, configuration, and paper.
- `docs/project.json`: editable course, instructors, team, paper, and video.
- `scripts/`: validation and manuscript refresh helpers.
- `UPDATE-GUIDE.txt`: upload and publishing instructions.
- `INSTRUCTOR-MESSAGE.txt`: draft message with the project link.

GitHub Pages publishes `main` / `docs`. `.nojekyll` preserves the static site.
The website needs no dependency installation or framework build.

## Local checks and preview

Run `make check` and `make preview`. Open http://127.0.0.1:8765.
On a machine with Node installed, use `make check NODE=node`.

The main robot implementation remains in the separate private repository:
https://github.com/MYassinH/cogrobo_proj

This repository contains the public website, project images, and paper only.
