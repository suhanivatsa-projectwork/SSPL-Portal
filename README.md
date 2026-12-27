SSPL – Centralized Research & Innovation Portal

A full-stack web application designed to provide a centralized platform for managing research projects, innovation activities, and project-related information.

🚀 Overview

The Centralized Research & Innovation Portal is an independent portfolio project inspired by research and innovation workflows.

The platform aims to organize research-related information through a structured web interface, making project information easier to access, manage, and monitor.

This project is independently developed for learning and portfolio purposes. It is not an official SSPL system and is not affiliated with or endorsed by SSPL.

✨ Key Features

- Centralized Dashboard: A unified interface for accessing research-related information.
- Project Management: Organize and manage project records.
- Admin Panel: Dedicated administrative interface.
- Responsive User Interface: Modern web interface designed for usability.
- Backend API: Server-side functionality using Node.js and Express.
- Data Management: Structured project data management.

Note: Keep only the features that are implemented and working in your current version.

🛠️ Tech Stack

Frontend

- React.js
- Vite
- JavaScript
- CSS3
- HTML5

Backend

- Node.js
- Express.js
- JavaScript

Development Tools

- Visual Studio Code
- Git
- GitHub
- npm

📁 Project Structure

SSPL-Portal/
│
├── backend/
│   ├── data/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Admin.jsx
│   │   ├── Admin.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md

⚙️ Installation & Setup

1. Clone the repository

git clone https://github.com/suhanivatsa-projectwork/SSPL-Portal.git

2. Navigate to the project

cd SSPL-Portal

3. Install backend dependencies

cd backend
npm install

Configure the environment variables required by the backend in a local ".env" file, using ".env.example" as a reference if provided.

4. Start the backend

Run the start command defined in "backend/package.json".

For example, if the start script is configured:

npm start

5. Install frontend dependencies

Open a second terminal:

cd SSPL-Portal/frontend
npm install

6. Start the frontend

npm run dev

Open the local URL displayed by Vite in your browser.

🔐 Security

- Environment files containing credentials are excluded from version control.
- Never publish API keys, passwords, tokens, or database credentials.
- Use ".env.example" to document required environment variables without exposing their values.

📸 Screenshots

Application screenshots will be added here to demonstrate the user interface and key functionalities.

🔮 Future Enhancements

- Enhanced analytics and reporting.
- Advanced project search and filtering.
- Improved user authentication and role-based access.
- Additional research collaboration features.
- Cloud deployment and accessibility.

👩‍💻 Author

Suhani Vatsa

B.Tech – Computer Science and Engineering (AI & ML)

GitHub: "@suhanivatsa-projectwork" (https://github.com/suhanivatsa-projectwork)

---

⭐ If you find this project interesting, feel free to explore the repository and share feedback.

Developed as an independent full-stack portfolio project.
