# 📚 BookFinder — AI-Powered Free Book Search App

BookFinder is a **React + TailwindCSS** web app that lets you **search books for free** using the [Open Library API](https://openlibrary.org/developers/api).  
It’s fast, minimal, and production-ready — built for anyone who loves discovering books 📖

---

## 🚀 Features

✅ **Instant Search**  
Type any title, author, or ISBN — results appear in real-time (with smart debounce).  

✅ **Book Details**  
Click a book to view cover, authors, subjects, publisher, ISBNs, and a short snippet.  

✅ **Favorites System**  
Save your favorite books locally (works offline using `localStorage`).  

✅ **Responsive UI**  
Clean, modern design built with **TailwindCSS** — works on desktop and mobile.  

✅ **Curious Mode**  
Tap “I’m Feeling Lucky” for a random popular book search suggestion.  

✅ **Pagination + Error Handling**  
Browse large results easily and get clear messages for network errors.  

✅ **No API key needed**  
It’s 100% free and uses public data from Open Library.

---

## 🧠 Tech Stack

| Tech | Purpose |
|------|----------|
| ⚛️ React | Frontend UI Framework |
| 💨 TailwindCSS | Styling & Responsive Design |
| 🌐 Open Library API | Free Book Data |
| 💾 localStorage | Save Favorites Persistently |
| 🎬 Framer Motion | Smooth Animations & Modal Transitions |

---

## 🧩 Architecture Overview

- **Single-Page App**: All logic lives in one clean React component (`App.jsx`).
- **Hooks**: Uses `useState`, `useEffect`, and `useRef` for managing state & effects.
- **Debounced Fetching**: Waits for you to stop typing before calling the API.
- **Favorites Persistence**: Favorites list auto-saves in localStorage.
- **Responsive Grid Layout**: Dynamically adapts to screen size.

---

## 🛠️ Setup Instructions

1. **Clone this repo**
   ```bash
   git clone https://github.com/yourusername/bookfinder.git
   cd bookfinder
