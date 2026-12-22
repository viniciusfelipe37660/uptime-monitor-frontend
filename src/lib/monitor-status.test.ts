import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getMonitorState } from './monitor-status.ts';

const now = Date.parse('2026-01-01T12:00:00Z');
const minutesAgo = (minutes: number, isUp = true) => ({
  isUp,
  checkedAt: new Date(now - minutes * 60_000).toISOString(),
});

describe('getMonitorState', () => {
  it('waits for the first check instead of claiming the site is up', () => {
    assert.equal(getMonitorState(null, 60, now), 'pending');
    assert.equal(getMonitorState(undefined, 60, now), 'pending');
  });

  it('follows the latest recent check', () => {
    assert.equal(getMonitorState(minutesAgo(1), 60, now), 'up');
    assert.equal(getMonitorState(minutesAgo(1, false), 60, now), 'down');
  });

  it('stops trusting an old check, according to the interval', () => {
    assert.equal(getMonitorState(minutesAgo(5), 60, now), 'stale');
    assert.equal(getMonitorState(minutesAgo(5), 300, now), 'up');
    assert.equal(getMonitorState(minutesAgo(60, false), 900, now), 'stale');
  });
});
