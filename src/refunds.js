// Refunds for cancelled bookings: full refund 24 h or more before the class, half from 2 h, nothing after.

const HOUR = 60 * 60 * 1000;
export const FULL_REFUND_BEFORE = 24 * HOUR;
export const HALF_REFUND_BEFORE = 2 * HOUR;

/** Refund for a booking paid `amount`, cancelled at `now` for a class starting at `classStart`. */
export function refundAmount(amount, classStart, now) {
  if (!(amount > 0)) throw new RangeError('invalid amount');
  const left = new Date(classStart) - new Date(now);
  if (left >= FULL_REFUND_BEFORE) return amount;
  if (left >= HALF_REFUND_BEFORE) return Math.round(amount * 50) / 100;
  return 0;
}
