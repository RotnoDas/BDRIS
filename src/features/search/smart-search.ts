import { normalizeAsciiDigits } from '@/lib/format';
import type { SearchEntry } from './search-index';

export interface ResolvedSearchItem extends SearchEntry {
  title: string;
  desc: string;
  keywords: string;
}

interface IntentRule {
  /** Direct phrases or tokens in Bangla, English, or Banglish */
  triggers: readonly string[];
  /** Weighted entry IDs (higher weight ranks higher) */
  targets: readonly { id: string; weight: number }[];
  /** If true and query mentions neither birth nor death, ensure both birth & death targets surface */
  ambiguousPair?: readonly [string, string];
}

const BIRTH_SIGNALS = [
  'জন্ম',
  'নবজাতক',
  'শিশু',
  'বাচ্চা',
  'birth',
  'newborn',
  'baby',
  'ubrn',
  'jonmo',
  'janmo',
  'jonm',
];

const DEATH_SIGNALS = [
  'মৃত্যু',
  'মৃত',
  'মারা',
  'মরন',
  'মরণ',
  'death',
  'deceased',
  'udrn',
  'mrittu',
  'mritu',
  'mrittyu',
  'mrito',
  'marag',
];

/**
 * Lightweight local intent & synonym map covering Bangla, English, Banglish,
 * and common citizen questions (zero external APIs or dependencies).
 */
const INTENT_RULES: readonly IntentRule[] = [
  {
    // "নাম ভুল" / "বয়স ভুল" / "তথ্য সংশোধন" / "name mistake" / "shongshodhon"
    triggers: [
      'নাম ভুল',
      'ভুল',
      'ভুল হয়েছে',
      'ভুল হয়েছে',
      'বয়স ভুল',
      'বয়স ভুল',
      'তারিখ ভুল',
      'বানান ভুল',
      'ঠিকানা ভুল',
      'সংশোধন',
      'সংশধন',
      'পরিবর্তন',
      'হালনাগাদ',
      'নাম পরিবর্তন',
      'name mistake',
      'wrong name',
      'spelling mistake',
      'typo',
      'correction',
      'correct',
      'corretion',
      'edit',
      'update info',
      'change name',
      'nam bhul',
      'naam bhul',
      'bhul',
      'vul',
      'shongshodhon',
      'songshodhon',
      'sangsodhon',
      'poriborton',
    ],
    targets: [
      { id: 'birth-correction', weight: 120 },
      { id: 'death-correction', weight: 112 },
      { id: 'faq-2001', weight: 45 },
    ],
    ambiguousPair: ['birth-correction', 'death-correction'],
  },
  {
    // "সনদ হারিয়েছি" / "নষ্ট" / "নকল" / "পুনঃমুদ্রণ" / "lost certificate" / "reprint"
    triggers: [
      'সনদ হারিয়েছি',
      'সনদ হারিয়েছি',
      'হারিয়েছি',
      'হারিয়েছি',
      'হারিয়ে গেছে',
      'হারিয়ে গেছে',
      'হারানো',
      'নষ্ট',
      'ছিঁড়ে',
      'ছিঁড়ে',
      'পুনঃমুদ্রণ',
      'পুনমুদ্রন',
      'পুনঃমুদ্রন',
      'প্রতিলিপি',
      'নকল কপি',
      'ডুপ্লিকেট',
      'lost',
      'missing',
      'damaged',
      'reprint',
      'duplicate',
      'replacement',
      'harai',
      'haray',
      'harano',
      'hariye',
      'nosto',
      'punomudron',
      'protilipi',
    ],
    targets: [
      { id: 'birth-reprint', weight: 120 },
      { id: 'death-reprint', weight: 112 },
      { id: 'print', weight: 55 },
    ],
    ambiguousPair: ['birth-reprint', 'death-reprint'],
  },
  {
    // "কত টাকা লাগবে" / "নিবন্ধন ফি" / "বিনামূল্যে" / "fee" / "cost"
    triggers: [
      'কত টাকা লাগবে',
      'কত টাকা',
      'টাকা লাগবে',
      'টাকা',
      'ফি',
      'খরচ',
      'বিনামূল্যে',
      'বিনা ফিসে',
      'ফ্রি',
      'সরকারি ফি',
      'পেমেন্ট',
      'পরিশোধ',
      'how much',
      'fee',
      'fees',
      'cost',
      'charge',
      'price',
      'free',
      'payment',
      'pay',
      'taka',
      'koto taka',
      'lagbe',
      'khoroch',
      'binamulle',
    ],
    targets: [
      { id: 'fees-guide', weight: 125 },
      { id: 'pay-fee', weight: 88 },
      { id: 'birth-service', weight: 55 },
    ],
  },
  {
    // "আবেদন কোথায়" / "আবেদনের অবস্থা" / "track" / "status"
    triggers: [
      'আবেদন কোথায়',
      'আবেদন কোথায়',
      'আবেদনের অবস্থা',
      'অবস্থা',
      'কতদূর',
      'স্ট্যাটাস',
      'ট্র্যাক',
      'কোথায় আছে',
      'কোথায় আছে',
      'হয়েছে কিনা',
      'হয়েছে কিনা',
      'track',
      'tracking',
      'traking',
      'status',
      'where is my application',
      'application status',
      'progress',
      'abedon kothay',
      'abedon obostha',
      'obostha',
      'kothay',
      'kotodur',
    ],
    targets: [
      { id: 'track', weight: 165 },
      { id: 'print', weight: 52 },
      { id: 'my-applications', weight: 58 },
    ],
  },
  {
    // "jonmo nibondhon" / "birth certificate" / "জন্ম নিবন্ধন"
    triggers: [
      'জন্ম নিবন্ধন',
      'জন্ম সনদ',
      'নতুন জন্ম',
      'নবজাতক',
      'শিশুর জন্ম',
      'birth certificate',
      'birth registration',
      'birth cirtificate',
      'birth sertificate',
      'new birth',
      'apply birth',
      'jonmo nibondhon',
      'jonmo nibondon',
      'janmo nibondhon',
      'jonmo sonod',
      'jonmo',
      'nibondhon',
      'nibondon',
    ],
    targets: [
      { id: 'birth-service', weight: 118 },
      { id: 'birth-apply', weight: 114 },
      { id: 'verify', weight: 70 },
      { id: 'fees-guide', weight: 58 },
      { id: 'how-to-apply', weight: 50 },
    ],
  },
  {
    // "মৃত্যু সনদ" / "মৃত্যু নিবন্ধন" / "death certificate" / "mrittu"
    triggers: [
      'মৃত্যু সনদ',
      'মৃত্যু নিবন্ধন',
      'মৃত্যু',
      'মৃতু',
      'মৃত ব্যক্তি',
      'death certificate',
      'death registration',
      'death cirtificate',
      'death',
      'mrittu',
      'mritu',
      'mrittyu',
      'mrittu sonod',
      'mrittu nibondhon',
    ],
    targets: [
      { id: 'death-service', weight: 122 },
      { id: 'death-apply', weight: 115 },
      { id: 'verify', weight: 72 },
      { id: 'death-correction', weight: 56 },
      { id: 'death-reprint', weight: 52 },
    ],
  },
  {
    // Verify / check authenticity
    triggers: [
      'যাচাই',
      'আসল',
      'অনলাইন যাচাই',
      'সনদ যাচাই',
      'verify',
      'verifi',
      'verification',
      'everify',
      'check certificate',
      'authentic',
      'ubrn',
      'udrn',
      'jachai',
      'yachai',
      'sonod jachai',
    ],
    targets: [
      { id: 'verify', weight: 128 },
      { id: 'birth-search', weight: 65 },
      { id: 'death-search', weight: 60 },
    ],
  },
  {
    // Cancellation / duplicate registration
    triggers: [
      'বাতিল',
      'দ্বৈত',
      'দুইটা সনদ',
      'ডাবল সনদ',
      'cancel',
      'cancellation',
      'double',
      'batil',
    ],
    targets: [
      { id: 'birth-cancel', weight: 118 },
      { id: 'death-cancel', weight: 112 },
    ],
    ambiguousPair: ['birth-cancel', 'death-cancel'],
  },
  {
    // Record search
    triggers: [
      'রেকর্ড',
      'খুঁজুন',
      'সার্চ',
      'record search',
      'find record',
      'search record',
      'record',
    ],
    targets: [
      { id: 'birth-search', weight: 110 },
      { id: 'death-search', weight: 104 },
      { id: 'verify', weight: 70 },
    ],
    ambiguousPair: ['birth-search', 'death-search'],
  },
  {
    // Print application
    triggers: ['প্রিন্ট', 'ডাউনলোড', 'আবেদনপত্র', 'print', 'download', 'pdf'],
    targets: [
      { id: 'print', weight: 122 },
      { id: 'birth-reprint', weight: 72 },
      { id: 'death-reprint', weight: 66 },
    ],
  },
  {
    // Required documents / how to apply / process
    triggers: [
      'কাগজপত্র',
      'ডকুমেন্ট',
      'কী কী লাগবে',
      'কি কি লাগবে',
      'নিয়ম',
      'নিয়ম',
      'প্রক্রিয়া',
      'প্রক্রিয়া',
      'কীভাবে',
      'কিভাবে',
      'documents',
      'document',
      'checklist',
      'how to',
      'process',
      'guide',
      'kagoj',
      'kagojpotro',
      'ki ki lagbe',
      'kivabe',
    ],
    targets: [
      { id: 'fees-guide', weight: 110 },
      { id: 'how-to-apply', weight: 105 },
      { id: 'birth-service', weight: 72 },
    ],
  },
  {
    // Generic ambiguous "সনদ" / "certificate" / "sonod"
    triggers: ['সনদ', 'সার্টিফিকেট', 'certificate', 'cirtificate', 'sertificate', 'sonod'],
    targets: [
      { id: 'birth-service', weight: 90 },
      { id: 'death-service', weight: 86 },
      { id: 'verify', weight: 82 },
      { id: 'birth-reprint', weight: 58 },
      { id: 'death-reprint', weight: 54 },
    ],
    ambiguousPair: ['birth-service', 'death-service'],
  },
  {
    // Helpline / Contact / Laws / Login
    triggers: ['হেল্পলাইন', 'যোগাযোগ', 'সাহায্য', '৩৩৩', '333', 'help', 'contact', 'support'],
    targets: [{ id: 'contact-help', weight: 120 }],
  },
  {
    triggers: ['আইন', 'বিধিমালা', 'নির্দেশিকা', '২০০৪', '২০১৮', '২০২১', 'act', 'law', 'rules'],
    targets: [{ id: 'laws-guide', weight: 118 }],
  },
  {
    triggers: ['লগইন', 'অ্যাকাউন্ট', 'ড্যাশবোর্ড', 'login', 'account', 'dashboard', 'sign in'],
    targets: [
      { id: 'login', weight: 112 },
      { id: 'my-applications', weight: 96 },
      { id: 'create-account', weight: 84 },
    ],
  },
];

/**
 * Normalize Unicode (NFC), Bengali nukta/vowel-length variations, and punctuation
 * so queries like "সনদ হারিয়েছি" vs "সনদ হারিয়েছি" or "ভূল" vs "ভুল" match cleanly.
 */
export function normalizeQueryText(raw: string): string {
  return normalizeAsciiDigits(raw)
    .normalize('NFC')
    .toLowerCase()
    .replace(/য়/g, 'য়')
    .replace(/ড়/g, 'ড়')
    .replace(/ঢ়/g, 'ঢ়')
    .replace(/[।?!,.;:'"()[\]{}\-–—_/\\ঃ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Secondary phonetic normalization for common Bangla/Banglish spelling mistakes */
function foldSpelling(text: string): string {
  return text
    .replace(/ী/g, 'ি')
    .replace(/ূ/g, 'ু')
    .replace(/ণ/g, 'ন')
    .replace(/[শষ]/g, 'স')
    .replace(/ৌ/g, 'ো')
    .replace(/ৈ/g, 'ে')
    .replace(/sh/g, 's')
    .replace(/bh/g, 'v')
    .replace(/ph/g, 'f')
    .replace(/kh/g, 'k')
    .replace(/dh/g, 'd')
    .replace(/th/g, 't')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/([a-z])\1+/g, '$1');
}

/** Fast bounded Levenshtein distance (returns maxDist + 1 early when exceeded) */
function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  if (a === b) return 0;
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;

  let prev = new Array<number>(lenB + 1);
  let curr = new Array<number>(lenB + 1);
  for (let j = 0; j <= lenB; j++) prev[j] = j;

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let rowMin = i;
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[lenB]!;
}

function tokenMatches(qToken: string, candidateToken: string): number {
  if (!qToken || !candidateToken) return 0;
  if (candidateToken === qToken) return 18;
  if (candidateToken.startsWith(qToken) && qToken.length >= 2) return 13;
  if (candidateToken.includes(qToken) && qToken.length >= 3) return 10;

  const qFold = foldSpelling(qToken);
  const cFold = foldSpelling(candidateToken);
  if (cFold === qFold) return 15;
  if (cFold.startsWith(qFold) && qFold.length >= 3) return 11;

  if (qFold.length >= 4 && cFold.length >= 4) {
    const maxDist = qFold.length >= 7 ? 2 : 1;
    const dist = boundedLevenshtein(qFold, cFold, maxDist);
    if (dist <= maxDist) return dist === 1 ? 8 : 5;
  }
  return 0;
}

export interface SmartSearchOutput {
  results: ResolvedSearchItem[];
  detectedIntent: 'verify' | 'track' | null;
}

/**
 * Lightweight local smart search for BDRIS homepage:
 * - Supports Bangla, English, Banglish, typos, and natural-language citizen intents
 * - Surfaces both Birth and Death options for ambiguous queries
 * - Returns at most `maxResults` (default 5) ranked items
 */
export function runSmartSearch(
  rawQuery: string,
  items: readonly ResolvedSearchItem[],
  maxResults = 5,
): SmartSearchOutput {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      results: items.slice(0, maxResults),
      detectedIntent: null,
    };
  }

  const asciiDigits = normalizeAsciiDigits(trimmed).replace(/\D/g, '');
  const isRegNumber =
    asciiDigits.length >= 10 &&
    asciiDigits.length <= 17 &&
    /^[\d০-৯\s-]+$/.test(trimmed);
  if (isRegNumber) {
    const verifyItem = items.find((i) => i.id === 'verify');
    return {
      results: verifyItem ? [verifyItem] : items.slice(0, 1),
      detectedIntent: 'verify',
    };
  }

  const isAppId = /^(bdr|app|br|dr)[-\s]?\d{2,}/i.test(normalizeAsciiDigits(trimmed));
  if (isAppId) {
    const trackItem = items.find((i) => i.id === 'track');
    return {
      results: trackItem ? [trackItem] : items.slice(0, 1),
      detectedIntent: 'track',
    };
  }

  const normQuery = normalizeQueryText(trimmed);
  const foldedQuery = foldSpelling(normQuery);
  const queryTokens = normQuery.split(' ').filter(Boolean);

  const hasBirthIntent = BIRTH_SIGNALS.some((s) => {
    const ns = normalizeQueryText(s);
    return normQuery.includes(ns) || foldedQuery.includes(foldSpelling(ns));
  });
  const hasDeathIntent = DEATH_SIGNALS.some((s) => {
    const ns = normalizeQueryText(s);
    return normQuery.includes(ns) || foldedQuery.includes(foldSpelling(ns));
  });

  const scores = new Map<string, number>();
  const addScore = (id: string, delta: number) => {
    scores.set(id, (scores.get(id) ?? 0) + delta);
  };

  // 1. Intent & Synonym Rule Matching
  for (const rule of INTENT_RULES) {
    let bestTriggerScore = 0;

    for (const rawTrigger of rule.triggers) {
      const trig = normalizeQueryText(rawTrigger);
      const trigFold = foldSpelling(trig);

      if (normQuery === trig || foldedQuery === trigFold) {
        bestTriggerScore = Math.max(bestTriggerScore, 1.0);
      } else if (normQuery.includes(trig) || foldedQuery.includes(trigFold)) {
        bestTriggerScore = Math.max(bestTriggerScore, trig.includes(' ') ? 0.95 : 0.85);
      } else if (trig.includes(normQuery) && normQuery.length >= 3) {
        bestTriggerScore = Math.max(bestTriggerScore, 0.72);
      } else {
        // Check token-level typo match against single-word triggers
        const trigTokens = trig.split(' ');
        if (trigTokens.length === 1) {
          for (const qt of queryTokens) {
            const tm = tokenMatches(qt, trigTokens[0]!);
            if (tm >= 8) {
              bestTriggerScore = Math.max(bestTriggerScore, tm >= 15 ? 0.82 : 0.62);
            }
          }
        }
      }
    }

    if (bestTriggerScore > 0) {
      for (const target of rule.targets) {
        addScore(target.id, Math.round(target.weight * bestTriggerScore));
      }
      // Ambiguous query disambiguation: ensure BOTH Birth and Death options rank near top
      if (rule.ambiguousPair && !hasBirthIntent && !hasDeathIntent) {
        const [birthId, deathId] = rule.ambiguousPair;
        addScore(birthId, 24);
        addScore(deathId, 22);
      }
    }
  }

  // 2. Direct & Fuzzy Lexical Matching over Indexed Title, Description & Keywords
  for (const item of items) {
    const titleNorm = normalizeQueryText(item.title);
    const descNorm = normalizeQueryText(item.desc);
    const kwNorm = normalizeQueryText(item.keywords);
    const combinedTokens = `${titleNorm} ${kwNorm} ${descNorm}`.split(' ').filter(Boolean);

    if (titleNorm.includes(normQuery)) addScore(item.id, 70);
    else if (kwNorm.includes(normQuery)) addScore(item.id, 52);
    else if (descNorm.includes(normQuery)) addScore(item.id, 30);

    for (const qt of queryTokens) {
      let bestTokenHit = 0;
      for (const ct of combinedTokens) {
        const hit = tokenMatches(qt, ct);
        if (hit > bestTokenHit) bestTokenHit = hit;
        if (bestTokenHit >= 18) break;
      }
      if (bestTokenHit > 0) addScore(item.id, bestTokenHit);
    }

    // Apply explicit birth/death polarity boost when citizen clearly named one
    if (hasBirthIntent && !hasDeathIntent && item.id.includes('birth')) {
      addScore(item.id, 36);
    }
    if (hasDeathIntent && !hasBirthIntent && item.id.includes('death')) {
      addScore(item.id, 36);
    }
  }

  const ranked = items
    .map((item, idx) => ({ item, score: scores.get(item.id) ?? 0, idx }))
    .filter((entry) => entry.score >= 12)
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .slice(0, maxResults)
    .map((entry) => entry.item);

  return {
    results: ranked,
    detectedIntent: null,
  };
}
