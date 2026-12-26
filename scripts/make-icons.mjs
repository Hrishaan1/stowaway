// Generates the Stowaway app icons and favicon from vector art.
// Runs automatically before `npm run dev` and `npm run build`.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = 'public/icons';
await mkdir(OUT, { recursive: true });

const sArt = `
  <g transform="__S_TRANSFORM__" fill="#ff6a1a">
    <rect x="2" y="0" width="8" height="3"/>
    <rect x="0" y="0" width="3" height="7"/>
    <rect x="1" y="5" width="9" height="3"/>
    <rect x="8" y="5" width="3" height="8"/>
    <rect x="1" y="10" width="8" height="3"/>
    <path d="M-0.4 4.5 L4.8 -0.6" stroke="#151613" stroke-width="1.15" fill="none"/>
    <path d="M7.2 8.8 L11.6 4.4" stroke="#151613" stroke-width="1.15" fill="none"/>
  </g>`;

const defs = `
  <defs>
    <pattern id="hazard" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="28" height="28" fill="#f5c518"/>
      <rect width="14" height="28" fill="#0d0d0c"/>
    </pattern>
    <clipPath id="round"><rect width="512" height="512" rx="96"/></clipPath>
  </defs>`;

const background = `
  <rect width="512" height="512" fill="#151613"/>
  <g fill="#ffffff" opacity="0.035">
    <rect x="64" y="62" width="8" height="388"/><rect x="150" y="62" width="8" height="388"/>
    <rect x="236" y="62" width="8" height="388"/><rect x="322" y="62" width="8" height="388"/>
    <rect x="408" y="62" width="8" height="388"/><rect x="494" y="62" width="8" height="388"/>
  </g>
  <rect x="0" y="0" width="512" height="54" fill="url(#hazard)"/>
  <rect x="0" y="458" width="512" height="54" fill="url(#hazard)"/>
  <rect x="0" y="54" width="512" height="5" fill="#000"/>
  <rect x="0" y="453" width="512" height="5" fill="#000"/>
  <g fill="#3a3c34">
    <circle cx="48" cy="98" r="9"/><circle cx="464" cy="98" r="9"/>
    <circle cx="48" cy="416" r="9"/><circle cx="464" cy="416" r="9"/>
  </g>
  <g fill="#0e0f0d">
    <circle cx="48" cy="98" r="3.5"/><circle cx="464" cy="98" r="3.5"/>
    <circle cx="48" cy="416" r="3.5"/><circle cx="464" cy="416" r="3.5"/>
  </g>`;

function svg({ rounded, maskable }) {
  const sTransform = maskable
    ? 'translate(256 256) scale(0.82) translate(-256 -256) translate(146 126) scale(20)'
    : 'translate(146 126) scale(20)';
  const body = `${background}${sArt.replace('__S_TRANSFORM__', sTransform)}`;
  const inner = rounded ? `<g clip-path="url(#round)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${defs}${inner}</svg>`;
}

const roundedSvg = svg({ rounded: true, maskable: false });
const squareSvg = svg({ rounded: false, maskable: true });

await writeFile('public/favicon.svg', roundedSvg);

const png = (source, size, file) => sharp(Buffer.from(source)).resize(size, size).png().toFile(file);

await png(roundedSvg, 512, `${OUT}/icon-512.png`);
await png(roundedSvg, 192, `${OUT}/icon-192.png`);
await png(squareSvg, 512, `${OUT}/icon-maskable-512.png`);
await png(squareSvg, 180, `${OUT}/apple-touch-icon.png`);

console.log('Stowaway icons generated in public/icons');
