import { randomUUID } from 'crypto';
import { GoogleGenerativeAI } from '@google/generative-ai';

const EVENT_TYPES = [
  'assignment',
  'quiz',
  'lab',
  'midterm',
  'final',
  'project',
  'reading',
  'other',
];

const DEFAULT_MODELS = [
  'gemini-2.5-flash',
  'gemini-1.5-flash',
  'gemini-2.0-flash',
];

const EXTRACTION_PROMPT = `You are a multilingual syllabus parser. Extract every dated course task from the syllabus text below.

The syllabus may be written in ANY language (English, French, Spanish, German, Hebrew, Arabic, Chinese, Japanese, Portuguese, Italian, etc.). Read and understand it regardless of language.

Return ONLY valid JSON (no markdown fences) as an array of objects with this shape:
{
  "title": "short descriptive title in the SAME language as the syllabus",
  "date": "YYYY-MM-DD",
  "type": "assignment|quiz|lab|midterm|final|project|reading|other",
  "description": "optional extra detail in the syllabus language, or null"
}

Rules:
- Include assignments, quizzes, labs, midterms, final exams, projects, reading deadlines, and similar dated tasks.
- Parse dates in any format used in the syllabus (MM/DD, DD/MM, written months, localized formats). Output ISO YYYY-MM-DD.
- If only a month/day is given, assume the current or next academic year logically.
- If a date range is given, use the due/deadline date.
- Keep titles and descriptions in the original syllabus language — do NOT translate to English.
- Skip undated items.
- Do not invent tasks that are not in the text.
- If nothing is found, return [].

Syllabus text:
`;

function getModelCandidates() {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (configured) {
    return [configured, ...DEFAULT_MODELS.filter((model) => model !== configured)];
  }
  return DEFAULT_MODELS;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isQuotaError(error) {
  const message = String(error?.message ?? error);
  return message.includes('429') || /quota|rate limit|too many requests/i.test(message);
}

function friendlyGeminiError(error) {
  if (isQuotaError(error)) {
    return new Error(
      'Gemini API quota exceeded for this model. Wait about a minute and try again, set GEMINI_MODEL=gemini-1.5-flash in server/.env, or enable billing at https://ai.google.dev/pricing',
    );
  }

  return new Error(error?.message || 'Gemini request failed');
}

async function generateWithModel(genAI, modelName, prompt) {
  const model = genAI.getGenerativeModel({ model: modelName });
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

export async function extractEventsFromText(text, apiKey) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  if (!text?.trim()) {
    return [];
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const prompt = EXTRACTION_PROMPT + text.slice(0, 30000);
  const models = getModelCandidates();
  let lastError = null;

  for (const modelName of models) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const raw = await generateWithModel(genAI, modelName, prompt);
        return parseEvents(raw);
      } catch (error) {
        lastError = error;
        console.warn(`Gemini ${modelName} attempt ${attempt + 1} failed:`, error.message);

        if (isQuotaError(error) && attempt === 0) {
          await sleep(25000);
          continue;
        }

        break;
      }
    }
  }

  throw friendlyGeminiError(lastError);
}

function parseEvents(raw) {
  const jsonText = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '');
  let parsed;

  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('AI returned invalid JSON. Try uploading again.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('AI response was not an array of events.');
  }

  return parsed
    .filter((item) => item?.title && item?.date)
    .map((item) => ({
      id: randomUUID(),
      title: String(item.title).trim(),
      date: normalizeDate(String(item.date)),
      type: EVENT_TYPES.includes(item.type) ? item.type : 'other',
      description: item.description ? String(item.description).trim() : '',
    }))
    .filter((item) => item.date);
}

function normalizeDate(value) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(date.getTime())) return null;
  return `${year}-${month}-${day}`;
}
