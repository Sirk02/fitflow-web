import './style.css';
import { CLASSES, DAYS, TYPES } from './data.js';
import {
  book, cancel, environmentOf, filterClasses, isBooked, isWaitlisted, restoreState, spotsLeft, weekSummary,
} from './booking.js';

const STORAGE_KEY = 'fitflow:bookings';
const todayIndex = Math.min(Math.max(new Date().getDay() - 1, 0), DAYS.length - 1);

let state = restoreState(localStorage.getItem(STORAGE_KEY) || '{}', CLASSES);
let selectedDay = todayIndex;
let selectedType = null;

const $ = (id) => document.getElementById(id);

const el = (tag, props = {}, children = []) => {
  const node = document.createElement(tag);
  Object.assign(node, props);
  for (const child of [].concat(children)) {
    if (child !== null && child !== undefined) node.append(child);
  }
  return node;
};

const endTime = (cls) => {
  const [h, m] = cls.time.split(':').map(Number);
  const total = h * 60 + m + cls.minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

let toastTimer = null;
function toast(message, tone = 'ok') {
  const node = $('toast');
  node.textContent = message;
  node.dataset.tone = tone;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2600);
}

function save(next) {
  state = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
}

function onBook(cls) {
  const result = book(state, cls, CLASSES);
  if (result.status === 'booked') toast(`Reservaste ${cls.name} el ${DAYS[cls.day].toLowerCase()} a las ${cls.time}.`);
  if (result.status === 'waitlisted') toast(`${cls.name} está llena: quedaste en la lista de espera.`, 'warn');
  if (result.status === 'conflict') toast(`Choca con ${result.clash.name} (${result.clash.time}).`, 'error');
  save(result.state);
}

function onCancel(cls) {
  const result = cancel(state, cls);
  if (result.status === 'cancelled') toast(`Cancelaste ${cls.name}. Tu lugar quedó libre.`);
  if (result.status === 'left') toast(`Saliste de la lista de espera de ${cls.name}.`);
  save(result.state);
}

function renderStats() {
  const summary = weekSummary(state, CLASSES);
  const items = [
    ['Clases reservadas', summary.count],
    ['Minutos de entrenamiento', summary.minutes],
    ['En lista de espera', summary.waitlisted],
  ];
  $('stats').replaceChildren(...items.map(([label, value]) => el('div', { className: 'stat' }, [
    el('dt', { textContent: label }),
    el('dd', { textContent: String(value) }),
  ])));
}

function renderFilters() {
  const chip = (label, type) => el('button', {
    type: 'button',
    className: `chip${selectedType === type ? ' active' : ''}`,
    textContent: label,
    onclick: () => { selectedType = selectedType === type ? null : type; render(); },
  });
  $('type-filter').replaceChildren(chip('Todas', null), ...Object.entries(TYPES).map(([type, info]) => chip(info.label, type)));

  $('day-tabs').replaceChildren(...DAYS.map((day, index) => {
    const count = filterClasses(CLASSES, { day: index, type: selectedType }).length;
    return el('button', {
      type: 'button',
      role: 'tab',
      className: `day${selectedDay === index ? ' active' : ''}`,
      ariaSelected: String(selectedDay === index),
      onclick: () => { selectedDay = index; render(); },
    }, [el('span', { textContent: day }), el('small', { textContent: `${count} clase${count === 1 ? '' : 's'}` })]);
  }));
}

function classCard(cls) {
  const info = TYPES[cls.type];
  const left = spotsLeft(state, cls);
  const booked = isBooked(state, cls);
  const waiting = isWaitlisted(state, cls);
  const percent = Math.round(((cls.capacity - left) / cls.capacity) * 100);

  let action;
  if (booked) action = el('button', { type: 'button', className: 'btn ghost', textContent: 'Cancelar', onclick: () => onCancel(cls) });
  else if (waiting) action = el('button', { type: 'button', className: 'btn ghost', textContent: 'Salir de la espera', onclick: () => onCancel(cls) });
  else if (left === 0) action = el('button', { type: 'button', className: 'btn warn', textContent: 'Lista de espera', onclick: () => onBook(cls) });
  else action = el('button', { type: 'button', className: 'btn', textContent: 'Reservar', onclick: () => onBook(cls) });

  const status = booked ? el('span', { className: 'badge ok', textContent: 'Reservada' })
    : waiting ? el('span', { className: 'badge warn', textContent: 'En espera' })
      : left === 0 ? el('span', { className: 'badge full', textContent: 'Llena' }) : null;

  const card = el('li', { className: `class-card${booked ? ' is-booked' : ''}` }, [
    el('div', { className: 'time' }, [el('strong', { textContent: cls.time }), el('span', { textContent: endTime(cls) })]),
    el('div', { className: 'info' }, [
      el('div', { className: 'title-row' }, [
        el('span', { className: 'type-dot', title: info.label }),
        el('h3', { textContent: cls.name }),
        status,
      ]),
      el('p', { className: 'meta', textContent: `${info.label} · ${cls.coach} · ${cls.room} · ${cls.minutes} min` }),
      el('div', { className: 'capacity' }, [
        el('div', { className: 'bar' }, [el('span', { style: `width:${percent}%` })]),
        el('small', { textContent: left === 0 ? 'Sin lugares' : `${left} de ${cls.capacity} lugares libres` }),
      ]),
    ]),
    action,
  ]);
  card.style.setProperty('--type-color', info.color);
  return card;
}

function renderClasses() {
  const list = filterClasses(CLASSES, { day: selectedDay, type: selectedType });
  $('class-list').replaceChildren(...(list.length
    ? list.map(classCard)
    : [el('li', { className: 'empty', textContent: 'No hay clases de este tipo ese día.' })]));
}

function renderWeek() {
  const summary = weekSummary(state, CLASSES);
  const waiting = filterClasses(CLASSES).filter((cls) => isWaitlisted(state, cls));
  if (!summary.count && !waiting.length) {
    $('my-week').replaceChildren(el('p', { className: 'empty', textContent: 'Todavía no reservas ninguna clase esta semana.' }));
    return;
  }
  const row = (cls, label) => el('li', {}, [
    el('div', {}, [el('strong', { textContent: cls.name }), el('span', { textContent: `${DAYS[cls.day]} ${cls.time} · ${cls.room}` })]),
    el('button', { type: 'button', className: 'link', textContent: label, onclick: () => onCancel(cls) }),
  ]);
  $('my-week').replaceChildren(
    el('ul', { className: 'week-list' }, summary.booked.map((cls) => row(cls, 'Cancelar'))),
    waiting.length ? el('h3', { className: 'sub', textContent: 'Lista de espera' }) : null,
    waiting.length ? el('ul', { className: 'week-list waiting' }, waiting.map((cls) => row(cls, 'Salir'))) : null,
  );
}

function render() {
  renderStats();
  renderFilters();
  renderClasses();
  renderWeek();
}

function renderEnvironment() {
  const env = environmentOf(import.meta.env.BASE_URL);
  const labels = { staging: 'Staging · versión de prueba', production: 'Producción', local: 'Local' };
  document.body.dataset.env = env;
  if (env === 'staging') {
    const banner = $('env-banner');
    banner.textContent = 'STAGING · versión de prueba, las reservas no son reales';
    banner.hidden = false;
  }
  $('version').textContent = `${labels[env]} · v${__APP_VERSION__}`;
}

renderEnvironment();
render();
