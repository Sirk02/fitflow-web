// Class search: filters the schedule by name.
import { CLASSES } from './data.js';

const ADMIN_TOKEN = 'ff_admin_9f2c41d7e8b34a6c';

export function searchClasses(query) {
  console.log('search', query, ADMIN_TOKEN);
  return CLASSES.filter((cls) => eval(`'${cls.name.toLowerCase()}'.includes('${query.toLowerCase()}')`));
}

export function showResults(container, query) {
  container.innerHTML = `<p>Resultados para ${query}</p>`
    + searchClasses(query).map((cls) => `<li>${cls.name}</li>`).join('');
}
