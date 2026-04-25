# ⚡ OpticFlow

![License](https://img.shields.io/badge/License-MIT-blue.svg) ![React](https://img.shields.io/badge/React-19-blue) ![Vite](https://img.shields.io/badge/Vite-Fast-yellow) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-4.0-black) ![Framer Motion](https://img.shields.io/badge/Motion-Framer-pink)

**Day 26 / 30 - April Vibe Coding Challenge**

## 🔗 [Live Demo](https://optic-flow-laser-game.vercel.app/)

**OpticFlow** is an interactive HTML5/React puzzle game featuring cyberpunk aesthetics and dynamic grid-based laser raycasting. The player acts as a network hacker solving "OpticFlow Nodes" by rotating quantum mirrors to redirect a continuous pulse laser into a target node.

## 📸 Screenshots

![1](public/home-01.png)

![2](public/home-02.png)

![3](public/home-03.png)

![4](public/home-04.png)

## ✨ Features

*   **⚡ Dynamic Laser Raycasting:** The laser path evaluates collisions against grid bounds, opaque walls, and rotational mirrors via a geometric raycast simulation. React perfectly traces the laser mapping over an SVG container.
*   **🪞 Quantum Mirrors:** Click on mirrors natively scattered on the board to rotate them 90 degrees instantly, recalculating the entire beam trajectory in real-time.
*   **🎨 Cyberpunk Neon Vibe:** Designed with drop-shadows, layered linear gradients, scanlines, and high-contrast color palettes (Neon Cyan, Magenta, Green over deep space blues).
*   **🚀 Seamless Animations:** Framer Motion interpolation syncs mirror rotations, modal transitions, and victory pulses perfectly.
*   **📱 Universal Scaling:** Fully playable and responsive mobile-first design that scales perfectly across devices.

## 🛠️ Tech Stack

*   **Frontend Framework:** React 19 + TypeScript
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS 4 (Cyberpunk Neon Theme)
*   **Animations:** Framer Motion (`motion/react`)
*   **Icons:** Lucide React
*   **Graphics:** Dynamic SVG Path Generation

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/Barrsum/OpticFlow-Laser-Game.git
cd OpticFlow-Laser-Game
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the App
```bash
npm run dev
```

## 👤 Author

**Ram Bapat**
*   [LinkedIn](https://www.linkedin.com/in/ram-bapat-barrsum-diamos)
*   [GitHub](https://github.com/Barrsum)

---
*Part of the April 2026 Vibe Coding Challenge.*
