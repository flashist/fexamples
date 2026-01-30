# PixiJS v8 + FConsole Foundation Demo

A high-performance, modern graphics demonstration showcasing the **Flashist Foundation** stack. This project serves as a reference implementation for **PixiJS v8** integrated with **FConsole** for real-time debugging and performance monitoring.

## 🚀 Key Features

- **Native PixiJS v8**: Built from the ground up to utilize the latest PixiJS v8 features, including the new rendering pipeline (WebGPU/WebGL).
- **Physics-Based Interactivity**: A custom particle simulation using vector physics for fluid, organic movement.
- **Neon Bloom Aesthetics**: Leveraging PixiJS filters and additive blending to create a premium, "next-gen" visual style.
- **FConsole Integration (Preview)**: Pre-configured for real-time debugging. Note: Full runtime integration is pending an update to the `@flashist/fconsole` package for PixiJS v8 support.
- **Modern Tooling**: Powered by **Vite** and **TypeScript** for the fastest possible development cycle and type-safe graphics code.

## 🎮 Interactions

This demo is designed to be highly interactive:
- **Move Cursor**: Generates a gravitational pull that attracts the particle field.
- **Click/Tap**: Triggers a high-velocity particle "burst" at the cursor location.
- **Hover Boxes**: The interactive neon containers react to focus and mouse proximity.
- **Backquote (`)**: Toggle the **FConsole** overlay (Note: functionality currently awaiting library update).

## 🛠 Tech Stack

- **Core Engine**: [PixiJS v8](https://pixijs.com/)
- **Debugging**: [@flashist/fconsole](https://github.com/flashist/fconsole)
- **Framework**: [@flashist/appframework](https://github.com/flashist/appframework)
- **Build System**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

## 📦 Getting Started

### 1. Installation
Navigate to this project directory:
```bash
cd fexamples/src/modern-pixi8
```
Then install the dependencies:
```bash
npm install
```

### 2. Development
Start the local development server:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

### 3. Build & Production
To generate a production-ready bundle:
```bash
npm run build
```

---

*Part of the [Flashist Ecosystem](https://github.com/flashist).*
