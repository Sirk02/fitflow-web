// Booking rules, the same ones booking-svc applies: a member books a class while it has room,
// joins its waitlist when it is full, and cannot be in two classes that overlap.
// The state is plain data ({ bookings: [classId], waitlist: [classId] }) and is never mutated.

export const emptyState = () => ({ bookings: [], waitlist: [] });

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const isBooked = (state, cls) => state.bookings.includes(cls.id);
export const isWaitlisted = (state, cls) => state.waitlist.includes(cls.id);

export const spotsLeft = (state, cls) => Math.max(0, cls.capacity - cls.booked - (isBooked(state, cls) ? 1 : 0));

export const overlaps = (a, b) => {
  if (a.id === b.id || a.day !== b.day) return false;
  const startA = toMinutes(a.time);
  const startB = toMinutes(b.time);
  return startA < startB + b.minutes && startB < startA + a.minutes;
};

/** Returns { state, status }: status is booked | waitlisted | already | conflict. */
export function book(state, cls, classes) {
  if (isBooked(state, cls) || isWaitlisted(state, cls)) return { state, status: 'already' };
  const clash = classes.find((other) => isBooked(state, other) && overlaps(cls, other));
  if (clash) return { state, status: 'conflict', clash };
  if (spotsLeft(state, cls) > 0) {
    return { state: { ...state, bookings: [...state.bookings, cls.id] }, status: 'booked' };
  }
  return { state: { ...state, waitlist: [...state.waitlist, cls.id] }, status: 'waitlisted' };
}

/** Cancels a booking or leaves the waitlist. Returns { state, status }: cancelled | left | none. */
export function cancel(state, cls) {
  if (isBooked(state, cls)) {
    return { state: { ...state, bookings: state.bookings.filter((id) => id !== cls.id) }, status: 'cancelled' };
  }
  if (isWaitlisted(state, cls)) {
    return { state: { ...state, waitlist: state.waitlist.filter((id) => id !== cls.id) }, status: 'left' };
  }
  return { state, status: 'none' };
}

export const filterClasses = (classes, { day = null, type = null } = {}) => classes
  .filter((cls) => (day === null || cls.day === day) && (type === null || cls.type === type))
  .sort((a, b) => a.day - b.day || toMinutes(a.time) - toMinutes(b.time));

/** The member's week: booked classes in order, how many and how many minutes. */
export function weekSummary(state, classes) {
  const booked = filterClasses(classes).filter((cls) => isBooked(state, cls));
  return {
    booked,
    count: booked.length,
    minutes: booked.reduce((total, cls) => total + cls.minutes, 0),
    waitlisted: state.waitlist.length,
  };
}

/** Restores a saved state, dropping anything that no longer matches a class. */
export function restoreState(raw, classes) {
  try {
    const data = JSON.parse(raw);
    const known = new Set(classes.map((cls) => cls.id));
    const ids = (list) => (Array.isArray(list) ? [...new Set(list.filter((id) => known.has(id)))] : []);
    return { bookings: ids(data && data.bookings), waitlist: ids(data && data.waitlist) };
  } catch {
    return emptyState();
  }
}

/** staging | production | local, from the path the site is served under (Vite's BASE_URL). */
export const environmentOf = (baseUrl) => {
  if (/\/staging\/?$/.test(baseUrl)) return 'staging';
  if (baseUrl && baseUrl !== '/' && baseUrl !== './') return 'production';
  return 'local';
};
