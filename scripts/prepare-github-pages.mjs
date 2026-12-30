import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const outputDirectory = resolve('dist');
if (!existsSync(outputDirectory)) {
  throw new Error('Expo web export did not create the dist directory.');
}

for (const filename of readdirSync(outputDirectory)) {
  if (!filename.endsWith('.html') || filename === 'index.html') continue;

  if (filename === '+not-found.html') {
    copyFileSync(join(outputDirectory, filename), join(outputDirectory, '404.html'));
    continue;
  }

  const routeName = filename.slice(0, -'.html'.length);
  const routeDirectory = join(outputDirectory, routeName);
  mkdirSync(routeDirectory, { recursive: true });
  copyFileSync(join(outputDirectory, filename), join(routeDirectory, 'index.html'));
}
