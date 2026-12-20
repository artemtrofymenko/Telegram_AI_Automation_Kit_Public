import assert from 'node:assert/strict';
import { test } from 'node:test';
import { messageLimit, triage } from '../src/core/triage.ts';
import { exampleMessage, mockCaseStudies, mockPackages, mockRequests } from '../src/data/mockData.ts';

test('every published scenario produces a usable draft with the expected route', () => {
  const expected = {
    lead: ['Lead intake', 'Sales'],
    inventory: ['Product inquiry', 'Sales'],
    billing: ['Support question', 'Billing'],
    booking: ['Booking request', 'Scheduling'],
    access: ['Support question', 'Support'],
    internal: ['Internal task', 'Operations'],
  };
  assert.deepEqual(mockCaseStudies.map(sample => sample.id).sort(), Object.keys(expected).sort());
  for (const [id, route] of Object.entries(expected)) {
    const draft = triage(exampleMessage(id));
    assert.deepEqual([draft.type, draft.assignedTo], route, id);
    assert.ok(draft.suggestedReply.length > 10, id);
    assert.doesNotMatch(draft.suggestedReply, /access granted|refund issued|invite sent|booked/i);
  }
});

test('each package offers the displayed price and marks starting prices', () => {
  for (const pkg of mockPackages) {
    const draft = triage('What does the ' + pkg.name + ' package include and how much does it cost?');
    assert.equal(draft.type, 'Lead intake');
    assert.ok(draft.suggestedReply.includes(pkg.name));
    assert.ok(draft.suggestedReply.includes('$' + pkg.price));
    assert.equal(draft.suggestedReply.includes('starts at'), pkg.id === 'PKG-003');
  }
});

test('intake rejects blank or oversized input without truncating accepted messages', () => {
  for (const input of ['', ' \n\t  ', 'a'.repeat(messageLimit + 1)]) assert.equal(triage(input), null);
  const input = 'a'.repeat(messageLimit);
  assert.equal(triage(input).originalMessage, input);
  const emoji = triage('😀'.repeat(140));
  assert.equal(Array.from(emoji.summary).length, 120);
  assert.ok(emoji.summary.endsWith('…'));
  assert.ok(emoji.summary.isWellFormed());
});

test('billing takes precedence over sales, also across spaces and newlines', () => {
  const draft = triage('  Can I book a consultation? I was CHARGED\nTWICE.  ');
  assert.equal(draft.assignedTo, 'Billing');
  assert.equal(draft.priority, 'High');
  assert.match(draft.originalMessage, /CHARGED\nTWICE/);
  assert.doesNotMatch(draft.summary, /\n/);
});

test('unmatched input calls for human review and avoids substring matches', () => {
  const draft = triage('Details in the notebook and pricebook.');
  assert.equal(draft.assignedTo, 'Unassigned');
  assert.match(draft.classification, /review manually/);
});

test('urgency and routing settings are independent and leave defaults intact', () => {
  const text = exampleMessage('billing');
  assert.equal(triage('Not urgent, can I book a call?').priority, 'Low');
  assert.equal(triage('No rush, please send pricing').priority, 'Low');
  assert.equal(triage('Please check ASAP').priority, 'High');
  const manual = triage(text, { flagUrgent: true, routeToTeam: false });
  assert.deepEqual([manual.assignedTo, manual.priority], ['Unassigned', 'High']);
  const normal = triage(text, { flagUrgent: false, routeToTeam: true });
  assert.deepEqual([normal.assignedTo, normal.priority], ['Billing', 'Medium']);
  assert.equal(triage(text).priority, 'High');
});

test('variations on duplicate charges reach Billing with high priority', () => {
  for (const text of ['I was double charged', 'Please help with duplicate charges',
    'Double-charged for Starter Bot', 'I see duplicate payments']) {
    const draft = triage(text);
    assert.deepEqual([draft.assignedTo, draft.priority], ['Billing', 'High'], text);
  }
  assert.equal(triage('I have a refund question').priority, 'Medium');
});

test('general support terms do not override pricing but service failures do', () => {
  const withSupport = triage('How much does Starter Bot cost with support?');
  assert.equal(withSupport.assignedTo, 'Sales');
  assert.match(withSupport.suggestedReply, /\$300/);
  const existing = mockRequests.find(request => request.id === 'REQ-007');
  assert.equal(triage(existing.originalMessage).assignedTo, 'Sales');
  assert.equal(triage('I cannot access the pricing page').assignedTo, 'Support');
});

test('only a single full package name can trigger a price quote', () => {
  assert.doesNotMatch(triage('What is the price of the Starter Bottle?').suggestedReply, /\$/);
  const comparison = triage('How much does Business Automation cost compared to Starter Bot?');
  assert.doesNotMatch(comparison.suggestedReply, /\$/);
  assert.match(comparison.suggestedReply, /compare/);
  assert.match(triage('Price for (STARTER   BOT)?').suggestedReply, /\$300/);
});

test('urgency respects negatives without hiding another urgent issue', () => {
  for (const text of ['Non-urgent', 'not an urgent request', 'not very urgent', 'No rush, not urgent']) {
    assert.equal(triage(text).priority, 'Low', text);
  }
  assert.equal(triage('Non-urgent booking but I am locked out').priority, 'High');
});

test('charges to a specific person or card take precedence over a pricing question', () => {
  for (const phrase of ['You charged me twice', 'You charged us twice', 'You charged my card twice']) {
    const draft = triage(phrase + ' for Starter Bot. What is the correct price?');
    assert.deepEqual([draft.assignedTo, draft.priority], ['Billing', 'High'], phrase);
    assert.doesNotMatch(draft.suggestedReply, /\$/);
  }
});

test('contracted negatives do not raise a routine request to High', () => {
  for (const phrase of ["This isn't urgent.", 'This isn’t an urgent request.', 'These aren’t urgent.']) {
    const draft = triage(phrase + ' Can I book a consultation?');
    assert.deepEqual([draft.assignedTo, draft.priority], ['Scheduling', 'Low'], phrase);
  }
  assert.equal(triage("This isn't urgent but my card was charged twice.").priority, 'High');
});

test('denied incidents do not override a real request or mask a later issue', () => {
  for (const prefix of ["I wasn't charged twice.", 'No duplicate charges.', 'I am not locked out.']) {
    const draft = triage(prefix + ' How much does Starter Bot cost?');
    assert.deepEqual([draft.assignedTo, draft.priority], ['Sales', 'Medium'], prefix);
    assert.match(draft.suggestedReply, /\$300/);
  }
  const problem = triage("I wasn't locked out, but you charged me twice.");
  assert.deepEqual([problem.assignedTo, problem.priority], ['Billing', 'High']);
});

test('a corrected charge count still routes the actual payment issue to Billing', () => {
  for (const count of ['three times', '3 times', 'multiple times']) {
    const text = 'I wasn’t charged twice, I was charged ' + count + ' for Starter Bot. What is the correct price?';
    const draft = triage(text);
    assert.deepEqual([draft.assignedTo, draft.priority], ['Billing', 'High']);
  }
  const regular = triage('I was not charged three times. What is the price of Starter Bot?');
  assert.deepEqual([regular.assignedTo, regular.priority], ['Sales', 'Medium']);
});
