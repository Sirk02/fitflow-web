import { describe, expect, it } from 'vitest';
import {
  book, cancel, emptyState, environmentOf, filterClasses, overlaps, restoreState, spotsLeft, weekSummary,
} from '../src/booking.js';
import { CLASSES } from '../src/data.js';

const byId = (id) => CLASSES.find((cls) => cls.id === id);
const open = byId('c02'); // Yoga Flow, Monday 08:00, room left
const full = byId('c03'); // HIIT 30, Monday 18:00, full
const sameTime = { ...byId('c04'), id: 'x1', time: '18:15' }; // overlaps HIIT 30

describe('book', () => {
  it('books a class that has room', () => {
    const { state, status } = book(emptyState(), open, CLASSES);
    expect(status).toBe('booked');
    expect(state.bookings).toEqual(['c02']);
    expect(spotsLeft(state, open)).toBe(open.capacity - open.booked - 1);
  });

  it('puts the member on the waitlist when the class is full', () => {
    const { state, status } = book(emptyState(), full, CLASSES);
    expect(status).toBe('waitlisted');
    expect(state.waitlist).toEqual(['c03']);
    expect(state.bookings).toEqual([]);
  });

  it('does not book the same class twice', () => {
    const first = book(emptyState(), open, CLASSES).state;
    expect(book(first, open, CLASSES).status).toBe('already');
  });

  it('refuses a class that overlaps one already booked', () => {
    const classes = [...CLASSES, sameTime];
    const withFunctional = book(emptyState(), byId('c04'), classes).state;
    const result = book(withFunctional, { ...sameTime, time: '19:20' }, classes);
    expect(result.status).toBe('conflict');
    expect(result.clash.id).toBe('c04');
  });

  it('does not change the state it receives', () => {
    const state = emptyState();
    book(state, open, CLASSES);
    expect(state).toEqual(emptyState());
  });
});

describe('cancel', () => {
  it('cancels a booking and frees the spot', () => {
    const booked = book(emptyState(), open, CLASSES).state;
    const { state, status } = cancel(booked, open);
    expect(status).toBe('cancelled');
    expect(spotsLeft(state, open)).toBe(open.capacity - open.booked);
  });

  it('leaves a waitlist', () => {
    const waiting = book(emptyState(), full, CLASSES).state;
    expect(cancel(waiting, full)).toEqual({ state: emptyState(), status: 'left' });
  });
});

describe('schedule helpers', () => {
  it('detects overlapping classes on the same day only', () => {
    expect(overlaps(full, sameTime)).toBe(true);
    expect(overlaps(full, { ...sameTime, day: 1 })).toBe(false);
    expect(overlaps(open, full)).toBe(false);
  });

  it('filters by day and type, ordered by time', () => {
    const monday = filterClasses(CLASSES, { day: 0 });
    expect(monday.map((cls) => cls.time)).toEqual(['06:30', '08:00', '18:00', '19:00']);
    expect(filterClasses(CLASSES, { type: 'yoga' }).every((cls) => cls.type === 'yoga')).toBe(true);
  });

  it('sums the week of the member', () => {
    let state = book(emptyState(), open, CLASSES).state;
    state = book(state, byId('c05'), CLASSES).state;
    state = book(state, full, CLASSES).state;
    expect(weekSummary(state, CLASSES)).toMatchObject({ count: 2, minutes: 110, waitlisted: 1 });
  });

  it('restores a saved state and drops unknown classes', () => {
    const raw = JSON.stringify({ bookings: ['c02', 'gone', 'c02'], waitlist: ['c03'] });
    expect(restoreState(raw, CLASSES)).toEqual({ bookings: ['c02'], waitlist: ['c03'] });
    expect(restoreState('not json', CLASSES)).toEqual(emptyState());
  });

  it('tells the environment from the base path', () => {
    expect(environmentOf('/fitflow-web/staging/')).toBe('staging');
    expect(environmentOf('/fitflow-web/')).toBe('production');
    expect(environmentOf('/')).toBe('local');
  });
});
