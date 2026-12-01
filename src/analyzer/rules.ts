// Red-flag rules for the local analyzer.
//
// Each rule has:
//  - patterns: if any matches the (lowercased) message, the rule fires
//  - guards:   if any matches, the rule does NOT fire. These stop false
//              alarms on real messages (store receipts, login codes, etc.)
//  - weight:   how strongly this points to a scam
//  - severe:   one of these alone is enough for "high"
//
// Every rule needs at least one scam fixture and one legit fixture in
// __tests__/fixtures/messages.json. The tests check this.

export type RuleCategory =
  | 'payment'
  | 'urgency'
  | 'threat'
  | 'secrecy'
  | 'impersonation'
  | 'remote_access'
  | 'link'
  | 'credentials'
  | 'stranger'
  | 'family'
  | 'prize'
  | 'investment'
  | 'romance'
  | 'delivery'
  | 'billing'
  | 'callback';

export interface Rule {
  id: string;
  category: RuleCategory;
  weight: number;
  severe?: boolean;
  plainEnglish: string;
  patterns: RegExp[];
  guards?: RegExp[];
}

// Phrases real companies put in their own messages, e.g.
// "We will never ask for your password" or "Don't share this code".
const NEVER_ASK =
  /\b(never|will not|won't|don't|do not)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(ask|call|text|email|request)\b/;
const DONT_SHARE = /\b(never|don't|do not)\s+(share|give|tell)\b(?:[^.!?\n]|\.(?=\S)){0,25}\b(code|pin|password)\b/;
// "Your transfer of $500 was sent" - a receipt for something the user did.
const COMPLETED_TRANSACTION =
  /\byour\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(was|has been|is)\s+(sent|completed|processed|received|deposited|approved)\b/;

// Gap of up to N characters inside one sentence.
const near = (n: number) => `(?:[^.!?\\n]|\\.(?=\\S)){0,${n}}`;

export const rules: Rule[] = [
  // ---------- payment ----------
  {
    id: 'gift_card_payment',
    category: 'payment',
    weight: 5,
    severe: true,
    plainEnglish:
      'They want you to pay with gift cards. Real companies and agencies never ask for this.',
    patterns: [
      new RegExp(
        `\\b(buy|purchase|get|pick up|grab|send|pay|paid|load|read|scratch)\\b${near(50)}\\b(gift ?cards?|prepaid (debit )?cards?|itunes cards?|google play cards?|steam cards?|apple cards?)\\b`,
      ),
      new RegExp(`\\bgift ?cards?\\b${near(50)}\\b(numbers?|codes?|pins?|scratch|back of|photos?|pictures?)\\b`),
      /\b(pay|payment)\b(?:[^.!?\n]|\.(?=\S)){0,30}\bin\b(?:[^.!?\n]|\.(?=\S)){0,20}\bgift ?cards?\b/,
    ],
    guards: [
      /\bthank(s| you)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(purchase|order|shopping)\b/,
      /\bgift ?card balance\b/,
      /\bhas been delivered\b/,
    ],
  },
  {
    id: 'wire_transfer',
    category: 'payment',
    weight: 4,
    plainEnglish: "They want you to wire money. Once it's sent, you can't get it back.",
    patterns: [
      /\bwire\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(money|funds|payment|\$|it|the amount|transfer)\b/,
      /\b(western union|moneygram|ria money)\b/,
      /\bsend\b(?:[^.!?\n]|\.(?=\S)){0,30}\bby wire\b/,
    ],
    guards: [COMPLETED_TRANSACTION],
  },
  {
    id: 'crypto_payment',
    category: 'payment',
    weight: 4,
    plainEnglish:
      "They want payment in Bitcoin or other crypto. Real companies and agencies don't ask for this.",
    patterns: [
      /\b(bitcoin|btc|crypto ?currency|crypto|usdt|tether|ethereum|eth wallet)\b/,
      /\b(bitcoin|crypto) (atm|machine|kiosk)\b/,
    ],
    guards: [COMPLETED_TRANSACTION],
  },
  {
    id: 'payment_app_transfer',
    category: 'payment',
    weight: 3,
    plainEnglish:
      "They want you to send money with an app like Zelle, Venmo, or Cash App. It's like handing over cash.",
    patterns: [
      /\b(send|pay|transfer|zelle|venmo)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(zelle|venmo|cash ?app|paypal)\b/,
      /\b(zelle|venmo|cash ?app)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(yourself|to me|to us|the money|me the|it to)\b/,
    ],
    guards: [
      /\byou (received|got|were sent)\b/,
      COMPLETED_TRANSACTION,
      /\bpaid you\b/,
    ],
  },
  {
    id: 'cash_pickup',
    category: 'payment',
    weight: 5,
    severe: true,
    plainEnglish:
      'They want cash sent by mail or picked up by a courier. Real agencies never do this.',
    patterns: [
      /\bcourier\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(pick up|collect|come by|come to)\b/,
      /\b(pick up|collect)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(the )?(cash|money)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(from you|at your)\b/,
      /\b(cash|money)\b(?:[^.!?\n]|\.(?=\S)){0,20}\bin (an|a) (envelope|box)\b/,
      /\b(mail|overnight|fedex|ship)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(the )?cash\b/,
    ],
  },
  {
    id: 'upfront_fee',
    category: 'payment',
    weight: 4,
    plainEnglish: "They want a fee before you get money or a prize. That's a common trick.",
    patterns: [
      /\b(processing|release|clearance|customs|transfer|handling|activation|delivery|redelivery|shipping) (fee|charge|cost)s?\b/,
      /\bpay\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(a|the|small)\b(?:[^.!?\n]|\.(?=\S)){0,10}\bfee\b/,
      /\b(taxes|fees?)\b(?:[^.!?\n]|\.(?=\S)){0,20}\bto (claim|receive|release|get)\b/,
    ],
    guards: [/\bno\b(?:[^.!?\n]|\.(?=\S)){0,15}\b(fee|charge|cost)s?\b/, /\bwaived\b/],
  },

  // ---------- pressure ----------
  {
    id: 'urgent_deadline',
    category: 'urgency',
    weight: 2,
    plainEnglish: "They are rushing you. Scammers hurry you so you don't stop to think.",
    patterns: [
      /\bwithin (\d+|one|two|twenty[- ]four|forty[- ]eight) (hours?|hrs?|minutes?|mins?)\b/,
      /\b(immediately|right away|right now|act now|asap|urgent(ly)?|final (notice|warning)|last (chance|warning|notice)|before it'?s too late)\b/,
      /\b(expires?|expiring|ends?) (today|tonight|soon|in \d+)\b/,
      /\bin (\d+|ten|thirty|twenty[- ]four) (minutes?|mins?|hours?|hrs?)\b/,
      /\bwill be (closed|cancell?ed|deleted|lost|charged)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(today|tonight|if)\b/,
    ],
    // Login codes normally say "expires in 10 minutes" - that's fine.
    guards: [/\bsale ends\b/, /\bcode\b[\s\S]{0,60}\bexpires?\b/],
  },
  {
    id: 'legal_threat',
    category: 'threat',
    weight: 5,
    plainEnglish:
      "It threatens arrest or legal trouble. Real agencies don't threaten people by text or phone.",
    patterns: [
      /\b(arrest(ed)?|warrant|lawsuit|sued|jail|prison|deport(ed|ation)?|legal action|court (case|order|date)|criminal (charges|case)|law enforcement|police will)\b/,
    ],
    guards: [/\bjury (duty|service)\b(?:[^.!?\n]|\.(?=\S)){0,60}\b(portal|summons by mail)\b/],
  },
  {
    id: 'account_suspended',
    category: 'threat',
    weight: 3,
    plainEnglish: 'It says your account is locked or shut off. Scammers use this to scare you.',
    patterns: [
      /\b(account|card|number|ssn|social security|benefits?|service|membership|apple id|icloud|password)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(suspended|locked|frozen|disabled|deactivated|terminated|blocked|restricted|compromised|on hold|will be (closed|cancell?ed))\b/,
      /\b(suspend|lock|freeze|disable|terminate|block|cancel|shut off|disconnect)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(your|the)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(account|card|service|power|electricity|water|gas|number|benefits?)\b/,
    ],
    guards: [/\byou (asked|requested|chose)\b/, /\bas you requested\b/],
  },
  {
    id: 'secrecy',
    category: 'secrecy',
    weight: 5,
    plainEnglish: "They ask you to keep it secret. Scammers don't want you to check with anyone.",
    patterns: [
      /\b(don'?t|do not|never|please don'?t)\s+(tell|let|inform|mention|discuss)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(anyone|anybody|mom|dad|family|the bank|bank|teller|police|wife|husband|kids|son|daughter|know)\b/,
      /\bkeep (this|it|our)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(secret|between us|private|confidential|quiet)\b/,
      /\bbetween (you and me|us)\b/,
      /\bif (the )?(bank|teller|anyone) asks\b/,
    ],
    guards: [/\b(surprise|party|birthday|present|anniversary)\b/, DONT_SHARE],
  },

  // ---------- pretending to be someone ----------
  {
    id: 'gov_impersonation',
    category: 'impersonation',
    weight: 3,
    plainEnglish:
      'It claims to be from the government. Agencies like the IRS and Social Security usually contact you by mail.',
    patterns: [
      /\b(irs|internal revenue|social security administration|ssa|medicare|fbi|dea|federal agent|u\.?s\.? marshals?|sheriff'?s? (office|department)|department of (justice|treasury|homeland)|treasury department|ftc|federal trade commission|customs and border|border protection)\b/,
      /\bsocial security (number|card|benefits?)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(suspended|frozen|fraud|crime|illegal)\b/,
    ],
    guards: [/\bmedicare (plan|advantage)? ?(enrollment|open enrollment) (is|runs|starts)\b/],
  },
  {
    id: 'company_mention',
    category: 'impersonation',
    weight: 1,
    plainEnglish:
      'It uses the name of a well-known company or bank. Scammers copy real names to look trustworthy.',
    patterns: [
      /\b(amazon|apple (id|support|pay|store|account|care)|icloud|microsoft|windows|paypal|netflix|geek squad|norton|mcafee|best ?buy|walmart|target|ebay|costco|chase|wells fargo|bank of america|citi(bank)?|capital one|us bank|pnc|td bank|usps|postal service|post office|ups|fedex|dhl|coinbase|venmo|zelle|cash app|verizon|at&t|t-mobile|comcast|xfinity)\b/,
    ],
  },
  {
    id: 'fraud_dept_callback',
    category: 'impersonation',
    weight: 3,
    plainEnglish:
      "It says a 'fraud team' will call you. Scammers call next, pretending to be your bank. Hang up and call the number on your card.",
    patterns: [
      /\b(fraud|security|protection) (team|department|dept|specialist|officer|agent)s?\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(will|is going to|may) (call|contact|reach out to)\b/,
      /\bthis is (the )?(fraud|security) (team|department|dept)\b/,
    ],
    guards: [NEVER_ASK],
  },
  {
    id: 'fake_charge_alert',
    category: 'billing',
    weight: 3,
    plainEnglish:
      "It warns about a charge or order you don't remember and asks you to call. Scammers use fake charges to get you on the phone.",
    patterns: [
      /\bif (this|it) (was|wasn'?t|was not) (not )?(you|made by you|authorized)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(call|contact|reply|press)\b/,
      /\bif you did(n'?t| not) (make|authorize|place|order|recognize)\b(?:[^.!?\n]|\.(?=\S)){0,60}\b(call|contact|press)\b/,
      /\b(renewal|subscription|order|purchase)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(has been|was|will be) (charged|placed|renewed|debited)\b(?:[^.!?\n]|\.(?=\S)){0,80}\bcall\b/,
    ],
    guards: [/\bnumber on the back of your card\b/, /\bnumber on your (bill|statement)\b/],
  },
  {
    id: 'tech_support',
    category: 'remote_access',
    weight: 5,
    severe: true,
    plainEnglish:
      "It says your computer has a problem or asks to get into your computer. Real tech companies don't contact you like this.",
    patterns: [
      /\b(anydesk|teamviewer|ultraviewer|logmein|screenconnect|remote (access|desktop|control|session))\b/,
      /\b(virus|malware|spyware|trojan|hack(ed|er|ers)?|infected|security (breach|alert|warning))\b(?:[^.!?\n]|\.(?=\S)){0,60}\b(computer|pc|laptop|device|phone|windows|mac|ip address)\b/,
      /\b(computer|pc|laptop|device)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(infected|hacked|compromised|virus|blocked|locked)\b/,
      /\b(do not|don'?t)\s+(turn off|shut down|restart|close)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(computer|pc|browser|device|page)\b/,
      /\bcall\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(microsoft|apple|windows|tech|technical|geek squad|norton|mcafee) support\b/,
    ],
  },
  {
    id: 'refund_overpayment',
    category: 'payment',
    weight: 4,
    plainEnglish:
      'It talks about a refund or overpayment. Scammers fake these to get you to send money back.',
    patterns: [
      /\b(overpaid|over-?payment|refunded too much|accidentally (sent|refunded|deposited|transferred))\b/,
      /\b(send|pay|return)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(back|the difference|the extra)\b/,
      /\bto (get|receive|process|claim) (your|the) refund\b/,
    ],
    guards: [/\byour refund (of|for)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(was|has been|is being) (issued|processed|sent)\b/],
  },

  // ---------- links ----------
  {
    id: 'link_shortener',
    category: 'link',
    weight: 3,
    plainEnglish: 'It has a shortened link that hides where it really goes.',
    patterns: [
      /\b(bit\.ly|tinyurl\.com|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rb\.gy|shorturl\.at|tiny\.cc|rebrand\.ly|t\.ly|s\.id|buff\.ly|shorte\.st|v\.gd)\//,
    ],
  },
  {
    id: 'raw_ip_link',
    category: 'link',
    weight: 4,
    plainEnglish: "It has a link made of numbers instead of a name. Real companies don't use links like this.",
    patterns: [/\b(https?:\/\/)?\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?\//],
  },
  // lookalike_domain and risky_domain_ending are checked in ruleEngine.ts
  // with real domain parsing; they have no regex patterns here.
  {
    id: 'lookalike_domain',
    category: 'link',
    weight: 4,
    severe: true,
    plainEnglish: "The link looks like a real company's website, but it isn't.",
    patterns: [],
  },
  {
    id: 'risky_domain_ending',
    category: 'link',
    weight: 2,
    plainEnglish: 'The link ends in an unusual way that scammers often use.',
    patterns: [],
  },
  {
    id: 'link_in_message',
    category: 'link',
    weight: 1,
    plainEnglish: "It has a link. Don't tap links in messages you didn't expect.",
    patterns: [],
  },

  // ---------- private info ----------
  {
    id: 'code_request',
    category: 'credentials',
    weight: 5,
    severe: true,
    plainEnglish: 'They ask for a code that was sent to you. Never share these codes with anyone.',
    patterns: [
      /\b(send|give|tell|read|share|forward|text|reply with|confirm|provide)\b(?:[^.!?\n]|\.(?=\S)){0,25}\b(the|that|your|this|6[- ]digit|six[- ]digit|verification|security|login|one[- ]time)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(code|pin|otp|passcode)\b/,
      /\bwhat('?s| is) the code\b/,
      // "I sent my code to your number by mistake, can you send it back?"
      /\bcode\b[\s\S]{0,80}\b(send|give|tell|read|forward|text) (it|that|the code|them)\b/,
      /\bcode (i|we|that was|you)\b(?:[^.!?\n]|\.(?=\S)){0,15}\b(just )?(sent|got|received|texted)\b/,
    ],
    guards: [DONT_SHARE, NEVER_ASK],
  },
  {
    id: 'personal_info_request',
    category: 'credentials',
    weight: 5,
    severe: true,
    plainEnglish:
      'They ask for private information like passwords, PINs, bank details, or your Social Security number.',
    patterns: [
      /\b(confirm|verify|update|provide|send|enter|give|re-?enter|validate|reply with|tell (me|us))\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(ssn|social security number|password|pin|bank account|account number|routing number|card number|card details|date of birth|medicare number|member id|mother'?s maiden|login|credentials|billing (info|information|details)|payment (info|information|details|method)|personal (info|information|details)|identity|your (account|information|details))\b/,
      /\b(what is|what'?s) your\b(?:[^.!?\n]|\.(?=\S)){0,15}\b(ssn|social security|password|pin|account number)\b/,
    ],
    guards: [NEVER_ASK],
  },

  // ---------- strangers and family ----------
  {
    id: 'wrong_number_opener',
    category: 'stranger',
    weight: 3,
    plainEnglish:
      "It starts like a 'wrong number' text. Scammers use this to start a friendly chat with strangers.",
    patterns: [
      /\b(wrong number|sorry,? (i|we) (must )?(have|got) the wrong|is this not)\b/,
      /^(hi|hello|hey)[,!.]?\s+(is this|are you)\s+[a-z]+\??/,
      /\bwe met at\b(?:[^.!?\n]|\.(?=\S)){0,40}\bremember me\b/,
      /\bmy assistant\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(gave me|saved) (this|your) number\b/,
    ],
  },
  {
    id: 'new_number_family',
    category: 'family',
    weight: 4,
    plainEnglish:
      "Someone says they're family with a new phone number. Check by calling their old number.",
    patterns: [
      /\b(this is|it'?s)\b(?:[^.!?\n]|\.(?=\S)){0,15}\bmy new (number|phone)\b/,
      /\b(lost|broke|dropped|cracked)\b(?:[^.!?\n]|\.(?=\S)){0,10}\bmy phone\b/,
      /\b(save|delete)\b(?:[^.!?\n]|\.(?=\S)){0,15}\b(this|my old) number\b/,
    ],
    guards: [/\b(see you|dinner|pick me up)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(sunday|saturday|tomorrow|tonight)\b/],
  },
  {
    id: 'family_emergency',
    category: 'family',
    weight: 4,
    plainEnglish:
      'It describes a family emergency and asks for help fast. Scammers pretend to be loved ones.',
    patterns: [
      /\b(i'?m|i am|i was|i've been|i got)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(in jail|arrested|in trouble|in an accident|in a car accident|in the hospital|stuck|stranded|detained)\b/,
      /\b(bail|bond)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(money|\$|need|pay)\b/,
      /\b(grandma|grandpa|nana|papa|mom|dad)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(it'?s me|this is your (grandson|granddaughter|son|daughter))\b/,
      /\byour (grandson|granddaughter|son|daughter|nephew|niece)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(arrested|accident|jail|hospital|trouble)\b/,
      /\bneed\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(money|help|\$\d)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(fast|now|today|right away|please)\b/,
    ],
  },

  // ---------- too good to be true ----------
  {
    id: 'prize_claim',
    category: 'prize',
    weight: 4,
    plainEnglish: "It says you won a prize. You can't win a contest you didn't enter.",
    patterns: [
      /\b(you('?ve| have)? (won|been selected|been chosen)|winner|lottery|sweepstakes|jackpot|claim your (prize|reward|gift|winnings)|free (gift|iphone|prize|reward))\b/,
      /\bcongratulations\b(?:[^.!?\n]|\.(?=\S)){0,60}\b(won|selected|prize|reward|winner|chosen)\b/,
    ],
  },
  {
    id: 'investment_promise',
    category: 'investment',
    weight: 4,
    plainEnglish: 'It promises big or guaranteed profits. Real investments never guarantee money.',
    patterns: [
      /\bguaranteed\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(returns?|profits?|income|money|earnings)\b/,
      /\b(double|triple) your (money|investment)\b/,
      /\b(risk[- ]free|no risk)\b(?:[^.!?\n]|\.(?=\S)){0,20}\b(investment|profit|returns?|trading)\b/,
      /\b\d{2,}% (returns?|profits?|gains?)\b/,
      /\b(trading|investment) (platform|opportunity|mentor|group|signals?)\b/,
    ],
  },
  {
    id: 'romance_money',
    category: 'romance',
    weight: 4,
    plainEnglish:
      'Someone you only know online needs money for travel, fees, or an emergency. This is a common romance trick.',
    patterns: [
      /\b(deployed|stationed|oil rig|offshore|overseas|peacekeeping)\b(?:[^.!?\n]|\.(?=\S)){0,80}\b(money|funds|send|help|fee|ticket)\b/,
      /\b(money|funds|send|help)\b(?:[^.!?\n]|\.(?=\S)){0,60}\b(plane ticket|flight|visa|customs|come see you|be with you|meet you)\b/,
      /\bmy (love|darling|dearest|sweetheart)\b(?:[^.!?\n]|\.(?=\S)){0,80}\b(money|send|help|fee|funds)\b/,
    ],
  },

  // ---------- packages and bills ----------
  {
    id: 'delivery_problem',
    category: 'delivery',
    weight: 3,
    plainEnglish: "It says there's a problem with a package. Fake delivery texts are very common.",
    patterns: [
      /\b(package|parcel|shipment|delivery|item)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(could not be|couldn'?t be|cannot be|can'?t be|was not|wasn'?t|unable to be|failed|on hold|held|suspended|returned)\b/,
      /\b(re-?delivery|re-?schedule (your )?delivery|incomplete (address|information)|address (is )?incomplete|update your (address|delivery|shipping))\b/,
    ],
    guards: [/\b(was|has been) delivered\b/],
  },
  {
    id: 'unpaid_bill',
    category: 'billing',
    weight: 3,
    plainEnglish:
      'It says you owe money for a bill or toll. Check by going to the real website or calling the number on your bill.',
    patterns: [
      /\b(unpaid|outstanding|overdue|past due)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(toll|tolls|balance|bill|invoice|fine|fee|amount|payment)\b/,
      /\b(toll|e-?zpass|fastrak|sunpass)\b(?:[^.!?\n]|\.(?=\S)){0,40}\b(due|owe|unpaid|balance|violation|penalty)\b/,
      /\b(power|electricity|water|gas|service)\b(?:[^.!?\n]|\.(?=\S)){0,30}\b(shut off|disconnected|cut off)\b/,
    ],
    guards: [/\bautopay\b/, /\bthank you for your payment\b/],
  },
  {
    id: 'call_this_number',
    category: 'callback',
    weight: 1,
    plainEnglish: 'It gives a phone number to call. Look up the real number yourself instead.',
    patterns: [
      /\bcall\b(?:[^.!?\n]|\.(?=\S)){0,40}\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/,
      /\bcall\b(?:[^.!?\n]|\.(?=\S)){0,40}\b1?[\s.-]?8(00|33|44|55|66|77|88)[\s.-]?\d{3}[\s.-]?\d{4}\b/,
    ],
    guards: [/\b(number on the back of your card|number on your (bill|statement|card))\b/],
  },
];

export const ruleById: Record<string, Rule> = Object.fromEntries(rules.map((r) => [r.id, r]));
