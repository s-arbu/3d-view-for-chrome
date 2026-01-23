# 🌐 3D View: DOM Stacking Context Visualizer

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](https://github.com/your-username/3d-view)
[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-orange.svg)](https://chrome.google.com/webstore)
[![Three.js](https://img.shields.io/badge/Three.js-Visualizer-black.svg)](https://threejs.org)

**3D View** is a high-performance Chrome DevTools extension that visualizes the DOM's stacking contexts (Z-index, nesting) in a stunning 3D interface. It brings the beloved "3D View" functionality from Microsoft Edge DevTools to Chrome, enabling developers to debug complex layouts and Z-index issues with ease.

![3D View Mockup](./assets/mockup.png)

---

## ✨ Features

- **🔍 Depth Visualization**: See your website's layers stacked along the Y-axis based on their stacking context and Z-index.
- **🖱️ Interactive Controls**: Smooth rotation, panning, and zooming powered by Three.js `OrbitControls`.
- **🎯 Element Selection**: Click any 3D layer to instantly highlight and select the corresponding element in the Chrome "Elements" panel.
- **🔄 Real-time Snapshots**: Quickly refresh the 3D representation to reflect the latest DOM changes.
- **🎨 Nesting-Based Color Coding**: Layers are color-coded based on their depth in the DOM tree for better visual hierarchy.

## 🚀 Quick Start

### Installation

1. Download or clone this repository to your local machine.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click the **Load unpacked** button.
5. Select the `3d-view` folder (the root directory containing `manifest.json`).

### Usage

1. Navigate to any website you want to inspect (e.g., [GitHub](https://github.com)).
2. Open **Chrome DevTools** (`F12` or `Right Click > Inspect`).
3. Locate the **"3D View"** tab in the top navigation panel.
    - *Tip: If it's hidden, click the `>>` overflow menu.*
4. The extension will automatically generate a 3D snapshot of the page.
5. **Navigation**:
    - **Rotate**: `Left Click + Drag`
    - **Pan**: `Right Click + Drag`
    - **Zoom**: `Scroll Wheel`
    - **Inspect**: `Left Click` on a layer to jump to its source in the Elements tab.

## 🛠️ Built With

- **[Three.js](https://threejs.org/)** - 3D Engine for rendering the web layers.
- **Vanilla JavaScript** - Core logic for DOM traversal and stacking context calculation.
- **CSS3** - For the DevTools panel interface styling.
- **Chrome Extension API (MV3)** - Integration with DevTools and messaging.

## 📂 Project Structure

```text
3d-view/
├── assets/             # Images and design assets
├── src/
│   ├── lib/            # Local dependencies (Three.js, OrbitControls)
│   ├── icons/          # Extension icons
│   ├── content_script.js# DOM data extraction logic
│   ├── devtools.js     # DevTools panel registration
│   ├── panel.js        # Main 3D rendering application
│   └── panel.html      # UI structure for the 3D panel
├── manifest.json       # Extension configuration
└── README.md           # Project documentation
```

## 🧠 How it Works

The extension uses a specialized **Content Script** to traverse the active page's DOM. It calculates the effective stacking level of each element by analyzing:

1. `z-index` values.
2. Positioning (`absolute`, `relative`, `fixed`, `sticky`).
3. Opacity and other CSS properties that trigger new stacking contexts.
4. Nesting depth.

This data is then sent to the **DevTools Panel**, where **Three.js** renders it as a series of 3D boxes with appropriate dimensions and coordinates.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Built with ❤️ for web developers.*
