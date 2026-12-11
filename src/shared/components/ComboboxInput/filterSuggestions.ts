const MAX_ITEMS = 8;

export function filterSuggestions(suggestions: string[], value: string): string[] {
  const term = value.trim().toLowerCase();
  const seen = new Set<string>();
  const starts: string[] = [];
  const contains: string[] = [];
  for (const item of suggestions) {
    const key = item.toLowerCase();
    if (seen.has(key) || key === term) continue;
    seen.add(key);
    if (!term || key.startsWith(term)) starts.push(item);
    else if (key.includes(term)) contains.push(item);
  }
  return [...starts, ...contains].slice(0, MAX_ITEMS);
}
