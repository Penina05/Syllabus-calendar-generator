# Syllabus Calendar Generator

Upload course syllabi, automatically extract deadlines with AI, review them in a calendar, and export to Google Calendar or `.ics`.

## Features

- Upload a syllabus PDF
- Extract text with `pdf-parse`
- Detect assignments, quizzes, labs, midterms, finals, projects, and reading deadlines with the Gemini API
- Calendar view grouped by day
- Edit, add, or delete events before exporting
- Download `.ics` or open Google Calendar links

## Tech stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **PDF:** pdf-parse
- **AI:** Google Gemini API
- **Calendar export:** ics

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure Gemini:

```bash
cp server/.env.example server/.env
```

Add your API key from [Google AI Studio](https://aistudio.google.com/apikey) to `server/.env`:

```
GEMINI_API_KEY=your_key_here
```

3. Start development servers:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Production

```bash
npm run build
npm start
```

The Express server serves the built React app from `client/dist`.

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check and Gemini config status |
| `/api/syllabus/upload` | POST | Upload PDF (`syllabus` field), returns extracted events |
| `/api/syllabus/export/ics` | POST | Generate `.ics` file from events JSON |
| `/api/syllabus/export/google-urls` | POST | Build Google Calendar template URLs |

## Notes

- PDF uploads are limited to 10 MB and are deleted after processing.
- AI extraction quality depends on syllabus formatting. Always review dates before exporting.
- Google Calendar export opens one browser tab per event (Google does not support bulk import via URL).
