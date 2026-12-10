// Demo catalog: the week's classes as catalog-svc would return them.
// `booked` counts other members' bookings; the signed-in member's own are kept in the browser.

export const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const TYPES = {
  spinning: { label: 'Spinning', color: '#f97316' },
  yoga: { label: 'Yoga', color: '#22c55e' },
  hiit: { label: 'HIIT', color: '#ef4444' },
  pilates: { label: 'Pilates', color: '#a855f7' },
  funcional: { label: 'Funcional', color: '#3b82f6' },
};

export const CLASSES = [
  { id: 'c01', type: 'spinning', name: 'Spinning Sunrise', coach: 'Diego Morales', day: 0, time: '06:30', minutes: 45, room: 'Sala Ciclo', capacity: 20, booked: 17 },
  { id: 'c02', type: 'yoga', name: 'Yoga Flow', coach: 'Ana Castillo', day: 0, time: '08:00', minutes: 60, room: 'Sala Zen', capacity: 15, booked: 9 },
  { id: 'c03', type: 'hiit', name: 'HIIT 30', coach: 'Marco Reyes', day: 0, time: '18:00', minutes: 30, room: 'Box', capacity: 12, booked: 12 },
  { id: 'c04', type: 'funcional', name: 'Funcional Total', coach: 'Lucía Herrera', day: 0, time: '19:00', minutes: 50, room: 'Box', capacity: 16, booked: 11 },
  { id: 'c05', type: 'pilates', name: 'Pilates Core', coach: 'Sofía Ramírez', day: 1, time: '07:00', minutes: 50, room: 'Sala Zen', capacity: 12, booked: 6 },
  { id: 'c06', type: 'spinning', name: 'Spinning Power', coach: 'Diego Morales', day: 1, time: '18:30', minutes: 45, room: 'Sala Ciclo', capacity: 20, booked: 20 },
  { id: 'c07', type: 'funcional', name: 'Funcional Express', coach: 'Lucía Herrera', day: 1, time: '19:30', minutes: 30, room: 'Box', capacity: 16, booked: 8 },
  { id: 'c08', type: 'hiit', name: 'HIIT Tabata', coach: 'Marco Reyes', day: 2, time: '06:30', minutes: 30, room: 'Box', capacity: 12, booked: 7 },
  { id: 'c09', type: 'yoga', name: 'Yoga Restaurativo', coach: 'Ana Castillo', day: 2, time: '19:00', minutes: 60, room: 'Sala Zen', capacity: 15, booked: 14 },
  { id: 'c10', type: 'spinning', name: 'Spinning Ritmo', coach: 'Diego Morales', day: 3, time: '07:00', minutes: 45, room: 'Sala Ciclo', capacity: 20, booked: 12 },
  { id: 'c11', type: 'pilates', name: 'Pilates Reformer', coach: 'Sofía Ramírez', day: 3, time: '18:00', minutes: 50, room: 'Sala Zen', capacity: 8, booked: 8 },
  { id: 'c12', type: 'hiit', name: 'HIIT 45', coach: 'Marco Reyes', day: 3, time: '19:00', minutes: 45, room: 'Box', capacity: 12, booked: 5 },
  { id: 'c13', type: 'yoga', name: 'Yoga Vinyasa', coach: 'Ana Castillo', day: 4, time: '07:30', minutes: 60, room: 'Sala Zen', capacity: 15, booked: 10 },
  { id: 'c14', type: 'funcional', name: 'Funcional Total', coach: 'Lucía Herrera', day: 4, time: '18:00', minutes: 50, room: 'Box', capacity: 16, booked: 15 },
  { id: 'c15', type: 'spinning', name: 'Spinning Weekend', coach: 'Diego Morales', day: 5, time: '09:00', minutes: 60, room: 'Sala Ciclo', capacity: 20, booked: 13 },
  { id: 'c16', type: 'yoga', name: 'Yoga en Familia', coach: 'Ana Castillo', day: 5, time: '10:30', minutes: 60, room: 'Sala Zen', capacity: 15, booked: 4 },
];
