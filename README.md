# Arca - A Modern, Local-First Notes App

<p align="center">
  <img src="https://i.imgur.com/JeX4CDj.png" alt="Arca Logo">
  <br>
  <span style="font-size: 2.5em; font-weight: bold; color: #E2E8F0;">Arca</span>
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

### 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.