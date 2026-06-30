import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractTextFromPdf } from '../services/pdf.js';
import { extractEventsFromText } from '../services/gemini.js';
import { buildIcsFile, buildGoogleCalendarUrl } from '../services/calendar.js';
import { parseIcsFile } from '../services/icsParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../uploads');

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await fs.mkdir(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

function isPdf(file) {
  return file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
}

function isIcs(file) {
  const name = file.originalname.toLowerCase();
  return (
    file.mimetype === 'text/calendar' ||
    file.mimetype === 'application/octet-stream' ||
    name.endsWith('.ics')
  );
}

const router = express.Router();

router.post('/upload', upload.single('syllabus'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No PDF file uploaded' });
  }

  if (!isPdf(req.file)) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'Only PDF files are allowed' });
  }

  const courseName = req.body.courseName?.trim() || path.parse(req.file.originalname).name;

  try {
    const text = await extractTextFromPdf(req.file.path);
    const extracted = await extractEventsFromText(text, process.env.GEMINI_API_KEY);
    const events = extracted.map((event) => ({ ...event, courseName }));

    res.json({
      courseName,
      events,
      extractedTextPreview: text.slice(0, 500),
    });
  } catch (error) {
    console.error('Upload processing failed:', error);
    res.status(500).json({ error: error.message || 'Failed to process syllabus' });
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
});

router.post('/import/ics', upload.single('calendar'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No .ics file uploaded' });
  }

  if (!isIcs(req.file)) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'Only .ics calendar files are allowed' });
  }

  const courseName = req.body.courseName?.trim() || path.parse(req.file.originalname).name;

  try {
    const result = await parseIcsFile(req.file.path, courseName);
    res.json(result);
  } catch (error) {
    console.error('ICS import failed:', error);
    res.status(500).json({ error: error.message || 'Failed to import calendar' });
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
});

router.post('/export/ics', express.json(), (req, res) => {
  const { events, calendarName } = req.body;

  if (!Array.isArray(events) || events.length === 0) {
    return res.status(400).json({ error: 'No events to export' });
  }

  try {
    const icsContent = buildIcsFile(events, calendarName || 'Syllabus Calendar');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="syllabus-calendar.ics"');
    res.send(icsContent);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Export failed' });
  }
});

router.post('/export/google-urls', express.json(), (req, res) => {
  const { events } = req.body;

  if (!Array.isArray(events)) {
    return res.status(400).json({ error: 'Events array required' });
  }

  const urls = events.map((event) => ({
    id: event.id,
    url: buildGoogleCalendarUrl(event),
  }));

  res.json({ urls });
});

export default router;
