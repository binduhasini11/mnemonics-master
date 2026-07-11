# 🧠 Mnemonics Master

An AI-powered memory coach that helps CBSE students generate creative, personalized mnemonics for difficult concepts. Built with Google's Gemini API, the application transforms hard-to-remember topics into memorable acronyms, phrases, and study aids to make exam preparation more effective.

🌐 **Live Demo:** https://mnemonics-master.ai.studio

---

## ✨ Features

### 🎓 Personalized Mnemonic Generation
- Select your **CBSE Class (6–12)**
- Choose your **Subject**
- Enter any difficult topic or concept
- Generate AI-powered acronyms and memory phrases instantly

### 🧩 Structured Learning Experience
Each generated mnemonic includes:
- **Acronym**
- **Memorable phrase**
- **Letter-by-letter explanation**
- **Memory tip** for easier recall

### 🔄 AI Refinement Loop
Not satisfied with the generated mnemonic?

Use the **"Want a better one?"** feature to provide feedback such as:
- "Make it shorter"
- "Make it funnier"
- "Include Zinc"

The AI regenerates a personalized version based on your preferences.

### 📚 Instant Inspiration
Explore built-in examples covering popular CBSE topics, including:
- Chemistry
- Physics
- Biology
- Geography
- Social Science

### 💾 Personal Study Deck
Save your favorite mnemonics directly in your browser.

Features include:
- Local storage persistence
- Filter by Class
- Filter by Subject
- Quick revision before exams

### 🎨 Modern Study Interface
- Notebook-inspired learning experience
- Responsive design
- Eye-friendly color palette
- High-contrast Neo-Brutalist styling
- Optimized for desktop and mobile

---

## 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| Frontend | Vite, TypeScript |
| Backend | Express.js |
| AI | Google Gemini API (`@google/genai`) |
| Styling | CSS |
| Storage | Browser Local Storage |

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Google Gemini API Key

### Installation

Clone the repository

```bash
git clone https://github.com/binduhasini11/mnemonics-master.git
```

Navigate into the project

```bash
cd mnemonics-master
```

Install dependencies

```bash
npm install
```

---

## 🔑 Environment Variables

Create a `.env.local` file in the project root.

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

---

## ▶️ Run Locally

```bash
npm run dev
```

Open:

```
http://localhost:5173
```

---

## 📂 Project Structure

```
mnemonics-master/
│
├── assets/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── server.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── metadata.json
└── README.md
```

---

## 📸 Preview

Visit the live application:

👉 https://mnemonics-master.ai.studio

> <img width="2836" height="1530" alt="image" src="https://github.com/user-attachments/assets/0f96f442-521e-4746-bd83-f46c6799d987" />

> <img width="2088" height="1510" alt="image" src="https://github.com/user-attachments/assets/af3f8fd1-04e1-45a9-8554-b521c5d293bb" />


---

## 💡 Future Improvements

- User authentication
- Cloud-based study deck synchronization
- Support for multiple curricula
- Flashcard revision mode
- Spaced repetition reminders
- Export mnemonics as PDF
- Dark mode

---

## 🤝 Contributing

Contributions, ideas, and bug reports are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push the branch
5. Open a Pull Request

---

## 👩‍💻 Author

**Bindu Hasini**

- GitHub: https://github.com/binduhasini11

---

## Acknowledgements

- Built using **Google Gemini API**
- Initially prototyped using **Google AI Studio** and further customized into a standalone application.
