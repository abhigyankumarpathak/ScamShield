import { ruleById, rules, type Rule, type RuleCategory } from './rules';
import { DISCLAIMER, type RedFlag, type RiskLevel, type RiskReport } from './types';

// Score thresholds. Kept low on purpose: when unsure, warn more, not less.
export const MEDIUM_AT = 3;
export const HIGH_AT = 6;
const MAX_FLAGS_SHOWN = 5;
const MAX_INPUT = 10_000;

// ---------- text cleanup ----------

export function normalize(text: string): string {
  return text
    .slice(0, MAX_INPUT)
    .normalize('NFKC')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/[ \t]+/g, ' ')
    .toLowerCase()
    .trim();
}

// ---------- links ----------

// TLDs we recognise as links when there is no http:// in front.
const KNOWN_TLDS = [
  'com', 'net', 'org', 'gov', 'edu', 'us', 'info', 'co', 'io', 'me', 'ly', 'gl', 'gd', 'at', 'cc', 'id',
  'top', 'xyz', 'icu', 'click', 'live', 'tk', 'ml', 'ga', 'cf', 'gq', 'buzz', 'rest', 'vip', 'cyou',
  'sbs', 'monster', 'shop', 'online', 'site', 'store', 'app', 'link', 'ru', 'cn', 'biz', 'support',
  'help', 'uk', 'ca', 'to', 'win', 'bid', 'loan', 'work', 'fun', 'today', 'pro', 'lol', 'mobi',
];

// Endings that are cheap to register and show up a lot in scam links.
export const RISKY_TLDS = new Set([
  'top', 'xyz', 'icu', 'click', 'live', 'tk', 'ml', 'ga', 'cf', 'gq', 'buzz', 'rest', 'vip', 'cyou',
  'sbs', 'monster', 'win', 'bid', 'loan', 'work', 'lol', 'support', 'help', 'online', 'site', 'ru', 'cn',
]);

// Brand words and the domains that really belong to them.
// Short words must match a whole piece of the domain ("ups" in
// "ups-track.com") so "groups.google.com" doesn't count.
const BRANDS: { token: string; official: string[]; wholePiece?: boolean }[] = [
  { token: 'amazon', official: ['amazon.com', 'amzn.com', 'a.co', 'amzn.to'] },
  { token: 'paypal', official: ['paypal.com', 'paypal.me'] },
  { token: 'apple', official: ['apple.com', 'icloud.com', 'apple.co'], wholePiece: true },
  { token: 'icloud', official: ['icloud.com', 'apple.com'] },
  { token: 'microsoft', official: ['microsoft.com', 'live.com', 'outlook.com', 'office.com'] },
  { token: 'netflix', official: ['netflix.com'] },
  { token: 'usps', official: ['usps.com', 'usps.gov'] },
  { token: 'ups', official: ['ups.com'], wholePiece: true },
  { token: 'fedex', official: ['fedex.com'] },
  { token: 'dhl', official: ['dhl.com'], wholePiece: true },
  { token: 'chase', official: ['chase.com'], wholePiece: true },
  { token: 'wellsfargo', official: ['wellsfargo.com', 'wf.com'] },
  { token: 'bankofamerica', official: ['bankofamerica.com', 'bofa.com'] },
  { token: 'citi', official: ['citi.com', 'citibank.com'], wholePiece: true },
  { token: 'capitalone', official: ['capitalone.com'] },
  { token: 'irs', official: ['irs.gov'], wholePiece: true },
  { token: 'ssa', official: ['ssa.gov'], wholePiece: true },
  { token: 'medicare', official: ['medicare.gov'] },
  { token: 'coinbase', official: ['coinbase.com'] },
  { token: 'venmo', official: ['venmo.com'] },
  { token: 'zelle', official: ['zellepay.com', 'zelle.com'] },
  { token: 'ezpass', official: ['e-zpassny.com', 'ezpassnj.com', 'ezpassva.com', 'ezpassmd.com', 'e-zpassiag.com'] },
  { token: 'ebay', official: ['ebay.com'] },
  { token: 'walmart', official: ['walmart.com'] },
  { token: 'costco', official: ['costco.com'] },
];

const DOMAIN_RE = new RegExp(
  String.raw`\b(?:https?:\/\/)?((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:` +
    KNOWN_TLDS.join('|') +
    String.raw`))(?=[\/:?#\s]|$|[.,!)'"])`,
  'g',
);
const IP_LINK_RE = /\b(?:https?:\/\/)?\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(?::\d+)?\//;

export function extractDomains(normalized: string): string[] {
  const found = new Set<string>();
  for (const match of normalized.matchAll(DOMAIN_RE)) {
    found.add(match[1].replace(/^www\./, ''));
  }
  return [...found];
}

// "secure.chase.com" -> "chase.com"; "foo.co.uk" -> "foo.co.uk"
export function registrableDomain(domain: string): string {
  const parts = domain.split('.');
  if (parts.length <= 2) return domain;
  const secondLevel = parts[parts.length - 2];
  const tld = parts[parts.length - 1];
  if (tld.length === 2 && ['co', 'com', 'gov', 'org', 'net', 'ac'].includes(secondLevel)) {
    return parts.slice(-3).join('.');
  }
  return parts.slice(-2).join('.');
}

// Undo common letter swaps: amaz0n -> amazon, paypa1 -> paypal, rn -> m
function unLeet(s: string): string {
  return s
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/\$/g, 's')
    .replace(/vv/g, 'w')
    .replace(/rn/g, 'm');
}

export function isLookalike(domain: string): boolean {
  const reg = registrableDomain(domain);
  if (reg.endsWith('.gov')) return false;
  const pieces = unLeet(domain).split(/[.-]/);
  const joined = unLeet(domain).replace(/[.-]/g, '');
  return BRANDS.some((brand) => {
    if (brand.official.includes(reg)) return false;
    // A real subdomain like "pay.amazon.com" is fine; this catches
    // "amazon.com-secure-login.top" because its registrable part is different.
    const hit = brand.wholePiece
      ? pieces.includes(brand.token)
      : joined.includes(brand.token);
    return hit;
  });
}

function linkFindings(normalized: string): Set<string> {
  const ids = new Set<string>();
  const domains = extractDomains(normalized);
  const hasIpLink = IP_LINK_RE.test(normalized);
  if (domains.length > 0 || hasIpLink) ids.add('link_in_message');
  for (const d of domains) {
    if (isLookalike(d)) ids.add('lookalike_domain');
    const tld = d.split('.').pop() ?? '';
    if (RISKY_TLDS.has(tld)) ids.add('risky_domain_ending');
  }
  return ids;
}

// ---------- scoring ----------

function ruleFires(rule: Rule, normalized: string): boolean {
  if (rule.patterns.length === 0) return false;
  if (!rule.patterns.some((p) => p.test(normalized))) return false;
  if (rule.guards?.some((g) => g.test(normalized))) return false;
  return true;
}

const SUSPICIOUS_LINKS = ['link_shortener', 'raw_ip_link', 'lookalike_domain', 'risky_domain_ending'];

interface Combo {
  when: (has: (cat: RuleCategory) => boolean, ids: Set<string>) => boolean;
  bonus: number;
}

// Some warning signs are much worse together than apart.
const COMBOS: Combo[] = [
  // "Pay with gift cards within 24 hours or be arrested"
  { when: (has) => has('payment') && (has('urgency') || has('threat') || has('secrecy')), bonus: 3 },
  // "Amazon: verify at amaz0n-help.top"
  {
    when: (has, ids) => has('impersonation') && SUSPICIOUS_LINKS.some((id) => ids.has(id)),
    bonus: 2,
  },
  // "Your package is on hold, update here: <link>"
  {
    when: (has) =>
      has('link') && (has('delivery') || has('billing') || has('prize') || has('threat')),
    bonus: 2,
  },
  // "Bank alert: confirm your PIN"
  { when: (has) => has('credentials') && (has('impersonation') || has('link')), bonus: 2 },
  // "Grandma it's me, I need bail money"
  { when: (has) => has('family') && (has('payment') || has('secrecy')), bonus: 2 },
  // Government + threat ("SSA: your number is suspended")
  { when: (has) => has('impersonation') && has('threat'), bonus: 1 },
];

// ---------- next step ----------

// One clear action per result, in priority order. None of these ever tell
// the user to use a link or number from the message itself.
const NEXT_STEPS: { categories: RuleCategory[]; text: string }[] = [
  {
    categories: ['remote_access'],
    text: "Close the page and don't call any number shown. Ask your trusted person.",
  },
  {
    categories: ['family'],
    text: 'Hang up or stop replying. Call your family member on their usual number.',
  },
  {
    categories: ['payment'],
    text: 'Do not send any money. Call your trusted person before doing anything.',
  },
  {
    categories: ['credentials'],
    text: 'Never share codes or passwords. Do not reply to this message.',
  },
  {
    categories: ['threat', 'impersonation'],
    text: 'Do not reply. Look up the real phone number yourself and call them.',
  },
  {
    categories: ['prize', 'investment', 'romance'],
    text: 'Do not send money or personal details. Stop replying to this person.',
  },
  {
    categories: ['link', 'delivery', 'billing'],
    text: "Don't tap the link. Go to the real website or app yourself.",
  },
  {
    categories: ['stranger', 'secrecy', 'urgency', 'callback'],
    text: 'Do not reply. Block the number and delete the message.',
  },
];

const LOW_NEXT_STEP = 'Still, never share codes or send money. Ask your trusted person if unsure.';

function pickNextStep(level: RiskLevel, firedRules: Rule[]): string {
  if (level === 'low') return LOW_NEXT_STEP;
  const cats = new Set(firedRules.map((r) => r.category));
  for (const step of NEXT_STEPS) {
    if (step.categories.some((c) => cats.has(c))) return step.text;
  }
  return 'Do not reply. Ask your trusted person if this is real.';
}

// ---------- main ----------

export interface Analysis {
  report: RiskReport;
  score: number;
  firedRuleIds: string[];
}

export function analyzeDetailed(text: string): Analysis {
  const normalized = normalize(text);

  const firedIds = new Set<string>();
  for (const rule of rules) {
    if (ruleFires(rule, normalized)) firedIds.add(rule.id);
  }
  for (const id of linkFindings(normalized)) firedIds.add(id);
  // A message whose only links are real .gov sites isn't pretending to be
  // the government (e.g. a Medicare.gov login code).
  const domains = extractDomains(normalized);
  if (domains.length > 0 && domains.every((d) => registrableDomain(d).endsWith('.gov'))) {
    firedIds.delete('gov_impersonation');
  }
  // A link that is already flagged as suspicious doesn't need the
  // generic "it has a link" flag too.
  if (SUSPICIOUS_LINKS.some((id) => firedIds.has(id))) firedIds.delete('link_in_message');

  const fired = [...firedIds].map((id) => ruleById[id]).filter(Boolean);
  const categories = new Set(fired.map((r) => r.category));
  const has = (cat: RuleCategory) => categories.has(cat);
  // Treat the generic link flag as a link for combos too.
  if (firedIds.has('link_in_message')) categories.add('link');

  let score = fired.reduce((sum, r) => sum + r.weight, 0);
  for (const combo of COMBOS) {
    if (combo.when(has, firedIds)) score += combo.bonus;
  }

  let level: RiskLevel = score >= HIGH_AT ? 'high' : score >= MEDIUM_AT ? 'medium' : 'low';
  if (fired.some((r) => r.severe)) level = 'high';

  const sorted = [...fired].sort((a, b) => b.weight - a.weight);
  const redFlags: RedFlag[] = sorted
    .slice(0, MAX_FLAGS_SHOWN)
    .map((r) => ({ id: r.id, plainEnglish: r.plainEnglish }));

  return {
    report: {
      level,
      redFlags,
      nextStep: pickNextStep(level, sorted),
      source: 'rules',
      disclaimer: DISCLAIMER,
    },
    score,
    firedRuleIds: sorted.map((r) => r.id),
  };
}

export function analyzeWithRules(text: string): RiskReport {
  return analyzeDetailed(text).report;
}
