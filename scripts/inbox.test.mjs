import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countByStatus, findRequests } from '../src/core/inbox.ts';

const request = (id, status, priority, minute) => ({
  id,
  status,
  priority,
  createdAt: new Date(2026, 11, 20, 10, minute),
  telegramUsername: 'demo_user',
  assignedTo: 'Casey',
  type: 'Booking request',
  originalMessage: 'Could I reserve a room on Friday?',
  summary: 'Customer wants to meet next week.',
});
const inbox = Object.freeze([
  request('REQ-001', 'New', 'High', 2),
  request('REQ-002', 'Waiting for customer', 'Low', 6),
  request('REQ-003', 'In progress', 'Medium', 4),
  request('REQ-004', 'Resolved', 'High', 5),
  request('REQ-005', 'New', 'High', 3),
]);
const ids = (rows) => rows.map((row) => row.id);

test('inbox counts use current statuses, independent of filters or earlier calls', () => {
  assert.deepEqual(countByStatus(inbox), { New: 2, 'In progress': 1, 'Waiting for customer': 1, Resolved: 1 });
  assert.deepEqual(countByStatus([]), { New: 0, 'In progress': 0, 'Waiting for customer': 0, Resolved: 0 });
  const updated = inbox.map((row) => row.id === 'REQ-001' ? { ...row, status: 'Resolved' } : row);
  assert.deepEqual(countByStatus(updated), { New: 1, 'In progress': 1, 'Waiting for customer': 1, Resolved: 2 });
});

test('status filter and case-insensitive ID search apply together', () => {
  assert.deepEqual(ids(findRequests(inbox, 'New', '  req-005 ', 'created')), ['REQ-005']);
  assert.deepEqual(findRequests(inbox, 'Resolved', 'REQ-005', 'created'), []);
  assert.deepEqual(ids(findRequests(inbox, 'New', '   ', 'created')), ['REQ-005', 'REQ-001']);
  assert.deepEqual(findRequests([], null, '', 'created'), []);
});

test('search includes sender, owner, type, original message and summary', () => {
  for (const query of ['@DEMO_', 'demo_user', 'casey', 'Booking', 'friday', 'meet next']) {
    assert.equal(findRequests(inbox, null, query, 'created').length, inbox.length, query);
  }
  assert.deepEqual(findRequests(inbox, null, 'nobody', 'created'), []);
});

test('priority breaks ties by newest date and neither order mutates the shared inbox', () => {
  assert.deepEqual(ids(findRequests(inbox, null, '', 'priority')), [
    'REQ-004', 'REQ-005', 'REQ-001', 'REQ-003', 'REQ-002',
  ]);
  assert.deepEqual(ids(findRequests(inbox, null, '', 'created')), [
    'REQ-002', 'REQ-004', 'REQ-003', 'REQ-005', 'REQ-001',
  ]);
});

test('search leaves private notes out of the results', () => {
  const withNotes = { ...inbox[0], internalNotes: 'Private handoff details' };
  assert.deepEqual(findRequests([withNotes], null, 'handoff', 'created'), []);
  assert.equal(findRequests([withNotes], null, 'req-001', 'created')[0], withNotes);
});

test('search finds a phrase across whitespace beyond the visible summary', () => {
  const long = {
    ...inbox[0],
    originalMessage: 'Order details. '.repeat(12) + 'I was charged\r\n  twice.',
    summary: 'Order details…',
  };
  for (const query of ['charged twice', ' CHARGED   TWICE ', 'charged\ttwice']) {
    assert.deepEqual(ids(findRequests([long], 'New', query, 'created')), ['REQ-001'], query);
    assert.deepEqual(findRequests([long], 'Resolved', query, 'created'), []);
  }
});
