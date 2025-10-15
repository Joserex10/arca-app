# Arca - A Modern, Local-First Notes App

<p align="center">
  <img src="https://i.imgur.com/JeX4CDj.png" alt="Arca Logo">
  <br>
</p>
<p align="center">
  A modern, minimalist, and powerful local-first notes application for thinkers and creators.
</p>

---

Arca is a beautiful desktop application for note-taking, built for those who value privacy, control, and a fluid creative process. All your notes are stored locally on your machine in plain Markdown files, giving you full ownership of your data.

### ✨ Key Features

* **📦 Local-First Vaults:** Your files, your machine. Open any local folder and start working.
* **✍️ Powerful WYSIWYG Editor:** A beautiful "What You See Is What You Get" Markdown editor powered by TipTap.
* **🧠 Visual Canvas:** An infinite canvas with diagramming tools (shapes, text, connections) to create mind maps and flowcharts.
* **🎨 Free-Draw Whiteboard:** A dedicated, full-screen whiteboard for brainstorming and sketching freely.
* **🖼️ Rich Media Support:** Paste images directly into your notes and canvases.
* **🔍 Instant Global Search:** Find any note or content across your entire vault in seconds.
* **💻 Cross-Platform:** Build and run on both Windows and Linux.

---

### 🚀 Getting Started

Follow these instructions to get a local copy up and running from source.

#### Prerequisites

* **Git:** [Download & Install Git](https://git-scm.com/downloads)
* **Node.js:** v18 or later recommended ([Download & Install Node.js](https://nodejs.org/))
* **Build Tools (for your OS):**
    * **Windows:** You'll need the "Desktop development with C++" workload from the Visual Studio Installer and Python. A simple way to get everything is to run this command in an **administrator** PowerShell:
        ```powershell
        npm install --global windows-build-tools
        ```
    * **Arch Linux:** Install the necessary build packages:
        ```bash
        sudo pacman -S base-devel fakeroot dpkg libxcrypt-compat
        ```

#### Setup and Running in Development

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/Joserex10/arca-app.git](https://github.com/Joserex10/arca-app.git)
    ```
2.  **Navigate into the project:**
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

#### Building the Installers

To create the final, packaged application (`.exe`, `.AppImage`, etc.), use the following commands:

* **To build for Windows:**
  ```bash
  npm run build:win

* **To build for Linux:**
  ```bash
  npm run build:linux

### 📄 License

This project is licensed under the MIT License.