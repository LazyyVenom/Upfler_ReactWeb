import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { searchCities, type City } from "../services/nearApi";
import { cityLabel } from "../utils/labels";

const SEARCH_DEBOUNCE_MS = 250;

interface CityPickerProps {
  id: string;
  value: City | null;
  onChange: (city: City | null) => void;
}

function CityPicker({ id, value, onChange }: CityPickerProps) {
  const listId = useId();
  const [text, setText] = useState(value ? cityLabel(value) : "");
  const [found, setFound] = useState<{ query: string; cities: City[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const query = value ? "" : text.trim();
  const cities = query && found?.query === query ? found.cities : [];
  const nothing = Boolean(query) && found?.query === query && cities.length === 0;

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      searchCities(query)
        .then((items) => {
          if (cancelled) return;
          setFound({ query, cities: items });
          setFailed(false);
          setActive(0);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const choose = (city: City) => {
    onChange(city);
    setText(cityLabel(city));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (cities.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + step + cities.length) % cities.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(cities[active]);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <input
        id={id}
        role="combobox"
        aria-expanded={cities.length > 0}
        aria-controls={listId}
        aria-activedescendant={cities.length > 0 ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Search your city"
        className="w-full border border-ui-border rounded-xl px-3.5 py-2.5 bg-ui-surface text-ui-text"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (value) onChange(null);
        }}
        onKeyDown={handleKeyDown}
      />
      {cities.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Cities"
          className="max-h-52 overflow-y-auto rounded-xl border border-ui-border bg-ui-surface-raised p-1"
        >
          {cities.map((city, index) => (
            <li
              key={city.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(city)}
              className={`px-3 py-2.5 rounded-lg text-sm cursor-pointer text-ui-text hover:bg-ui-hover ${index === active ? "bg-ui-hover" : ""}`}
            >
              {cityLabel(city)}
            </li>
          ))}
        </ul>
      )}
      {nothing && (
        <p className="text-xs text-ui-text-muted">Not found. Try the nearest bigger city.</p>
      )}
      {failed && !nothing && cities.length === 0 && query && (
        <p className="text-xs text-ui-danger">Could not search cities. Try again.</p>
      )}
    </div>
  );
}

export default CityPicker;
