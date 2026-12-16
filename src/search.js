// Class search: filters the schedule by name, ignoring case.

export function searchClasses(classes, query) {
  const text = query.trim().toLowerCase();
  return classes.filter((cls) => cls.name.toLowerCase().includes(text));
}

export function showResults(container, classes, query) {
  const title = document.createElement('p');
  title.textContent = `Resultados para ${query}`;
  const items = searchClasses(classes, query).map((cls) => {
    const item = document.createElement('li');
    item.textContent = cls.name;
    return item;
  });
  container.replaceChildren(title, ...items);
}
