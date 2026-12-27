// Expand the numbered source folders only in the published site. Each room
// contributes one word to the path. Source links use stable short addresses.
import {copyFile, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const SRC = 'content/rewind';
const PREFIX = '/skeletons/rewind/';

export async function printRewind(out) {
  const folders = (await readdir(SRC, {withFileTypes: true}))
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  if (folders.length !== 600) throw Error('Missing archive folders');
  const locations = new Map([['', PREFIX]]);
  let path = PREFIX;
  for (const [i, folder] of folders.entries()) {
    if (!/^\d{3}-[a-z0-9]+$/.test(folder) || Number(folder.slice(0, 3)) !== i + 1) {
      throw Error(`Unexpected folder ${folder}`);
    }
    path += folder.slice(4) + '/';
    locations.set(folder, path);
  }

  for (const [folder, url] of locations) {
    const target = join(out, url);
    await mkdir(target);
    const dir = join(SRC, folder);
    for (const entry of await readdir(dir, {withFileTypes: true})) {
      if (entry.isDirectory()) continue;
      const src = join(dir, entry.name);
      const dest = join(target, entry.name);
      if (entry.name === 'skeletons.html') {
        // This downloadable page and its sibling print must work together offline.
        const plate = '003_waiting_skeleton_on_park_bench.jpg';
        await copyFile(join(out, 'skeletons/top_200', plate), join(target, plate));
        await copyFile(src, dest);
      } else if (entry.name.endsWith('.html')) {
        const html = await readFile(src, 'utf8');
        await writeFile(dest, html.replace(/\/skeletons\/rewind\/(\d{3}-[a-z0-9]+)\//g, (_, key) => {
          if (!locations.has(key)) throw Error(`Missing destination ${key} in ${src}`);
          return locations.get(key);
        }));
      } else {
        await copyFile(src, dest);
      }
    }
  }
  console.log(`rewind: printed ${folders.length} rooms`);
}
