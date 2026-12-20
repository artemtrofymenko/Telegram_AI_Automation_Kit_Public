import type { Priority, Request, RequestType } from '../types/index.ts';
import { mockPackages } from '../data/mockData.ts';

export const messageLimit = 1000;
export const defaultPreferences = { routeToTeam: true, flagUrgent: true };
export type Preferences = typeof defaultPreferences;

type Route = {
  type: RequestType;
  reason: string;
  team: string;
  reply: string;
};

const duplicateCharge = /\b(?:charged twice|double[ -]charg(?:ed|es?)|duplicate (?:charges?|payments?))\b/i;
const support: Route = {
  type: 'Support question', team: 'Support', reason: 'Help with an existing service',
  reply: 'What were you trying to do, and what happened instead? Please leave out passwords and private details.',
};

// First match wins. An explicit problem outranks a sale, but "pricing with support" is a lead.
const rules: (Route & { pattern: RegExp })[] = [
  {
    pattern: new RegExp(duplicateCharge.source + String.raw`|\b(?:refund|billing issue|payment problem)\b`, 'i'),
    type: 'Support question', team: 'Billing', reason: 'Payment issue',
    reply: 'Could you share the order reference so we can check the payment? Please leave out card details.',
  },
  {
    ...support,
    pattern: /\b(?:broken|error|not working|(?:cannot|can['’]t) (?:log in|access)|locked out|trouble|hasn['’]t arrived)\b/i,
  },
  {
    pattern: /\b(?:code review|review (?:the )?pr|internal task|assign (?:this )?to|backend team|team reminder)\b/i,
    type: 'Internal task', team: 'Operations', reason: 'Team follow-up',
    reply: 'Who should review this, and when do you need it?',
  },
  {
    pattern: /\b(?:book|reserve|reschedule|schedule|appointment)\b/i,
    type: 'Booking request', team: 'Scheduling', reason: 'Schedule or change a meeting',
    reply: 'Which day, time and time zone work for you? We can check availability before confirming.',
  },
  {
    pattern: /\b(?:pricing|price|quote|cost|how much|interested in|estimate|free tier|proposal)\b/i,
    type: 'Lead intake', team: 'Sales', reason: 'Interest in services or pricing',
    reply: 'What would you like to automate, and roughly how many requests do you handle each week?',
  },
  {
    pattern: /\b(?:in stock|inventory|sku|variant|availability)\b/i,
    type: 'Product inquiry', team: 'Sales', reason: 'Stock or availability',
    reply: 'Which variant and quantity do you need? We can check availability before you order.',
  },
  { ...support, pattern: /\b(?:support|access)\b/i },
];

const fallback: Route = {
  type: 'Product inquiry', team: 'Unassigned', reason: 'No matching rule, review manually',
  reply: 'Could you tell us a little more about what you need?',
};

export type Triage = Pick<Request, 'originalMessage' | 'type' | 'priority' | 'assignedTo' | 'summary' | 'classification' | 'suggestedReply'>;

function detectPriority(text: string): Priority {
  const low = /\b(?:no rush|no hurry|low priority|non[ -]?urgent|not (?:an? |very )?urgent)\b/gi;
  const remaining = text.replace(low, '');
  if (duplicateCharge.test(text) || /\b(?:urgent|asap|immediately|locked out)\b/i.test(remaining)) return 'High';
  return remaining.length < text.length ? 'Low' : 'Medium';
}

function salesReply(text: string, generic: string): string {
  const words = text.toLowerCase().split(/\W+/).join(' ');
  const matches = mockPackages.filter(pkg => (' ' + words + ' ').includes(' ' + pkg.name.toLowerCase() + ' '));
  if (matches.length === 0) return generic;
  if (matches.length > 1) return 'Which features matter most to you? We can compare the packages for your workflow.';
  const [pkg] = matches;
  return 'Our ' + pkg.name + ' package ' + (pkg.startingAt ? 'starts at $' : 'costs $') + pkg.price +
    '. ' + pkg.description + ' What would you like to automate?';
}

export function triage(input: string, preferences: Preferences = defaultPreferences): Triage | null {
  const originalMessage = input.trim();
  if (!originalMessage || input.length > messageLimit) return null;
  const text = originalMessage.replace(/\s+/g, ' ');
  const rule = rules.find(({ pattern }) => pattern.test(text)) ?? fallback;
  const excerpt = Array.from(text);
  return {
    originalMessage,
    type: rule.type,
    priority: preferences.flagUrgent ? detectPriority(text) : 'Medium',
    assignedTo: preferences.routeToTeam ? rule.team : 'Unassigned',
    classification: rule.reason,
    summary: excerpt.length > 120 ? excerpt.slice(0, 119).join('') + '…' : text,
    suggestedReply: rule.type === 'Lead intake' ? salesReply(text, rule.reply) : rule.reply,
  };
}
