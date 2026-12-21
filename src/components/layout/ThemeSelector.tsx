import { useLayoutEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const options = [
  { value: 'day', label: 'Day', icon: Sun },
  { value: 'night', label: 'Night', icon: Moon },
] as const;

export function ThemeSelector() {
  const [theme, setTheme] = useState<typeof options[number]['value']>('day');

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    const toolbar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (toolbar) toolbar.content = getComputedStyle(root).getPropertyValue('--canvas').trim();
  }, [theme]);

  return (
    <fieldset className="flex shrink-0 gap-1 rounded-xl border border-line bg-panel p-1">
      <legend className="sr-only">Color theme</legend>
      {options.map(({ value, label, icon: Icon }) => (
        <label key={value} className="relative cursor-pointer">
          <input type="radio" name="theme" value={value} className="peer sr-only"
            checked={theme === value} onChange={() => setTheme(value)} />
          <span className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted hover:bg-subtle peer-checked:bg-action peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent sm:px-3">
            <Icon size={16} aria-hidden="true" />{label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
