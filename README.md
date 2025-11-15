# CCNA study generator

The CCNA Study Generator is a mobile-friendly, single-page web application designed to help students preparing for the Cisco CCNA 200-301 exam. It uses the Gemini API's web grounding capabilities to generate highly accurate, syllabus-targeted study notes and practice questions for any topic on demand.

## Features

* Syllabus Targetting: Select from the six official CCNA exam domains (200-301 blueprint).

* Dynamic Generation: Generates key concepts, detailed explanations, and practice questions for specific topics (e.g., "OSPF").

* NetAcad Quick Links: Direct links to the three main Cisco Networking Academy course modules for quick reference.

* Mobile-Optimized Interface: Built with React and Tailwind CSS for excellent usability on phone screens.

* Web Grounding: Content is generated using live Google Search results, ensuring accuracy and up-to-date information.

## Prerequisites

To build and run this application, you need the following installed on your system:

* Node.js (v18 or newer): Used to run JavaScript outside the browser and manage packages.

* npm (Node Package Manager): Included with Node.js, used to install dependencies and run scripts.

* Git (Optional): Useful for managing the project if you track changes.

Installation Check (Cross-Platform)

* Open your terminal (Bash on Linux/macOS, PowerShell/CMD on Windows) and run:
```
node -v
npm -v
```

If these commands return version numbers, you are ready to proceed.

## Build & Run Instructions

This project uses Vite for the development environment. Follow these steps to set up the project locally.

Step 1: Initialize the Project

Start by creating the project folder and using npm to initialize a new Vite React app.

1. Create a project directory and navigate into it
mkdir ccna-study-app
cd ccna-study-app

2. Initialize a Vite project (select 'react' for framework, 'javascript' for variant)
`npm create vite@latest . -- --template react`

3. Install the primary dependencies
`npm install`

4. Install the icon library used in the app
`npm install lucide-react`


Step 2: Add Files

The app is built from a few files. You need to copy the corresponding content into the following paths:

* Main Application Code:

Create a file at src/CCNAStudyApp.jsx and paste the full code from the CCNA Study Generator file.

* Entry Point (already exists, but verify):

Verify the content of src/main.jsx matches the entry point provided in the conversation history (it imports CCNAStudyApp.jsx as App).

* Tailwind CSS Global Styles (already exists, but verify):

Verify the content of src/index.css includes the necessary Tailwind base imports.


Step 4: Run the Application

Execute the following command in your terminal within the ccna-study-app directory:

npm run dev


Vite will start the development server, usually at http://localhost:5173. Open this URL in any web browser to start using my CCNA Study Generator app!

## Important Notes

* Single-File Design: The application is designed as a single React file (CCNAStudyApp.jsx) to simplify deployment and collaboration.

* Dependencies: This requires react, react-dom, and lucide-react to be installed via npm.
