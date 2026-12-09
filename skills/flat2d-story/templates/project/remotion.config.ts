import {Config} from '@remotion/cli/config';
import * as fs from 'fs';
import * as path from 'path';

// Browser untuk render. Urutan pencarian:
// 1. Env var REMOTION_BROWSER (isi dengan path chrome-headless-shell
//    yang sudah terbukti di mesinmu)
// 2. Folder chrome-headless-shell/ di sebelah file ini (kalau kamu
//    mendownloadnya ke project ini — lihat README.md di root skill).
// 3. Kalau tidak ada yang ketemu, biarkan default Remotion:
//    di Windows jalankan sekali `npx remotion browser ensure`,
//    di VM Muse JANGAN pakai system Chrome — itu ke-lock policy dan
//    tidak bisa render.
const base = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
const candidates = [
  process.env.REMOTION_BROWSER,
  path.resolve(base, 'chrome-headless-shell/chrome-headless-shell-linux64/chrome-headless-shell'),
  path.resolve(base, 'chrome-headless-shell/chrome-headless-shell'),
];
const found = candidates.find((p) => p && fs.existsSync(p));
if (found) {
  Config.setBrowserExecutable(found);
}

Config.setOverwriteOutput(true);
// RAM VM tipis (~800 MB): jangan naikkan concurrency.
Config.setConcurrency(1);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(85);
