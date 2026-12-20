import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const colors = (block) => Object.fromEntries(
  Array.from(block.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi), ([, name, hex]) => [name, hex])
);
const day = colors(css.match(/:root\s*\{([^}]+)\}/)[1]);
const night = { ...day, ...colors(css.match(/:root\[data-theme=['"]night['"]\]\s*\{([^}]+)\}/)[1]) };

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => {
    const component = parseInt(channel, 16) / 255;
    return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function checkContrast(foreground, background, minimum) {
  const a = luminance(foreground);
  const b = luminance(background);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(ratio >= minimum, foreground + ' on ' + background + ' has contrast ' + ratio.toFixed(2));
}

for (const [mode, palette] of Object.entries({ day, night })) {
  test(mode + ' keeps text, priorities and controls legible across the workspace', () => {
    for (const surface of ['canvas', 'panel', 'subtle', 'tint']) {
      for (const color of ['ink', 'copy', 'muted', 'accent', 'warning', 'danger']) {
        checkContrast(palette[color], palette[surface], 4.5);
      }
    }
    for (const color of ['control', 'success', 'waiting']) {
      checkContrast(palette[color], palette.panel, 3);
      checkContrast(palette[color], palette.canvas, 3);
    }
    for (const action of ['action', 'action-hover']) checkContrast('#ffffff', palette[action], 4.5);
  });
}
