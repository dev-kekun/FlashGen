// textProcessing.js
// Smarter in-browser text processing and MCQ generation

const STOPWORDS = new Set([
  "the","and","a","an","of","in","to","is","are","was","were","be","been",
  "that","it","for","as","on","with","by","at","from","or","this","these",
  "those","we","you","they","he","she","i","them","his","her","their","our",
  "its","but","if","into","than","then","there","here","over","about","also",
  "can","may","might","should","could","would","will","shall","do","does","did",
  "have","has","had","not","no","one","two","three","four","five"
]);

// Count words in text
export function countWords(text = "") {
  const s = (text || "").trim();
  if (!s) return 0;
  return s.split(/\s+/).filter(Boolean).length;
}

// Determine max flashcards based on text length
export function calculateMaxFlashcards(wordCount) {
  const ratio = 30; // 30 words ≈ 1 card
  return Math.max(1, Math.floor(wordCount / ratio));
}

// Split text into meaningful sentences
export function splitSentences(text) {
  if (!text) return [];
  const raw = text.replace(/\s+/g, " ").trim()
    .split(/(?<=[.?!])\s+(?=[A-Z0-9\(\"])/g);
  const cleaned = raw.map(s => s.trim()).filter(s => s.length >= 20);
  const out = [];
  const seen = new Set();
  for (const s of cleaned) {
    const k = s.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(s); }
  }
  return out;
}

// Tokenize for keywords
function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/g, " ")
    .split(/\s+/)
    .filter(w => w && !STOPWORDS.has(w) && !/^\d+$/.test(w));
}

// Get top keywords from sentences
export function topKeywords(sentences, limit = 200) {
  const freq = new Map();
  for (const s of sentences) {
    for (const w of tokenize(s)) freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0, limit).map(([w])=>w);
}

// Pick keyword from a sentence
function pickKeywordFromSentence(sentence, corpusKeywords) {
  const toks = tokenize(sentence);
  for (const kw of corpusKeywords) if (toks.includes(kw)) return kw;
  return toks.sort((a,b)=>b.length-a.length)[0] || null;
}

// Build 3 distractors from corpus keywords
function buildDistractors(correct, corpusKeywords) {
  const pool = corpusKeywords.filter(k => k !== correct && k.length > 2);
  const picks = shuffle(pool).slice(0, 6);
  const distractors = [];
  for (let i=0;i<picks.length && distractors.length<3;i++) {
    const p = picks[i];
    if (!distractors.includes(p)) distractors.push(capitalize(p));
  }
  while (distractors.length < 3) distractors.push("(none)");
  return distractors;
}

function capitalize(s){ return s ? s[0].toUpperCase() + s.slice(1) : s; }

// Create cloze-style question
function clozeQuestion(sentence, answer) {
  const idx = sentence.toLowerCase().indexOf(answer.toLowerCase());
  if (idx === -1) {
    return sentence.length > 80 ? sentence.slice(0,80)+"..." : sentence;
  }
  const before = sentence.slice(0, idx);
  const after = sentence.slice(idx + answer.length);
  return (before + " _______ " + after).trim();
}

// Shuffle array
function shuffle(arr){
  const a = arr.slice();
  for (let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random() * (i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Main MCQ generator
export function generateMCQsFromText(text, requestedCount) {
  const sentences = splitSentences(text);
  const corpusKeywords = topKeywords(sentences, 400);

  const maxPossible = sentences.length;
  const count = Math.min(requestedCount, Math.max(1, maxPossible));

  const chosenSents = shuffle(sentences).slice(0, count);
  const mcqs = [];

  for (const s of chosenSents) {
    // Prefer phrases in parentheses, fallback to keyword
    let answer = (s.match(/\(([^)]+)\)/) || [])[1] || pickKeywordFromSentence(s, corpusKeywords);
    if (!answer) continue;

    const distractors = buildDistractors(answer, corpusKeywords);
    const choices = shuffle([capitalize(answer), ...distractors]);
    const correctIndex = choices.findIndex(c => c.toLowerCase() === answer.toLowerCase());

    const question = clozeQuestion(s, answer);

    mcqs.push({
      id: Math.random().toString(36).slice(2,9),
      source: s,
      question,
      choices,
      correctIndex,
      rawAnswer: capitalize(answer)
    });
  }

  // Handle extremely short text
  while (mcqs.length < requestedCount) {
    const base = mcqs[mcqs.length % mcqs.length] || {
      source: text,
      question: text.slice(0,80)+"...",
      choices: ["Option 1","Option 2","Option 3","Option 4"],
      correctIndex: 0,
      rawAnswer: "Option 1"
    };
    const newChoices = shuffle(base.choices.slice());
    mcqs.push({
      id: Math.random().toString(36).slice(2,9),
      source: base.source,
      question: base.question,
      choices: newChoices,
      correctIndex: newChoices.findIndex(c => c === base.rawAnswer),
      rawAnswer: base.rawAnswer
    });
    if (mcqs.length > requestedCount*2) break;
  }

  return mcqs.slice(0, requestedCount);
}
