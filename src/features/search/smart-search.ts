import { normalizeAsciiDigits } from '@/lib/format';
import type { SearchEntry } from './search-index';

export interface ResolvedSearchItem extends SearchEntry {
  title: string;
  desc: string;
  keywords: string;
}

type IntentKind =
  | 'action-correction'
  | 'action-reprint'
  | 'action-fees'
  | 'action-track'
  | 'action-verify'
  | 'action-cancel'
  | 'action-search'
  | 'action-print'
  | 'action-docs'
  | 'action-help'
  | 'action-laws'
  | 'action-account'
  | 'general-birth'
  | 'general-death'
  | 'general-cert';

interface IntentRule {
  kind: IntentKind;
  /** True when the rule reflects a specific service action (outranks general categories) */
  isSpecificAction?: boolean;
  /** Direct phrases or tokens in Bangla, English, or Banglish */
  triggers: readonly string[];
  /** Weighted entry IDs (higher weight ranks higher) */
  targets: readonly { id: string; weight: number }[];
  /** Paired [birthId, deathId] for domain-specific & ambiguous boosting */
  domainPair?: readonly [string, string];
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
    kind: 'action-correction',
    isSpecificAction: true,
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
      { id: 'birth-correction', weight: 185 },
      { id: 'death-correction', weight: 180 },
      { id: 'faq-2001', weight: 40 },
    ],
    domainPair: ['birth-correction', 'death-correction'],
  },
  {
    kind: 'action-reprint',
    isSpecificAction: true,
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
      { id: 'birth-reprint', weight: 185 },
      { id: 'death-reprint', weight: 180 },
      { id: 'print', weight: 48 },
    ],
    domainPair: ['birth-reprint', 'death-reprint'],
  },
  {
    kind: 'action-fees',
    isSpecificAction: true,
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
      { id: 'fees-guide', weight: 205 },
      { id: 'pay-fee', weight: 95 },
      { id: 'birth-service', weight: 42 },
    ],
  },
  {
    kind: 'action-track',
    isSpecificAction: true,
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
      { id: 'track', weight: 210 },
      { id: 'my-applications', weight: 65 },
      { id: 'print', weight: 48 },
    ],
  },
  {
    kind: 'general-birth',
    // "jonmo nibondhon" / "birth certificate" / "জন্ম নিবন্ধন"
    triggers: [
      'জন্ম নিবন্ধন',
      'জন্ম সনদ',
      'নতুন জন্ম',
      'নবজাতক',
      'শিশুর জন্ম',
      'সন্তান জন্মগ্রহণ',
      'সন্তান জন্ম',
      'আমার সন্তান',
      'বিদেশে অবস্থান',
      'আমি বিদেশে',
      'বিদেশে',
      'প্রবাসী',
      'দূতাবাস',
      'birth certificate',
      'birth registration',
      'birth cirtificate',
      'birth sertificate',
      'new birth',
      'apply birth',
      'child was born',
      'living abroad',
      'abroad',
      'overseas',
      'embassy',
      'jonmo nibondhon',
      'jonmo nibondon',
      'janmo nibondhon',
      'jonmo sonod',
      'jonmo',
      'nibondhon',
      'nibondon',
    ],
    targets: [
      { id: 'birth-service', weight: 122 },
      { id: 'birth-apply', weight: 118 },
      { id: 'verify', weight: 68 },
      { id: 'fees-guide', weight: 54 },
      { id: 'how-to-apply', weight: 48 },
    ],
  },
  {
    kind: 'general-death',
    // "মৃত্যু সনদ" / "মৃত্যু নিবন্ধন" / "death certificate" / "mrittu"
    triggers: [
      'মৃত্যু সনদ',
      'মৃত্যু নিবন্ধন',
      'মৃত্যু',
      'মৃতু',
      'মৃত ব্যক্তি',
      'মারা গেছেন',
      'কেউ মারা',
      'পরিবারের কেউ মারা',
      'death certificate',
      'death registration',
      'death cirtificate',
      'death',
      'passed away',
      'family member died',
      'mrittu',
      'mritu',
      'mrittyu',
      'mrittu sonod',
      'mrittu nibondhon',
    ],
    targets: [
      { id: 'death-service', weight: 124 },
      { id: 'death-apply', weight: 118 },
      { id: 'verify', weight: 68 },
      { id: 'death-correction', weight: 52 },
      { id: 'death-reprint', weight: 48 },
    ],
  },
  {
    kind: 'action-verify',
    isSpecificAction: true,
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
      { id: 'verify', weight: 205 },
      { id: 'birth-search', weight: 62 },
      { id: 'death-search', weight: 58 },
    ],
  },
  {
    kind: 'action-cancel',
    isSpecificAction: true,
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
      { id: 'birth-cancel', weight: 185 },
      { id: 'death-cancel', weight: 180 },
    ],
    domainPair: ['birth-cancel', 'death-cancel'],
  },
  {
    kind: 'action-search',
    isSpecificAction: true,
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
      { id: 'birth-search', weight: 180 },
      { id: 'death-search', weight: 175 },
      { id: 'verify', weight: 65 },
    ],
    domainPair: ['birth-search', 'death-search'],
  },
  {
    kind: 'action-print',
    isSpecificAction: true,
    // Print application
    triggers: ['প্রিন্ট', 'ডাউনলোড', 'আবেদনপত্র', 'print', 'download', 'pdf'],
    targets: [
      { id: 'print', weight: 190 },
      { id: 'birth-reprint', weight: 72 },
      { id: 'death-reprint', weight: 68 },
    ],
  },
  {
    kind: 'action-docs',
    isSpecificAction: true,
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
      { id: 'fees-guide', weight: 160 },
      { id: 'how-to-apply', weight: 150 },
      { id: 'birth-service', weight: 70 },
    ],
  },
  {
    kind: 'general-cert',
    // Generic ambiguous "সনদ" / "certificate" / "sonod"
    triggers: ['সনদ', 'সার্টিফিকেট', 'certificate', 'cirtificate', 'sertificate', 'sonod'],
    targets: [
      { id: 'birth-service', weight: 90 },
      { id: 'death-service', weight: 86 },
      { id: 'verify', weight: 82 },
      { id: 'birth-reprint', weight: 58 },
      { id: 'death-reprint', weight: 54 },
    ],
    domainPair: ['birth-service', 'death-service'],
  },
  {
    kind: 'action-help',
    isSpecificAction: true,
    // Helpline / Contact / Laws / Login
    triggers: ['হেল্পলাইন', 'যোগাযোগ', 'সাহায্য', '৩৩৩', '333', 'help', 'contact', 'support', 'অফিস', 'কার্যালয়', 'office'],
    targets: [{ id: 'contact-help', weight: 185 }],
  },
  {
    kind: 'action-laws',
    isSpecificAction: true,
    triggers: ['আইন', 'বিধিমালা', 'নির্দেশিকা', '২০০৪', '২০১৮', '২০২১', 'act', 'law', 'rules'],
    targets: [{ id: 'laws-guide', weight: 185 }],
  },
  {
    kind: 'action-account',
    isSpecificAction: true,
    triggers: ['লগইন', 'অ্যাকাউন্ট', 'ড্যাশবোর্ড', 'login', 'account', 'dashboard', 'sign in'],
    targets: [
      { id: 'login', weight: 175 },
      { id: 'my-applications', weight: 145 },
      { id: 'create-account', weight: 115 },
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

  // 1. Intent & Synonym Rule Matching (evaluate specific action intents before general categories)
  const matchedRules: { rule: IntentRule; score: number }[] = [];
  for (const rule of INTENT_RULES) {
    let bestTriggerScore = 0;

    for (const rawTrigger of rule.triggers) {
      const trig = normalizeQueryText(rawTrigger);
      const trigFold = foldSpelling(trig);

      if (normQuery === trig || foldedQuery === trigFold) {
        bestTriggerScore = Math.max(bestTriggerScore, 1.0);
      } else if (normQuery.includes(trig) || foldedQuery.includes(trigFold)) {
        bestTriggerScore = Math.max(bestTriggerScore, trig.includes(' ') ? 0.96 : 0.88);
      } else if (trig.includes(normQuery) && normQuery.length >= 3) {
        bestTriggerScore = Math.max(bestTriggerScore, 0.72);
      } else {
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
      matchedRules.push({ rule, score: bestTriggerScore });
    }
  }

  const hasSpecificAction = matchedRules.some((m) => m.rule.isSpecificAction);

  for (const { rule, score } of matchedRules) {
    // When an explicit action intent (e.g. correction, reprint, fee, track) is present,
    // dampen broad category overview rules so specific action routes always rank #1.
    const dampening = hasSpecificAction && !rule.isSpecificAction ? 0.3 : 1.0;

    for (const target of rule.targets) {
      addScore(target.id, Math.round(target.weight * score * dampening));
    }

    if (rule.domainPair) {
      const [birthId, deathId] = rule.domainPair;
      if (hasBirthIntent && !hasDeathIntent) {
        // Explicit Birth + Action compound match -> boost birth action, suppress death opposite
        addScore(birthId, rule.isSpecificAction ? 145 : 40);
        addScore(deathId, rule.isSpecificAction ? -95 : -25);
      } else if (hasDeathIntent && !hasBirthIntent) {
        // Explicit Death + Action compound match -> boost death action, suppress birth opposite
        addScore(deathId, rule.isSpecificAction ? 145 : 40);
        addScore(birthId, rule.isSpecificAction ? -95 : -25);
      } else if (!hasBirthIntent && !hasDeathIntent) {
        // Ambiguous query (e.g. "সনদ হারিয়েছি" / "নাম ভুল") -> offer BOTH birth and death options at top
        addScore(birthId, 38);
        addScore(deathId, 36);
      }
    }
  }

  // 2. Direct & Fuzzy Lexical Matching over Indexed Title, Description & Keywords
  for (const item of items) {
    const titleNorm = normalizeQueryText(item.title);
    const descNorm = normalizeQueryText(item.desc);
    const kwNorm = normalizeQueryText(item.keywords);
    const combinedTokens = `${titleNorm} ${kwNorm} ${descNorm}`.split(' ').filter(Boolean);

    if (titleNorm.includes(normQuery)) addScore(item.id, 65);
    else if (kwNorm.includes(normQuery)) addScore(item.id, 46);
    else if (descNorm.includes(normQuery)) addScore(item.id, 24);

    for (const qt of queryTokens) {
      let bestTokenHit = 0;
      for (const ct of combinedTokens) {
        const hit = tokenMatches(qt, ct);
        if (hit > bestTokenHit) bestTokenHit = hit;
        if (bestTokenHit >= 18) break;
      }
      if (bestTokenHit > 0) addScore(item.id, bestTokenHit);
    }

    // Apply explicit birth/death domain alignment cleanly
    if (hasBirthIntent && !hasDeathIntent) {
      if (item.id.includes('birth')) addScore(item.id, 32);
      if (item.id.includes('death')) addScore(item.id, -45);
    }
    if (hasDeathIntent && !hasBirthIntent) {
      if (item.id.includes('death')) addScore(item.id, 32);
      if (item.id.includes('birth')) addScore(item.id, -45);
    }
  }

  const scored = items
    .map((item, idx) => ({ item, score: scores.get(item.id) ?? 0, idx }))
    .filter((entry) => entry.score >= 16)
    .sort((a, b) => b.score - a.score || a.idx - b.idx);

  // Prune weak peripheral noise when a clear top match exists
  const topScore = scored[0]?.score ?? 0;
  const minKeep = topScore >= 120 ? Math.max(32, Math.round(topScore * 0.24)) : 16;

  const ranked = scored
    .filter((entry) => entry.score >= minKeep)
    .slice(0, maxResults)
    .map((entry) => entry.item);

  return {
    results: ranked,
    detectedIntent: null,
  };
}
