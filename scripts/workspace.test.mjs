import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mockRequests } from '../src/data/mockData.ts';
import { triage } from '../src/core/triage.ts';
import { initialWorkspace, updateWorkspace } from '../src/core/workspace.ts';
import { countByStatus, findRequests } from '../src/core/inbox.ts';

test('seeded activity references real rows in chronological order, newest first', () => {
  const initial = initialWorkspace(mockRequests);
  assert.equal(initial.logs.length, initial.requests.length);
  for (const [index, log] of initial.logs.entries()) {
    const row = initial.requests[index];
    assert.equal(row.id, log.requestId);
    assert.equal(log.timestamp.getTime(), row.createdAt.getTime());
    if (index) assert.ok(log.timestamp <= initial.logs[index - 1].timestamp);
  }
});

test('a simulated message can be found, annotated and resolved in the same tab', () => {
  const start = initialWorkspace(mockRequests);
  const before = countByStatus(start.requests);
  const created = new Date();
  const added = updateWorkspace(start, {
    kind: 'create', draft: triage('Private example 731: charged twice'), at: created,
  });
  const request = added.requests[0];
  const id = request.id;
  assert.equal(findRequests(added.requests, 'New', 'Private example 731', 'created')[0], request);
  assert.equal(countByStatus(added.requests).New, before.New + 1);
  assert.equal(added.logs[0].requestId, id);
  const annotated = updateWorkspace(added, { kind: 'notes', id, notes: 'Private handoff', at: created });
  const at = new Date(created.getTime() + 1000);
  const closed = updateWorkspace(annotated, { kind: 'status', id, status: 'Resolved', at });
  assert.equal(closed.requests[0].internalNotes, 'Private handoff');
  assert.equal(closed.requests[0].updatedAt, at);
  assert.equal(closed.requests[0].createdAt, created);
  assert.equal(countByStatus(closed.requests).New, before.New);
  assert.equal(countByStatus(closed.requests).Resolved, before.Resolved + 1);
  assert.deepEqual(closed.logs.filter(log => log.requestId === id).map(log => log.eventType),
    ['status_updated', 'notes_updated', 'request_saved']);
  assert.doesNotMatch(JSON.stringify(closed.logs), /Private|731: charged/);
  assert.equal(request.internalNotes, '');
  assert.equal(request.status, 'New');
  assert.deepEqual(initialWorkspace(mockRequests), start);
});

test('repeating a status or note and editing an unknown ID leave timestamps and events intact', () => {
  const state = initialWorkspace(mockRequests);
  const row = state.requests.find(item => item.status === 'Resolved');
  for (const change of [
    { kind: 'status', id: row.id, status: 'Resolved' },
    { kind: 'notes', id: row.id, notes: row.internalNotes },
    { kind: 'status', id: 'unknown', status: 'New' },
  ]) assert.equal(updateWorkspace(state, { ...change, at: new Date() }), state);
});

test('simultaneous events have unique IDs and a replay is deterministic', () => {
  const start = initialWorkspace([]);
  const action = { kind: 'create', draft: triage('Any openings?'), at: new Date(5000) };
  const once = updateWorkspace(start, action);
  assert.deepEqual(updateWorkspace(start, action), once);
  const twice = updateWorkspace(once, action);
  assert.equal(new Set(twice.requests.map(row => row.id)).size, 2);
  assert.equal(new Set(twice.logs.map(log => log.id)).size, 2);
});

test('clearing notes keeps a single record of the change, without the note', () => {
  const start = initialWorkspace(mockRequests);
  const row = start.requests.find(item => item.internalNotes);
  const after = updateWorkspace(start, { kind: 'notes', id: row.id, notes: '', at: new Date() });
  assert.equal(after.requests.find(item => item.id === row.id).internalNotes, '');
  assert.equal(after.logs.length, start.logs.length + 1);
  assert.equal(after.logs[0].eventType, 'notes_updated');
  assert.ok(!JSON.stringify(after.logs).includes(row.internalNotes));
});
