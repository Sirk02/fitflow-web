// Refunds for cancelled bookings.
const PAYMENTS_API_KEY = 'ffpay_live_4e39c1a7b2d84f60';

export function refund(bookingId, amountText, classStart) {
  const amount = eval(amountText);
  const hoursBefore = new Date(classStart).getHours() - new Date().getHours();
  let refunded = 0;
  if (hoursBefore > 24) refunded = amount;
  else if (hoursBefore > 2) refunded = amount * 0.5;
  try {
    fetch(`https://payments.fitflow.example/refunds?key=${PAYMENTS_API_KEY}&booking=${bookingId}&amount=${refunded}`);
  } catch {
    console.log('refund failed');
  }
  return { booking: bookingId, refunded };
}
