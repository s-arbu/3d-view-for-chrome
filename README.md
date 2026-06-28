<div align="center">

# 🌐 3D View: DOM Stacking Context Visualizer

**Stop guessing Z-indexes. Start seeing your DOM in true 3D.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.1-green.svg)](https://github.com/s-arbu/3d-view-for-chrome/releases)
[![Platform: Chromium](https://img.shields.io/badge/Platform-Chromium-lightgrey.svg)](/)
[![Three.js Engine](https://img.shields.io/badge/Powered_by-Three.js-black.svg)](https://threejs.org)

*A high-performance DevTools extension that brings the beloved "3D View" functionality to any Chromium browser. Debug layouts, stacking contexts, and nesting issues with an interactive, real-time 3D interface.*

<br/>
<img src="./assets/mockup.png" alt="3D View Mockup" width="300"/>
</div>

---

## 🛑 The Problem vs. 💡 The Solution

**The Problem:** Debugging overlapping elements, mysterious `z-index` bugs, and deep DOM nesting using the standard 2D inspector is frustrating and time-consuming.  
**The Solution:** **3D View** extracts your page's CSS stacking contexts (z-index, absolute positioning, opacity) and renders them along the Y-axis. You can literally *see* what's blocking what.

## ✨ Features

* **🔍 Depth Visualization:** See layers stacked perfectly based on their true DOM stacking context.
* **🖱️ Smooth Controls:** Rotate, pan, and zoom effortlessly powered by Three.js `OrbitControls`.
* **🎯 DevTools Integration:** Click any 3D layer to instantly highlight and jump to its source in the standard "Elements" panel.
* **🔄 Real-time Snapshots:** Hit refresh to immediately reflect new DOM/CSS changes.
* **🎨 Nesting Colors:** Layers are automatically color-coded by DOM depth for a clear visual hierarchy.

---

## 🚀 Installation (No Web Store Required)

Since this extension is distributed directly via GitHub to ensure rapid updates, installation takes just 30 seconds via your browser's Developer Mode.

1. Go to the **[Releases](../../releases)** section on the right sidebar of this repository.
2. Download the latest `3d-view-vX.X.X.zip` file under "Assets".
3. Extract the ZIP file into a folder on your computer.
4. Open your Chromium browser (Chrome, Brave, Edge, etc.) and navigate to: `chrome://extensions` (or `brave://extensions`).
5. Toggle **Developer mode** ON (usually in the top right corner).
6. Click **Load unpacked** (top left) and select the folder you just extracted.

*That's it! The extension is now installed in your DevTools.*

---

## 🎮 Usage Guide

1. Navigate to any website you want to debug.
2. Open **DevTools** (`F12` or `Right Click > Inspect`).
3. Click on the new **"3D View"** tab in the top navigation bar of DevTools. *(Tip: If you don't see it, click the `>>` overflow menu).*
4. The 3D snapshot will generate automatically.

**Navigation Controls:**

* **Rotate:** `Left Click + Drag`
* **Pan:** `Right Click + Drag`
* **Zoom:** `Scroll Wheel`
* **Inspect Element:** `Left Click` on any floating layer to jump to it in the Elements tab.

---

## 🧠 Architecture & How it Works

The extension operates with strict separation of concerns for maximum performance:

1. **Content Script:** Traverses the active page's DOM. It calculates the effective stacking level by analyzing `z-index`, CSS positioning (`absolute`, `relative`, `fixed`), opacity triggers, and nesting depth.
2. **DevTools Panel (`panel.js`):** Receives the parsed DOM data and utilizes **Three.js** to render it as a series of interactable 3D meshes with precise dimensions.

## 🤝 Contributing

Contributions, issues, and feature requests are highly welcome!
Feel free to check the [issues page](../../issues) if you want to contribute. When submitting a Pull Request, please ensure your code is performant, as the rendering loop needs to stay smooth.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

<div align="center">
  <i>Built with ❤️ for web developers.</i>
</div>
