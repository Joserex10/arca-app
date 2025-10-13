# Arca - A Modern, Local-First Notes App

<p align="center">
  <img src="https://i.imgur.com/JeX4CDj.png" alt="Arca Logo">
  <br>
</p>
Arca is a beautiful, minimalist, and powerful desktop application for note-taking, inspired by tools like Obsidian. It's built for thinkers, writers, and creators who value speed, privacy, and control over their data. All your notes are stored locally on your machine in plain Markdown files.

This project was built from the ground up using a modern stack, featuring a WYSIWYG Markdown editor, a node-based canvas for visual thinking, and a free-draw whiteboard for brainstorming.

---

### ✨ Core Features

* **Local-First Vaults:** Open any local folder as a "vault" and Arca will treat it as your workspace. All files (`.md`, `.canvas`, `.whiteboard`) and assets are stored directly by you.
* **Complete File Management:** A rich file explorer with full CRUD operations:
    * Create, rename, and delete notes, canvases, whiteboards, and folders.
    * Drag-and-drop to move files and folders.
* **Powerful WYSIWYG Editor:** A beautiful "What You See Is What You Get" Markdown editor built with TipTap. No more distracting syntax—just your content, styled beautifully.
* **Visual Thinking Canvas:** A near-infinite, zoomable canvas powered by React Flow.
    * Paste images directly onto the canvas to create movable, resizable nodes.
    * Connect nodes with smart edges to create mind maps, diagrams, and more.
* **Free-Draw Whiteboard:** A dedicated, full-screen whiteboard powered by `tldraw`. Perfect for brainstorming, sketching, and jotting down ideas freely.
* **Modern UI/UX:**
    * Tabbed interface to manage multiple open files.
    * Global search to instantly find content across all notes in your vault.
    * A status bar with word/character counts.
    * Elegant, custom modals for confirmations and alerts.
    * A beautiful welcome screen that remembers your recent vaults.

---

### 🛠️ Tech Stack

* **Framework:** [Electron](https://www.electronjs.org/) with [Vite](https://vitejs.dev/)
* **Language:** [TypeScript](https://www.typescriptlang.org/)
* **UI Library:** [React](https://reactjs.org/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Markdown Editor:** [TipTap](https://tiptap.dev/) (WYSIWYG)
* **Canvas/Node Editor:** [React Flow](https://reactflow.dev/)
* **Whiteboard/Drawing:** [tldraw](https://tldraw.dev/)
* **UI Components:** [Headless UI](https://headlessui.com/)
* **Icons:** [Lucide React](https://lucide.dev/)

---

### 🚀 Getting Started

Follow these instructions to get a local copy up and running for development purposes.

#### Prerequisites

* Node.js (v18 or later recommended)
* npm

#### Installation & Running

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/Joserex10/arca-app.git](https://github.com/Joserex10/arca-app.git)
    ```
2.  **Navigate to the project directory:**
    ```bash
    cd arca-app
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    ```
4.  **Run the development server:**
    ```bash
    npm run dev
    ```

---

### 📦 Installing the Application

You can find the latest compiled versions of Arca on the [Releases page](https://github.com/Joserex10/arca-app/releases).

#### Linux

There are two recommended ways to run Arca on Linux.

##### AppImage (Universal Method)

The `.AppImage` file is a portable package that runs on most Linux distributions (including Arch, Ubuntu, Fedora, etc.) without needing installation.

1.  Download the latest `.AppImage` file from the releases page.
2.  Make the file executable. You can do this through your file manager's properties menu, or in the terminal:
    ```bash
    chmod +x Arca-*.AppImage
    ```
3.  Double-click the file or run it from the terminal to start Arca:
    ```bash
    ./Arca-*.AppImage
    ```

##### Arch Linux (Native Installation via Pacman)

The `.pacman` package allows you to install Arca natively on your Arch Linux system.

1.  Download the latest file ending in `.pkg.tar.zst` from the releases page.
2.  Open a terminal in the directory where you downloaded the file.
3.  Install the package using `pacman`. **Important:** Due to a known issue with how `electron-builder` packages dependencies, you must use the `-Udd` flag to ignore a "missing dependency" warning for `http-parser`. This is safe because the required library is already included within the app.
    ```bash
    sudo pacman -Udd arca-*.pkg.tar.zst
    ```
    *(Replace the filename with the exact name of the downloaded package).*
4.  Once installed, you can find and launch **Arca** from your application menu.

To uninstall the application later, run:
```bash
sudo pacman -R arca

### 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.