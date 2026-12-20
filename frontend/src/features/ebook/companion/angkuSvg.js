/**
 * Parameterized, multi-layered Minangkabau storybook SVG rig for Angku Pareso.
 * Preserves all manual visual geometry (thumb offset translate(-5 8), side hair roots,
 * velvet peci songket embroidery, Teluk Belanga maroon tunic, brass palito, 6 hands)
 * while scoping every <defs> ID with `uid` to prevent collisions across mounts.
 */

function buildSongketPattern() {
  let items = "";
  const rows = [
    { y: 353, xs: [158, 192, 226, 260] },
    { y: 376, xs: [147, 178, 211, 242, 272] },
    { y: 397, xs: [159, 193, 225, 259] },
  ];
  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    for (let c = 0; c < row.xs.length; c += 1) {
      const x = row.xs[c];
      const y = row.y + (c % 2 === 0 ? -0.4 : 0.4);
      items += `
        <g transform="translate(${x} ${y})" opacity="0.88">
          <path d="M0 -6.4L5.2 0L0 6.3L-5.3 0Z" fill="none" stroke="#D5AE48" stroke-width="1.15" stroke-linejoin="round"/>
          <path d="M0 -2.9L2.5 0L0 2.9L-2.5 0Z" fill="#E1BF5E"/>
          <circle cx="0" cy="-8.2" r="0.8" fill="#D5AE48"/>
          <circle cx="0" cy="8.2" r="0.8" fill="#D5AE48"/>
          <circle cx="-7.4" cy="0" r="0.8" fill="#D5AE48"/>
          <circle cx="7.4" cy="0" r="0.8" fill="#D5AE48"/>
        </g>`;
    }
  }

  let weft = "";
  for (let y = 338; y <= 416; y += 9) {
    weft += `<line x1="138" y1="${y}" x2="282" y2="${y + 1.2}" stroke="#C9A243" stroke-width="0.45" opacity="0.16"/>`;
  }

  let spires = "";
  let borderDiamonds = "";
  for (let x = 136; x <= 284; x += 14) {
    const arc = Math.sin(((x - 136) / 148) * Math.PI) * 2.2;
    const base = 418 + arc;
    spires += `<path d="M${x} ${base.toFixed(1)}L${x + 7} ${(base - 13.5).toFixed(1)}L${x + 14} ${base.toFixed(1)}" fill="none" stroke="#DDB856" stroke-width="1.15" stroke-linejoin="round"/>
               <path d="M${x + 3.4} ${base.toFixed(1)}L${x + 7} ${(base - 7.8).toFixed(1)}L${x + 10.6} ${base.toFixed(1)}Z" fill="#C49932" opacity="0.92"/>`;
  }
  for (let x = 136; x <= 286; x += 10) {
    const arc = Math.sin(((x - 136) / 150) * Math.PI) * 2.2;
    const cy = 425.2 + arc;
    borderDiamonds += `<path d="M${x} ${cy.toFixed(1)}L${x + 5} ${(cy - 4.3).toFixed(1)}L${x + 10} ${cy.toFixed(1)}L${x + 5} ${(cy + 4.3).toFixed(1)}Z" fill="none" stroke="#DDB856" stroke-width="1.05"/>
                       <circle cx="${x + 5}" cy="${cy.toFixed(1)}" r="0.85" fill="#E9CA6C"/>`;
  }

  return `${weft}${items}${spires}
    <path d="M134 418.2Q210 422.5 286 418.2" fill="none" stroke="#DDB856" stroke-width="1.15"/>
    ${borderDiamonds}
    <path d="M134 430.8Q210 435 286 430.8" fill="none" stroke="#A97F22" stroke-width="1.15"/>`;
}

function buildPeciBand() {
  let segs = "";
  for (let x = -49; x <= 44; x += 9) {
    const curveY = Math.pow(x / 52, 2) * 3.8;
    const y = -106.5 + curveY;
    segs += `<path d="M${x} ${y.toFixed(2)}L${x + 4.5} ${(y - 3.6).toFixed(2)}L${x + 9} ${y.toFixed(2)}L${x + 4.5} ${(y + 3.6).toFixed(2)}Z" fill="none" stroke="#DDB64B" stroke-width="1" stroke-linejoin="round"/>
             <circle cx="${x + 4.5}" cy="${y.toFixed(2)}" r="0.85" fill="#F0D47E"/>`;
  }
  return segs;
}

function buildLanternShape(p) {
  return `
    <g class="lantern-body">
      <circle class="lantern-halo" cx="0" cy="40" r="39" fill="url(#${p}LampHalo)" opacity="0.85"/>
      <path d="M-12 22C-16 6 -8 -1 0 -1C8 -1 16 6 12 22" fill="none" stroke="#8E661A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M-11.5 21.5C-14.5 7.5 -7.5 0.5 0 0.5C7.5 0.5 14.5 7.5 11.5 21.5" fill="none" stroke="#EBC96A" stroke-width="1.05" stroke-linecap="round"/>

      <path d="M-14.5 55.2Q0 56.8 14.5 55.2L15 62.6Q0 64.2 -15 62.6Z"
            fill="url(#${p}BrassGrad)" stroke="#3A2018" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M-17 62.2H17C19.2 62.5 20.1 65.2 18.4 67.6C16.8 70.1 11.5 71.6 0 71.6C-11.5 71.6 -16.8 70.1 -18.4 67.6C-20.1 65.2 -19.2 62.5 -17 62.2Z"
            fill="url(#${p}BrassGrad)" stroke="#3A2018" stroke-width="1.95" stroke-linejoin="round"/>
      <path d="M-11 66.2Q0 67.4 11 66.2" fill="none" stroke="#FCE292" stroke-width="1.15" opacity="0.68" stroke-linecap="round"/>

      <path d="M-12.2 27.2C-17.2 34.4 -16.2 49.2 -11 55.8Q0 57.6 11 55.8C16.2 49.2 17.2 34.4 12.2 27.2Z"
            fill="url(#${p}GlassGrad)" stroke="#3A2018" stroke-width="1.85" stroke-linejoin="round"/>
      <path d="M-8.5 31C-11.5 37.5 -11.2 46.2 -7.8 51.5" fill="none" stroke="#FFFDF5" stroke-width="2" opacity="0.52" stroke-linecap="round"/>

      <g class="lantern-flame" data-flame>
        <path d="M0 32C4.6 39.2 6.1 44.2 4.8 49.1C3.5 52.8 1.8 54 0 54C-1.8 54 -3.5 52.8 -4.8 49.1C-6.1 44.2 -4.6 39.2 0 32Z"
              fill="#E88B24"/>
        <path d="M0 36C3.1 41.2 3.8 45.2 2.9 48.6C2.1 51 1.1 52 0 52C-1.1 52 -2.1 51 -2.9 48.6C-3.8 45.2 -3.1 41.2 0 36Z"
              fill="#FFE375"/>
        <ellipse cx="0" cy="47.4" rx="1.45" ry="3.1" fill="#FFFDF4"/>
      </g>

      <path d="M-13.4 33.2L13.4 51.2M13.4 33.2L-13.4 51.2" stroke="#855E14" stroke-width="1.3" opacity="0.78"/>
      <path d="M-13.4 33.2L13.4 51.2M13.4 33.2L-13.4 51.2" stroke="#EBC96A" stroke-width="0.55" opacity="0.68"/>
      <path d="M-12.2 27C-17.8 32 -17.8 50.8 -11 55.8M12.2 27C17.8 32 17.8 50.8 11 55.8" fill="none" stroke="#855E14" stroke-width="1.9" stroke-linecap="round"/>

      <path d="M-15.2 27.2Q0 28.6 15.2 27.2L12.1 21Q0 20 -12.1 21Z" fill="url(#${p}BrassGrad)" stroke="#3A2018" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M-9.2 21C-8 14.2 -5 11.4 0 11.4C5 11.4 8 14.2 9.2 21Z" fill="url(#${p}BrassGrad)" stroke="#3A2018" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="0" cy="9.4" r="2.7" fill="#E8C25B" stroke="#3A2018" stroke-width="1.75"/>
      <path d="M-7.8 24Q0 24.9 7.5 24" fill="none" stroke="#FCE292" stroke-width="1.05" opacity="0.68" stroke-linecap="round"/>
    </g>`;
}

const HAND_MAIN_RIGHT_D =
  "M-8 0 Q-9.04 -4.74 -9.71 -6.66 Q-10.38 -8.58 -10.78 -10.43 Q-11.18 -12.29 -11.31 -14.14 Q-11.45 -16 -11.32 -18.2 Q-11.2 -20.41 -11.07 -22.62 Q-10.95 -24.83 -11.39 -26.6 Q-11.84 -28.37 -12.28 -30.15 Q-12.72 -31.92 -13.16 -33.69 Q-13.61 -35.46 -13.75 -36.48 Q-13.89 -37.5 -13.87 -38.72 Q-13.84 -39.94 -13.59 -40.38 Q-13.35 -40.83 -13.04 -41.05 Q-12.74 -41.28 -12.29 -41.28 Q-11.84 -41.28 -11.42 -40.99 Q-11 -40.7 -10.55 -39.68 Q-10.1 -38.66 -9.53 -36.84 Q-8.96 -35.03 -8.38 -33.22 Q-7.81 -31.41 -7.24 -29.59 Q-6.67 -27.78 -6.44 -27.61 Q-6.21 -27.43 -5.83 -27.64 Q-5.44 -27.86 -5.12 -28.46 Q-4.8 -29.06 -4.96 -30.79 Q-5.12 -32.52 -5.28 -34.25 Q-5.44 -35.97 -5.42 -37.89 Q-5.39 -39.81 -5.37 -41.73 Q-5.34 -43.65 -5.31 -45.57 Q-5.29 -47.49 -5.14 -48.06 Q-4.99 -48.64 -4.58 -48.97 Q-4.16 -49.3 -3.71 -49.39 Q-3.26 -49.48 -2.68 -49.28 Q-2.11 -49.09 -1.79 -48.73 Q-1.48 -48.38 -1.35 -47.74 Q-1.23 -47.1 -1.06 -45.09 Q-0.89 -43.09 -0.72 -41.09 Q-0.54 -39.08 -0.37 -37.08 Q-0.2 -35.07 -0.16 -33.79 Q-0.12 -32.51 -0.08 -31.23 Q-0.04 -29.95 0.15 -29.69 Q0.33 -29.42 0.63 -29.39 Q0.92 -29.36 0.98 -31.35 Q1.03 -33.34 1.08 -35.34 Q1.14 -37.33 1.2 -39.32 Q1.26 -41.31 1.31 -43.3 Q1.37 -45.3 1.43 -47.29 Q1.48 -49.28 1.75 -50.43 Q2.02 -51.58 2.38 -51.88 Q2.75 -52.19 3.2 -52.27 Q3.65 -52.35 4.41 -52.08 Q5.17 -51.81 5.48 -51.05 Q5.8 -50.3 5.93 -48.16 Q6.06 -46.02 6.2 -43.88 Q6.33 -41.73 6.31 -39.72 Q6.29 -37.72 6.27 -35.72 Q6.25 -33.71 6.23 -31.7 Q6.21 -29.7 6.4 -29.41 Q6.59 -29.13 7.07 -29.24 Q7.55 -29.35 7.7 -29.78 Q7.85 -30.21 8.06 -32.14 Q8.28 -34.08 8.5 -36.02 Q8.71 -37.95 8.92 -39.89 Q9.13 -41.83 9.35 -43.77 Q9.56 -45.7 9.87 -47.3 Q10.18 -48.9 10.44 -49.33 Q10.7 -49.76 11.21 -49.97 Q11.71 -50.17 12.29 -50.05 Q12.86 -49.93 13.27 -49.48 Q13.67 -49.02 13.78 -48.32 Q13.89 -47.62 13.89 -45.54 Q13.89 -43.46 13.89 -41.38 Q13.89 -39.3 13.74 -37.08 Q13.59 -34.86 13.44 -32.64 Q13.29 -30.42 13.14 -28.2 Q12.99 -25.98 13.09 -24.54 Q13.2 -23.1 13.3 -21.66 Q13.4 -20.22 14.06 -18.7 Q14.72 -17.19 15.01 -17.16 Q15.3 -17.14 15.75 -17.46 Q16.19 -17.79 17.02 -18.88 Q17.86 -19.96 18.7 -21.05 Q19.53 -22.14 20.3 -22.9 Q21.06 -23.66 22.02 -24.34 Q22.98 -25.02 24 -25.41 Q25.02 -25.8 25.92 -25.88 Q26.82 -25.97 27.52 -25.7 Q28.22 -25.42 28.5 -24.94 Q28.79 -24.45 28.29 -23.49 Q27.79 -22.53 26.73 -21.29 Q25.66 -20.05 24.59 -18.81 Q23.53 -17.58 22.46 -16.34 Q21.4 -15.1 20.66 -13.7 Q19.93 -12.29 19.2 -10.88 Q18.47 -9.47 17.18 -8.21 Q15.88 -6.96 14.58 -5.7 Q13.28 -4.44 11.98 -3.19 Q10.69 -1.93 9.34 -0.96 L8 0 C8.16 1.8 7.68 3.4 0 3.4 C-7.68 3.4 -8.16 1.8 -8 0 Z";

function buildMainOpenHandMarkup(p) {
  return `
      <path d="${HAND_MAIN_RIGHT_D}"
            fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="2.05" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M13.2 -15.2C9.4 -11.2 6.2 -6.8 5.2 -1.6" fill="none" stroke="#9F6445" stroke-width="1.15" stroke-linecap="round" opacity="0.5"/>
      <path d="M-8.4 -16.4C-2.8 -13.8 3.6 -13.6 9.4 -15.6" fill="none" stroke="#9F6445" stroke-width="1.05" stroke-linecap="round" opacity="0.44"/>
      <path d="M-4.6 -22.2C0.4 -23 5.4 -22.8 9.2 -21.8" fill="none" stroke="#9F6445" stroke-width="1" stroke-linecap="round" opacity="0.32"/>`;
}

function buildRightHands(p) {
  return `
    <g data-hand-r="wave" opacity="1">${buildMainOpenHandMarkup(p)}
    </g>

    <g data-hand-r="cup" opacity="0">
      <path d="M8.25 -2.71 C10.12 -4.95 10.93 -7.8 11.89 -10.5 C12.93 -13.95 12.2 -17.71 13.17 -21.13 C13.08 -23.74 14.93 -25.64 15.82 -27.75 C14.44 -31.53 10.36 -27.58 9.35 -25.44 C8.25 -23.95 7.37 -19.98 7.06 -19.33 C5.7 -22.14 5.4 -25.31 5.07 -28.35 C5.02 -32.09 3.51 -35.6 3.06 -39.28 C2.88 -42.44 -2.8 -43.75 -1.58 -39.59 C-0.86 -35.01 -0.51 -30.34 -1.07 -25.72 C-2.15 -26.91 -2.3 -31.16 -2.96 -33.5 C-3.6 -36.22 -3.58 -39.37 -5.41 -41.62 C-8.45 -44.51 -9.91 -39.12 -8.72 -36.85 C-8.43 -32.97 -7.82 -29.09 -7.8 -25.2 C-9.44 -26.39 -9.58 -29.99 -10.39 -32.17 C-11.39 -34.57 -11.13 -39.3 -14.59 -39.41 C-17.59 -38.01 -15.12 -34.14 -14.95 -31.72 C-14.25 -28.41 -13.32 -25.13 -12.78 -21.81 C-14.47 -23.15 -15.02 -26.99 -15.94 -29.36 C-16.18 -32.57 -21.81 -33.62 -20.22 -29.36 C-19.7 -25.74 -18.28 -22.31 -17.16 -18.85 C-15.79 -14.46 -14.36 -10.07 -12.53 -5.84 C-11.35 -2.92 -8.88 -0.6 -8.26 2.6 C-7.85 3.4 7.84 3.4 8.25 -2.71 Z"
            fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="2.05" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M7.6 -17.2C5.2 -12.4 2.8 -6.6 1.6 -1" fill="none" stroke="#9F6445" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>
      <path d="M-8.8 -12.6C-5.2 -10.4 -1.4 -10 2.6 -11.6" fill="none" stroke="#9F6445" stroke-width="1.05" stroke-linecap="round" opacity="0.44"/>
    </g>

    <g data-hand-r="chin" opacity="0">
      <path d="M-6.56 0 Q-6.96 -1.72 -7.41 -2.36 Q-7.86 -3.01 -8.82 -3.86 Q-9.79 -4.71 -10.75 -5.56 Q-11.72 -6.41 -12.79 -7.19 Q-13.87 -7.96 -14.95 -8.73 Q-16.02 -9.5 -16.77 -10.32 Q-17.52 -11.14 -19.08 -12.14 Q-20.64 -13.14 -22.2 -14.14 Q-23.76 -15.14 -25.35 -15.48 Q-26.94 -15.82 -27.25 -16.4 Q-27.55 -16.98 -27.42 -17.39 Q-27.29 -17.81 -26.92 -18.09 Q-26.55 -18.37 -25.37 -18.53 Q-24.19 -18.69 -22.58 -18.33 Q-20.96 -17.97 -19.62 -17.37 Q-18.27 -16.77 -16.93 -16.16 Q-15.59 -15.56 -14.3 -15.32 Q-13.01 -15.07 -12.52 -15.38 Q-12.03 -15.7 -11.79 -16.45 Q-11.54 -17.2 -11.37 -18.54 Q-11.2 -19.88 -11.04 -21.23 Q-10.87 -22.57 -10.9 -24.19 Q-10.94 -25.8 -10.97 -27.41 Q-11 -29.02 -11.04 -30.63 Q-11.07 -32.25 -10.77 -33.86 Q-10.46 -35.48 -10.32 -37.63 Q-10.18 -39.77 -9.8 -40.84 Q-9.42 -41.91 -8.74 -42.31 Q-8.06 -42.71 -7.46 -42.31 Q-6.87 -41.92 -6.63 -41.17 Q-6.38 -40.42 -6.4 -38.89 Q-6.42 -37.36 -6.45 -35.83 Q-6.47 -34.29 -6.49 -32.76 Q-6.51 -31.23 -6.54 -29.7 Q-6.56 -28.16 -6.19 -26.47 Q-5.82 -24.78 -5.35 -24.8 Q-4.87 -24.82 -3.78 -26.11 Q-2.69 -27.39 -1.94 -27.43 Q-1.18 -27.47 -0.63 -26.96 Q-0.08 -26.45 0.3 -25.21 Q0.67 -23.97 1.35 -24.13 Q2.04 -24.28 2.79 -24.13 Q3.55 -23.99 4.22 -23.3 Q4.89 -22.62 5.4 -22.9 Q5.91 -23.17 6.45 -23.15 Q6.99 -23.12 7.4 -22.84 Q7.81 -22.56 8.11 -22.03 Q8.4 -21.5 8.52 -20.21 Q8.64 -18.92 8.77 -17.63 Q8.89 -16.34 9.01 -15.05 Q9.13 -13.76 9.13 -11.93 Q9.13 -10.11 8.69 -7.96 Q8.25 -5.8 7.55 -4.08 Q6.86 -2.36 6.71 -1.18 L6.56 0 C6.82 1.8 6.43 3.4 0 3.4 C-6.43 3.4 -6.82 1.8 -6.56 0 Z"
            fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="2.05" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-8.8 -12.6C-5.8 -14.2 -2.6 -14.4 0.4 -13.4" fill="none" stroke="#9F6445" stroke-width="1.05" stroke-linecap="round" opacity="0.4"/>
    </g>

    <g data-hand-r="open" opacity="0">${buildMainOpenHandMarkup(p)}
    </g>

    <!-- Preserved manual heel-alignment offset translate(-5 8) -->
    <g data-hand-r="thumb" opacity="0">
      <g transform="translate(-5 8)">
        <path d="M-5.65 -39.02 Q-4.62 -39.82 -3.26 -39.85 Q-1.9 -39.89 -1.62 -39.68 Q-1.35 -39.47 -2.02 -37.17 Q-2.7 -34.86 -2.71 -33.7 Q-2.73 -32.55 -1.91 -30.13 Q-1.1 -27.72 1.76 -23.94 Q4.62 -20.16 5.48 -18.17 Q6.34 -16.17 7.77 -15.47 Q9.21 -14.77 9.92 -13.58 Q10.63 -12.39 10.87 -9.97 Q11.12 -7.56 10.71 -5.56 Q10.29 -3.57 9.45 -2.1 Q8.6 -0.63 7.24 0.17 Q5.88 0.97 4.51 1.1 Q3.15 1.23 2.1 0.75 Q1.05 0.27 -1.15 0.86 Q-3.36 1.44 -5.04 1.45 Q-6.72 1.47 -8.29 0.96 Q-9.87 0.46 -11.65 0.68 Q-13.44 0.9 -15.12 0.69 Q-16.8 0.49 -17.99 -0.18 Q-19.18 -0.85 -19.55 -1.89 Q-19.92 -2.94 -19.99 -3.99 Q-20.06 -5.04 -21.25 -6.09 Q-22.44 -7.14 -22.73 -7.77 Q-23.02 -8.4 -23.04 -9.34 Q-23.06 -10.29 -22.71 -11.13 Q-22.37 -11.97 -22.9 -13.02 Q-23.44 -14.07 -23.47 -14.8 Q-23.51 -15.54 -22.75 -16.91 Q-21.99 -18.27 -22.11 -19.63 Q-22.23 -21 -21.82 -22.26 Q-21.41 -23.52 -20.47 -24.38 Q-19.53 -25.25 -18.06 -25.73 Q-16.59 -26.22 -14.91 -26.22 Q-13.23 -26.22 -10.5 -25.45 Q-7.77 -24.68 -7.14 -24.94 Q-6.52 -25.21 -6.25 -25.83 Q-5.99 -26.46 -7.05 -29.19 Q-8.11 -31.92 -8.24 -33.49 Q-8.37 -35.07 -7.53 -36.64 Q-6.69 -38.22 -5.65 -39.02 Z"
              fill="#3A2018" stroke="#3A2018" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M-5.23 -39.25 Q-3.78 -40.29 -2.84 -40.2 Q-1.9 -40.1 -1.6 -39.69 Q-1.3 -39.27 -2.01 -36.96 Q-2.72 -34.65 -2.71 -33.39 Q-2.7 -32.13 -2.46 -31.18 Q-2.23 -30.24 -1.28 -28.35 Q-0.34 -26.46 2.32 -22.99 Q4.99 -19.53 5.52 -17.95 Q6.06 -16.38 6.24 -14.6 Q6.41 -12.82 6.78 -12.61 Q7.14 -12.4 7.5 -12.52 Q7.87 -12.64 8.05 -13.99 Q8.23 -15.34 8.87 -14.9 Q9.52 -14.46 10.1 -13.32 Q10.68 -12.18 10.9 -9.87 Q11.12 -7.56 10.67 -5.46 Q10.21 -3.36 9.31 -1.89 Q8.4 -0.43 7.14 0.27 Q5.88 0.97 5.04 1.12 Q4.2 1.26 3.47 1.15 Q2.75 1.04 4.25 -0.53 Q5.76 -2.1 5.69 -2.38 Q5.63 -2.65 5.13 -2.88 Q4.63 -3.1 3.36 -1.9 Q2.1 -0.71 0.63 0.07 Q-0.84 0.84 -2.21 1.15 Q-3.57 1.46 -5.25 1.46 Q-6.93 1.46 -7.55 1.3 Q-8.17 1.15 -7.43 0.15 Q-6.68 -0.84 -6.49 -1.78 Q-6.3 -2.73 -6.49 -3.46 Q-6.67 -4.2 -7.2 -5.04 Q-7.73 -5.88 -7.66 -7.24 Q-7.59 -8.61 -7.97 -9.76 Q-8.35 -10.9 -8.17 -10.98 Q-7.98 -11.05 -6.82 -9.91 Q-5.67 -8.76 -5.18 -9.21 Q-4.7 -9.66 -5.94 -11.34 Q-7.19 -13.02 -7.67 -14.38 Q-8.16 -15.75 -8.14 -17.12 Q-8.11 -18.48 -7.04 -20.89 Q-5.96 -23.31 -5.82 -24.15 Q-5.67 -24.99 -5.88 -25.93 Q-6.09 -26.88 -7.1 -29.4 Q-8.11 -31.92 -8.25 -33.39 Q-8.39 -34.86 -8.14 -35.7 Q-7.88 -36.54 -7.28 -37.38 Q-6.69 -38.22 -5.23 -39.25 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M-10.75 -17.2 Q-11.34 -16.54 -12.39 -16.27 Q-13.44 -15.99 -14.59 -15.99 Q-15.75 -15.99 -17.12 -16.29 Q-18.48 -16.59 -19.63 -17.13 Q-20.79 -17.67 -21.27 -18.18 Q-21.76 -18.69 -22 -19.32 Q-22.25 -19.95 -22.11 -21.1 Q-21.97 -22.26 -21.55 -23.1 Q-21.13 -23.94 -20.02 -24.75 Q-18.9 -25.57 -17.64 -25.9 Q-16.38 -26.24 -14.8 -26.23 Q-13.23 -26.22 -10.52 -25.41 Q-7.81 -24.61 -7.83 -23.96 Q-7.85 -23.31 -8.56 -22.16 Q-9.27 -21.02 -11.04 -22.02 Q-12.81 -23.02 -13.44 -23.21 Q-14.07 -23.4 -14.33 -23.25 Q-14.59 -23.09 -14.62 -22.48 Q-14.65 -21.88 -13.21 -21.25 Q-11.76 -20.63 -11.01 -19.97 Q-10.25 -19.32 -10.21 -18.58 Q-10.16 -17.85 -10.75 -17.2 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M-9.53 -13.23 Q-9.53 -12.6 -10.03 -11.8 Q-10.53 -11 -11.46 -10.58 Q-12.39 -10.16 -13.65 -10.12 Q-14.91 -10.09 -16.48 -10.33 Q-18.06 -10.58 -19.21 -10.94 Q-20.37 -11.29 -21.42 -11.95 Q-22.47 -12.61 -22.95 -13.34 Q-23.44 -14.07 -23.46 -14.91 Q-23.49 -15.75 -23.08 -16.31 Q-22.67 -16.86 -21.21 -16.03 Q-19.74 -15.2 -18.06 -14.75 Q-16.38 -14.31 -14.59 -14.3 Q-12.81 -14.29 -11.55 -14.63 Q-10.3 -14.97 -9.92 -14.42 Q-9.53 -13.86 -9.53 -13.23 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M-9.35 -7.88 Q-9.32 -7.35 -9.7 -6.62 Q-10.09 -5.88 -11.03 -5.23 Q-11.97 -4.57 -13.13 -4.29 Q-14.28 -4 -15.33 -4.11 Q-16.38 -4.23 -17.95 -4.72 Q-19.53 -5.2 -20.79 -5.97 Q-22.05 -6.73 -22.54 -7.56 Q-23.02 -8.4 -23.04 -9.34 Q-23.06 -10.27 -22.87 -10.39 Q-22.67 -10.51 -20.79 -9.73 Q-18.9 -8.96 -17.43 -8.68 Q-15.96 -8.41 -13.96 -8.42 Q-11.97 -8.43 -10.94 -8.83 Q-9.9 -9.23 -9.64 -8.81 Q-9.38 -8.4 -9.35 -7.88 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.9" stroke-linejoin="round"/>
        <path d="M-8.22 -3.15 Q-8.09 -2.52 -8.39 -1.68 Q-8.69 -0.84 -9.28 -0.32 Q-9.87 0.21 -10.71 0.51 Q-11.55 0.81 -12.49 0.85 Q-13.44 0.9 -14.91 0.75 Q-16.38 0.6 -17.32 0.26 Q-18.27 -0.08 -18.79 -0.56 Q-19.31 -1.05 -19.62 -1.99 Q-19.92 -2.94 -19.81 -3.16 Q-19.7 -3.39 -17.73 -2.87 Q-15.75 -2.34 -14.49 -2.34 Q-13.23 -2.34 -12.07 -2.73 Q-10.92 -3.11 -9.98 -3.7 Q-9.03 -4.29 -8.7 -4.03 Q-8.36 -3.78 -8.22 -3.15 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.9" stroke-linejoin="round"/>
      </g>
    </g>

    <g data-hand-r="neutral" opacity="0">${buildMainOpenHandMarkup(p)}
    </g>

    <g data-hand-r="point" opacity="0">
      <g transform="translate(0 2.2)">
        <path d="M4.52 -50.39 Q5.04 -50.37 5.47 -50.13 Q5.9 -49.9 6.23 -49.39 Q6.56 -48.87 7.01 -47.04 Q7.45 -45.22 7.81 -41.74 Q8.16 -38.26 8.17 -34.35 Q8.18 -30.43 8.51 -27.74 Q8.84 -25.04 11.13 -21.04 Q13.43 -17.04 13.58 -16.43 Q13.73 -15.83 13.64 -15.22 Q13.54 -14.61 11.04 -9.91 Q8.53 -5.22 8.28 -4.35 Q8.03 -3.48 7.96 -1.88 Q7.89 -0.28 0.04 -0.25 Q-7.81 -0.22 -9.58 -3.67 Q-11.34 -7.13 -11.81 -8.7 Q-12.28 -10.26 -12.75 -13.83 Q-13.21 -17.39 -13.09 -20.26 Q-12.98 -23.13 -12.39 -24.33 Q-11.8 -25.54 -10.53 -26 Q-9.26 -26.47 -8.54 -28 Q-7.82 -29.53 -7.13 -29.88 Q-6.43 -30.23 -5.24 -30.26 Q-4.04 -30.3 -3.65 -31.32 Q-3.26 -32.35 -2.85 -32.83 Q-2.43 -33.31 -1.39 -33.52 Q-0.35 -33.73 0.7 -33.05 Q1.74 -32.37 2.3 -32.54 Q2.86 -32.71 2.99 -33.22 Q3.13 -33.74 3.04 -38.17 Q2.95 -42.61 2.71 -45.3 Q2.46 -48 2.8 -48.95 Q3.14 -49.9 3.57 -50.15 Q4 -50.4 4.52 -50.39 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="2.05" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M-4.2 -29.2 Q-2.2 -23.6 -0.8 -16.6" fill="none" stroke="#3A2018" stroke-width="1.55" stroke-linecap="round"/>
        <path d="M-8.4 -24.6 Q-6.7 -20.8 -5.1 -15.8" fill="none" stroke="#3A2018" stroke-width="1.55" stroke-linecap="round"/>
        <path d="M-10.4 -18.6 Q-7.8 -13.6 -5.0 -16.0 Q-2.5 -13.0 -0.6 -16.0 Q1.6 -13.6 3.0 -18.6"
              fill="none" stroke="#3A2018" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M8.6 -25.4 C5.4 -26.2 1.8 -25.6 0.2 -23.6 C-0.8 -22.2 -0.2 -19.8 1.6 -19.0 C3.6 -18.2 6.0 -18.8 8.2 -20.4"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M6.4 -18.2 C3.4 -14.4 1.6 -9.6 1.8 -3.8" fill="none" stroke="#9F6445" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>
        <path d="M4.2 -46.2 C5.1 -47.0 6.0 -46.6 6.3 -45.5" fill="none" stroke="#FFF4E6" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>
      </g>
    </g>

    <g data-hand-r="cheerR" opacity="0">${buildMainOpenHandMarkup(p)}
    </g>`;
}

function buildLeftHands(p) {
  return `
    <g data-hand-l="lantern" opacity="1">
      <g transform="scale(1.2)">
        <path d="M5.41 25.71 Q5.48 25.72 6.14 25.46 Q6.81 25.21 7.29 24.41 Q7.76 23.61 8.02 23.42 Q8.29 23.24 9.11 23.84 Q9.92 24.44 10.59 24.43 Q11.25 24.42 11.68 23.94 Q12.1 23.46 12.27 22.79 Q12.43 22.12 12.28 20.64 Q12.13 19.16 11.98 17.68 Q11.82 16.2 11.38 14.65 Q10.94 13.1 10.84 11.62 Q10.75 10.14 10.16 8.21 Q9.57 6.29 8.93 4.88 Q8.29 3.48 7.65 2.07 Q7.01 0.66 6.82 -0.95 Q6.63 -2.56 6.5 -2.65 Q6.36 -2.73 4.73 -2.72 Q3.1 -2.71 1.47 -2.71 Q-0.16 -2.7 -1.79 -2.69 Q-3.41 -2.68 -5.04 -2.67 Q-6.67 -2.66 -6.45 -0.56 Q-6.22 1.55 -6.3 3.1 Q-6.39 4.66 -7.19 5.92 Q-7.98 7.17 -8.78 8.43 Q-9.58 9.69 -9.91 11.09 Q-10.25 12.5 -10.09 13.32 Q-9.94 14.13 -9.18 15.09 Q-8.43 16.06 -8.43 17.5 Q-8.42 18.95 -8.41 20.39 Q-8.41 21.83 -8.18 22.64 Q-7.95 23.46 -7.53 23.96 Q-7.1 24.47 -6.58 24.69 Q-6.07 24.91 -5.63 24.82 Q-5.18 24.73 -4.43 23.95 Q-3.68 23.18 -3.4 23.06 Q-3.11 22.95 -2.84 23.13 Q-2.58 23.31 -2.17 24.05 Q-1.75 24.78 -1.25 25.13 Q-0.74 25.47 0.08 25.35 Q0.89 25.23 1.71 24.41 Q2.52 23.58 3.41 24.46 Q4.29 25.35 4.81 25.53 Q5.33 25.71 5.41 25.71 Z"
              fill="#3A2018" stroke="#3A2018" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M3.47 21.45 Q3.55 21.48 3.89 21.4 Q4.23 21.32 4.48 20.69 Q4.73 20.05 4.63 19.31 Q4.53 18.57 4.21 17.91 Q3.88 17.24 3.05 16.38 Q2.22 15.52 0.57 14.59 Q-1.08 13.67 -0.3 12.05 Q0.49 10.43 0.81 8.52 Q1.12 6.61 1.36 6.56 Q1.6 6.52 1.69 6.7 Q1.77 6.88 1.56 8.43 Q1.36 9.98 1.44 10.12 Q1.51 10.26 2.23 10.48 Q2.96 10.71 3.7 10.57 Q4.44 10.44 4.81 10.52 Q5.18 10.59 5.62 10.88 Q6.06 11.18 6.52 11.83 Q6.98 12.48 7.34 12.67 Q7.7 12.86 8.66 12.4 Q9.62 11.94 10.32 12.13 Q11.02 12.32 10.88 11.23 Q10.75 10.14 10.18 8.29 Q9.62 6.44 8.96 5 Q8.31 3.55 7.66 2.1 Q7.01 0.66 6.75 -1.02 Q6.48 -2.71 4.85 -2.71 Q3.21 -2.71 1.57 -2.71 Q-0.06 -2.71 -1.7 -2.71 Q-3.34 -2.71 -4.97 -2.71 Q-6.61 -2.71 -6.63 -2.06 Q-6.65 -1.41 -6.44 0.15 Q-6.22 1.7 -6.3 3.18 Q-6.39 4.66 -7.09 5.73 Q-7.8 6.8 -8.51 7.88 Q-9.21 8.95 -9.7 10.21 Q-10.19 11.47 -10.1 12.73 Q-10.01 13.98 -9.29 14.85 Q-8.58 15.71 -7.7 16.23 Q-6.81 16.74 -5.14 17.34 Q-3.48 17.94 -1.81 18.54 Q-0.15 19.14 1.63 20.29 Q3.4 21.43 3.47 21.45 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.75" stroke-linejoin="round"/>
        <path d="M5.41 25.71 Q5.48 25.72 6 25.56 Q6.51 25.41 6.85 25.1 Q7.19 24.79 7.42 24.27 Q7.64 23.75 7.74 23.01 Q7.84 22.27 7.66 20.81 Q7.48 19.36 7.29 17.91 Q7.11 16.45 6.93 14.99 Q6.75 13.54 6.31 12.58 Q5.87 11.62 5.16 11.25 Q4.44 10.89 4 11.02 Q3.55 11.14 3.04 11.53 Q2.54 11.91 2.39 12.36 Q2.24 12.8 2.24 13.54 Q2.23 14.27 3.16 15.23 Q4.09 16.2 4.68 17.24 Q5.27 18.28 5.37 19.09 Q5.47 19.9 5.19 21.09 Q4.91 22.27 4.53 22.55 Q4.14 22.84 3.56 22.61 Q2.99 22.37 2.92 22.47 Q2.84 22.57 3.28 23.68 Q3.72 24.79 4.08 25.12 Q4.44 25.45 4.88 25.58 Q5.33 25.71 5.41 25.71 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.75" stroke-linejoin="round"/>
        <path d="M10.29 24.56 Q10.36 24.59 10.8 24.51 Q11.25 24.42 11.59 24.09 Q11.93 23.75 12.16 23.16 Q12.38 22.57 12.41 22.05 Q12.43 21.53 12.2 19.76 Q11.96 17.98 11.73 16.2 Q11.49 14.43 11.13 13.69 Q10.78 12.95 10.35 12.68 Q9.92 12.42 9.47 12.5 Q9.03 12.57 8.55 12.98 Q8.07 13.39 7.96 15.46 Q7.84 17.54 8.04 18.87 Q8.24 20.2 8.44 21.53 Q8.64 22.86 8.98 23.45 Q9.33 24.04 9.77 24.29 Q10.21 24.54 10.29 24.56 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.75" stroke-linejoin="round"/>
        <path d="M-6.29 24.86 Q-6.22 24.88 -5.55 24.73 Q-4.88 24.58 -4.35 23.95 Q-3.82 23.31 -3.62 22.42 Q-3.41 21.53 -3.42 20.21 Q-3.43 18.9 -4.67 18.38 Q-5.92 17.86 -7.17 17.34 Q-8.41 16.83 -8.5 16.89 Q-8.58 16.96 -8.58 18.36 Q-8.58 19.76 -8.41 21.24 Q-8.23 22.72 -7.95 23.31 Q-7.67 23.9 -7.02 24.37 Q-6.36 24.84 -6.29 24.86 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.75" stroke-linejoin="round"/>
        <path d="M-0.81 25.44 Q-0.74 25.47 -0.22 25.47 Q0.3 25.47 0.81 25.19 Q1.31 24.91 1.66 24.33 Q2.01 23.75 2.15 22.94 Q2.29 22.12 1.67 21.48 Q1.04 20.85 0 20.26 Q-1.04 19.66 -1.89 19.38 Q-2.73 19.1 -2.77 20.02 Q-2.81 20.94 -2.56 22.42 Q-2.31 23.9 -2.03 24.34 Q-1.75 24.78 -1.32 25.09 Q-0.89 25.41 -0.81 25.44 Z"
              fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="0.75" stroke-linejoin="round"/>
      </g>
    </g>

    <g data-hand-l="cheerL" opacity="0">${buildMainOpenHandMarkup(p)}
    </g>

    <g data-hand-l="neutralL" opacity="0">${buildMainOpenHandMarkup(p)}
    </g>`;
}

export function buildAngkuSvg(uid = "ap") {
  const safe = String(uid || "ap").replace(/[^a-zA-Z0-9_-]/g, "") || "ap";
  const p = `${safe}_`;

  return `
    <svg id="${p}Svg" viewBox="0 0 420 560" preserveAspectRatio="xMidYMax meet" class="h-full w-full" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
      <defs>
        <filter id="${p}PaperGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="7" result="noise"/>
          <feColorMatrix type="matrix" values="
            0 0 0 0 0.42
            0 0 0 0 0.30
            0 0 0 0 0.18
            0 0 0 0.045 0" in="noise" result="grain"/>
          <feBlend mode="multiply" in="SourceGraphic" in2="grain"/>
        </filter>

        <radialGradient id="${p}StageHalo" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stop-color="#FFF5DC" stop-opacity="0.48"/>
          <stop offset="56%" stop-color="#F6EBD4" stop-opacity="0.16"/>
          <stop offset="86%" stop-color="#F6EBD4" stop-opacity="0"/>
          <stop offset="100%" stop-color="#F6EBD4" stop-opacity="0"/>
        </radialGradient>

        <radialGradient id="${p}FloorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#5E4835" stop-opacity="0.3"/>
          <stop offset="65%" stop-color="#5E4835" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#5E4835" stop-opacity="0"/>
        </radialGradient>

        <linearGradient id="${p}SkinGrad" x1="20%" y1="8%" x2="80%" y2="96%">
          <stop offset="0%" stop-color="#F7D6B4"/>
          <stop offset="56%" stop-color="#EBB78D"/>
          <stop offset="100%" stop-color="#D9986E"/>
        </linearGradient>

        <linearGradient id="${p}EarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F1C69D"/>
          <stop offset="100%" stop-color="#D7966D"/>
        </linearGradient>

        <linearGradient id="${p}PeciGrad" x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stop-color="#403B36"/>
          <stop offset="38%" stop-color="#282421"/>
          <stop offset="100%" stop-color="#181513"/>
        </linearGradient>

        <linearGradient id="${p}ShirtGrad" x1="16%" y1="0%" x2="86%" y2="100%">
          <stop offset="0%" stop-color="#9B2E2A"/>
          <stop offset="46%" stop-color="#7C1D1C"/>
          <stop offset="100%" stop-color="#541111"/>
        </linearGradient>

        <linearGradient id="${p}SleeveGrad" gradientUnits="userSpaceOnUse" x1="-18" y1="0" x2="18" y2="0">
          <stop offset="0%" stop-color="#962B28"/>
          <stop offset="50%" stop-color="#7C1E1E"/>
          <stop offset="100%" stop-color="#5E1515"/>
        </linearGradient>

        <linearGradient id="${p}SleeveForeGrad" gradientUnits="userSpaceOnUse" x1="-16" y1="0" x2="16" y2="0">
          <stop offset="0%" stop-color="#962B28"/>
          <stop offset="50%" stop-color="#7C1E1E"/>
          <stop offset="100%" stop-color="#5E1515"/>
        </linearGradient>

        <linearGradient id="${p}SarungGrad" x1="18%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stop-color="#3C3632"/>
          <stop offset="52%" stop-color="#292522"/>
          <stop offset="100%" stop-color="#1C1917"/>
        </linearGradient>

        <linearGradient id="${p}PantsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#3B3633"/>
          <stop offset="55%" stop-color="#2A2623"/>
          <stop offset="100%" stop-color="#1D1A18"/>
        </linearGradient>

        <linearGradient id="${p}ShoeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#48413C"/>
          <stop offset="100%" stop-color="#1D1917"/>
        </linearGradient>

        <linearGradient id="${p}HairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FAF8F4"/>
          <stop offset="65%" stop-color="#EAE4DC"/>
          <stop offset="100%" stop-color="#CBC3B7"/>
        </linearGradient>

        <linearGradient id="${p}BrassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#B58623"/>
          <stop offset="32%" stop-color="#ECC962"/>
          <stop offset="66%" stop-color="#C8972C"/>
          <stop offset="100%" stop-color="#865F12"/>
        </linearGradient>

        <radialGradient id="${p}GlassGrad" cx="50%" cy="52%" r="55%">
          <stop offset="0%" stop-color="#FFFDF2"/>
          <stop offset="56%" stop-color="#FFE68F"/>
          <stop offset="100%" stop-color="#E7B649"/>
        </radialGradient>

        <radialGradient id="${p}LampHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFD966" stop-opacity="0.5"/>
          <stop offset="52%" stop-color="#F6BE42" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#F6BE42" stop-opacity="0"/>
        </radialGradient>

        <radialGradient id="${p}BlushGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#DF7E62" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#DF7E62" stop-opacity="0"/>
        </radialGradient>

        <clipPath id="${p}SarungClip">
          <path d="M150 326C174 320 246 320 270 326C275 360 280 398 282 432C258 440 162 440 138 432C141 397 146 360 150 326Z"/>
        </clipPath>

        <clipPath id="${p}EyeClipL">
          <ellipse cx="-22" cy="-64" rx="10.2" ry="9.8"/>
        </clipPath>

        <clipPath id="${p}EyeClipR">
          <ellipse cx="22" cy="-64" rx="10.2" ry="9.8"/>
        </clipPath>

        <clipPath id="${p}PeciClip">
          <path d="M-52 -94C-54 -115 -50 -138 -39.5 -146.5C-26 -153.5 24 -154.5 38.5 -146C49.5 -137.5 53.5 -114 51.5 -94C30 -100.5 -30 -100.5 -52 -94Z"/>
        </clipPath>

        <clipPath id="${p}MouthClip">
          <path id="${p}MouthClipPath" d="M-15 -31Q0 -23 15 -31Q0 -15 -15 -31Z"/>
        </clipPath>
      </defs>

      <circle cx="210" cy="210" r="146" fill="url(#${p}StageHalo)"/>
      <ellipse id="${p}GroundShadow" cx="210" cy="516" rx="92" ry="15" fill="url(#${p}FloorShadow)"/>

      <g id="${p}FloorLantern" transform="translate(322 448)" opacity="0">
        <ellipse cx="0" cy="70" rx="26" ry="6" fill="url(#${p}FloorShadow)" opacity="0.85"/>
        ${buildLanternShape(p)}
      </g>

      <g id="${p}Root" filter="url(#${p}PaperGrain)">
        <g id="${p}Legs">
          <path d="M161 428C173 426 186 426 198 428L195.5 496H164.5Z" fill="url(#${p}PantsGrad)" stroke="#3A2018" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M222 428C234 426 247 426 259 428L255.5 496H224.5Z" fill="url(#${p}PantsGrad)" stroke="#3A2018" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M166 462C174 464.5 184 464.5 191 462" fill="none" stroke="#181513" stroke-width="1.3" opacity="0.45" stroke-linecap="round"/>
          <path d="M228 463C236 465.5 246 465.5 253 463" fill="none" stroke="#181513" stroke-width="1.3" opacity="0.45" stroke-linecap="round"/>
          <path d="M165 492.5H194.5" stroke="#57504A" stroke-width="1.4" opacity="0.52" stroke-linecap="round"/>
          <path d="M225.5 492.5H255" stroke="#57504A" stroke-width="1.4" opacity="0.52" stroke-linecap="round"/>

          <path d="M169.5 496H190.5V504H169.5Z" fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="1.9"/>
          <path d="M229.5 496H250.5V504H229.5Z" fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="1.9"/>

          <path d="M168 499C156 500 144 504 143 511C142.2 516 151.2 519 169 519C186.2 519 197 516 196 508.2C195 501.2 186 498.2 168 499Z"
                fill="url(#${p}ShoeGrad)" stroke="#241511" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M150 508.4C156.5 505 166 503.2 175.5 503.4" fill="none" stroke="#756C65" stroke-width="1.5" stroke-linecap="round" opacity="0.58"/>

          <path d="M252 499C264 500 276 504 277 511C277.8 516 268.8 519 251 519C233.8 519 223 516 224 508.2C225 501.2 234 498.2 252 499Z"
                fill="url(#${p}ShoeGrad)" stroke="#241511" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M270 508.4C263.5 505 254 503.2 244.5 503.4" fill="none" stroke="#756C65" stroke-width="1.5" stroke-linecap="round" opacity="0.58"/>
        </g>

        <g id="${p}Torso">
          <g id="${p}Sarung">
            <path d="M150 326C174 320 246 320 270 326C275 360 280 398 282 432C258 440 162 440 138 432C141 397 146 360 150 326Z"
                  fill="url(#${p}SarungGrad)" stroke="#3A2018" stroke-width="2.45" stroke-linejoin="round"/>
            <g clip-path="url(#${p}SarungClip)">
              <path d="M207 332C204 366 202 400 199 437" fill="none" stroke="#161311" stroke-width="2.8" opacity="0.58" stroke-linecap="round"/>
              <path d="M210.5 332C207.5 366 205.5 400 202.5 437" fill="none" stroke="#5A524B" stroke-width="1.3" opacity="0.45" stroke-linecap="round"/>
              <path d="M168 338C164 368 161 402 157 434" fill="none" stroke="#161311" stroke-width="1.8" opacity="0.34" stroke-linecap="round"/>
              <path d="M251 338C255 369 258 401 262 434" fill="none" stroke="#161311" stroke-width="1.8" opacity="0.34" stroke-linecap="round"/>
              ${buildSongketPattern()}
            </g>
            <path d="M150 326C174 320 246 320 270 326C275 360 280 398 282 432C258 440 162 440 138 432C141 397 146 360 150 326Z"
                  fill="none" stroke="#3A2018" stroke-width="2.45" stroke-linejoin="round"/>

            <path d="M148 317C176 310.5 244 310.5 272 317C276.5 322 275.5 335 270 340C246 346.2 174 346.2 150 340C144.5 335 143.5 322 148 317Z"
                  fill="#2C2724" stroke="#3A2018" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M155 325.5C175 321 190 322.5 198 327.5" fill="none" stroke="#534C46" stroke-width="1.5" stroke-linecap="round" opacity="0.62"/>
            <path d="M265 325.5C245 321 230 322.5 222 327.5" fill="none" stroke="#534C46" stroke-width="1.5" stroke-linecap="round" opacity="0.62"/>
            <path d="M191.5 320C201.5 316 218.5 316 228.5 320C233.5 325 232.2 337.2 224 341.2C214 344.2 206 344.2 196 341.2C187.8 337.2 186.5 325 191.5 320Z"
                  fill="#37322E" stroke="#3A2018" stroke-width="2.15" stroke-linejoin="round"/>
            <path d="M196 327Q210 331.5 224 327" fill="none" stroke="#1E1A18" stroke-width="1.35" opacity="0.52" stroke-linecap="round"/>
          </g>

          <g id="${p}ArmROutlineBack" transform="translate(146 220)">
            <path d="M-16.2 -2C-17.8 11 -16.2 35 -14.6 56.5C-14.1 61 -8 63.8 0 63.8C8 63.8 14.1 61 14.6 56.5C16.2 35 17.8 11 16.2 -2C15.2 -10.5 9.2 -13.8 0 -13.8C-9.2 -13.8 -15.2 -10.5 -16.2 -2Z"
                  fill="#3A2018"/>
          </g>
          <g id="${p}ArmLOutlineBack" transform="translate(274 220)">
            <path d="M-16.2 -2C-17.8 11 -16.2 35 -14.6 56.5C-14.1 61 -8 63.8 0 63.8C8 63.8 14.1 61 14.6 56.5C16.2 35 17.8 11 16.2 -2C15.2 -10.5 9.2 -13.8 0 -13.8C-9.2 -13.8 -15.2 -10.5 -16.2 -2Z"
                  fill="#3A2018"/>
          </g>

          <g id="${p}Shirt">
            <path d="M144 209C161 199 182 193.5 210 193.5C238 193.5 259 199 276 209C280.5 214 278.5 230 274.5 248L268 320.5C245 327.5 175 327.5 152 320.5L145.5 248C141.5 230 139.5 214 144 209Z"
                  fill="url(#${p}ShirtGrad)" stroke="#3A2018" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M254 205C267 212 273 227 271 250L265 318C254 321 245 322 238 323C247 288 250 245 254 205Z"
                  fill="#420B0B" opacity="0.22"/>
            <path d="M156 265C163.5 278 168 296 164.5 316" fill="none" stroke="#4B0E0E" stroke-width="1.75" stroke-linecap="round" opacity="0.52"/>
            <path d="M263.5 264C256 278 252 296 255.5 316" fill="none" stroke="#4B0E0E" stroke-width="1.75" stroke-linecap="round" opacity="0.52"/>
            <path d="M167 308.5C190 314.5 230 314.5 253 308.5" fill="none" stroke="#4B0E0E" stroke-width="1.5" stroke-linecap="round" opacity="0.46"/>
            <path d="M174 221C169.5 234 168.5 248 171 260" fill="none" stroke="#BA4943" stroke-width="1.9" stroke-linecap="round" opacity="0.34"/>
            <path d="M160 225C157 238 156 251 159 262" fill="none" stroke="#4B0E0E" stroke-width="1.3" stroke-linecap="round" opacity="0.3"/>

            <path d="M196 213H224V276L210 291L196 276Z" fill="#6B1717" stroke="#DDB84C" stroke-width="1.75" stroke-linejoin="round"/>
            <path d="M199.5 216H220.5V274.5L210 285.5L199.5 274.5Z" fill="none" stroke="#EBC96B" stroke-width="0.9" stroke-dasharray="2.4 2.8" opacity="0.88"/>
            <circle cx="210" cy="232" r="3" fill="#E8C25B" stroke="#4B2812" stroke-width="1.15"/>
            <circle cx="210" cy="249" r="3" fill="#E8C25B" stroke="#4B2812" stroke-width="1.15"/>
            <circle cx="210" cy="266" r="3" fill="#E8C25B" stroke="#4B2812" stroke-width="1.15"/>

            <path d="M233 242.4Q247.5 241.5 262 242.6L261.8 245.5Q247.5 244.6 233.2 245.4Z"
                  fill="#5A1212" stroke="#3A2018" stroke-width="1.15" stroke-linejoin="round"/>
            <path d="M234 245.2V263C234 265 235.5 266.2 237.2 266.2H257.8C259.5 266.2 261 265 261 263V245.4"
                  fill="none" stroke="#4D0E0E" stroke-width="1.35" opacity="0.68"/>
            <path d="M236 250Q247.5 249.2 259 250" fill="none" stroke="#A63A36" stroke-width="0.9" opacity="0.28" stroke-linecap="round"/>

            <path d="M181 199C187 212 197 220 210 220C223 220 233 212 239 199L235 206C228 219 220 223 210 223C200 223 192 219 185 206Z"
                  fill="#420A0A" opacity="0.34"/>
            <path d="M181 195C186 208 197 216 210 216C223 216 234 208 239 195L233 185C225 193 195 193 187 185Z"
                  fill="#7A1D1D" stroke="#3A2018" stroke-width="2.25" stroke-linejoin="round"/>
            <path d="M186 196C191 206 200 212 210 212C220 212 229 206 234 196" fill="none" stroke="#DDB84C" stroke-width="1.65" stroke-linecap="round"/>
            <path d="M190 198C194 205 201 209 210 209C219 209 226 205 230 198" fill="none" stroke="#EBC96B" stroke-width="0.9" stroke-dasharray="2 2.6" opacity="0.9"/>
          </g>

          <g id="${p}Neck">
            <path d="M193.5 166H226.5V192.5C219.5 202.2 200.5 202.2 193.5 192.5Z" fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="2.15"/>
            <path d="M194.5 174C202 184.5 218 184.5 225.5 174V181C218 190 202 190 194.5 181Z" fill="#B57452" opacity="0.38"/>
          </g>

          <g id="${p}Head">
            <g transform="translate(210 196)">
              <g id="${p}EarL" transform="translate(-57.5 -56.5) rotate(-4)">
                <path d="M3 -15.5C-6.8 -16.5 -13.2 -8.4 -12.6 1.5C-12 10.6 -5.4 16.4 3.2 15.2C8.4 14.5 10.8 8.8 10.4 0C10 -8.2 8.2 -14.8 3 -15.5Z"
                      fill="url(#${p}EarGrad)" stroke="#3A2018" stroke-width="2.35" stroke-linejoin="round"/>
                <path d="M3.6 -8.4C-4.4 -7.4 -5.4 6.8 2.6 9.4" fill="none" stroke="#B67653" stroke-width="1.85" stroke-linecap="round"/>
                <path d="M2.6 -2.2C-1.2 -1.2 -1.2 3.2 2.6 4.2" fill="none" stroke="#B67653" stroke-width="1.4" stroke-linecap="round"/>
              </g>
              <g id="${p}EarR" transform="translate(57 -57.2) rotate(3.5)">
                <path d="M-3 -15.2C6.6 -16.4 13 -8.2 12.4 1.4C11.8 10.4 5.2 16.2 -3.2 15C-8.2 14.4 -10.8 8.6 -10.4 0C-10 -8.2 -8 -14.6 -3 -15.2Z"
                      fill="url(#${p}EarGrad)" stroke="#3A2018" stroke-width="2.35" stroke-linejoin="round"/>
                <path d="M-3.6 -8.2C4.2 -7.2 5.2 6.8 -2.6 9.2" fill="none" stroke="#B67653" stroke-width="1.85" stroke-linecap="round"/>
                <path d="M-2.6 -2.2C1.2 -1.2 1.2 3.2 -2.6 4.2" fill="none" stroke="#B67653" stroke-width="1.4" stroke-linecap="round"/>
              </g>

              <path d="M-52.2 -65.5C-54.2 -92 -42.2 -114.2 0.4 -114C42.4 -113.8 54.4 -91.5 52.2 -65.5C51.6 -35.8 38.6 -12.6 0.2 -10.2C-38.4 -12.2 -51.6 -35.6 -52.2 -65.5Z"
                    fill="url(#${p}SkinGrad)" stroke="#3A2018" stroke-width="2.45" stroke-linejoin="round"/>

              <path d="M-50.5 -92C-29 -99 29 -99 50.5 -92L49.2 -85C28 -91.5 -28 -91.5 -49.2 -85Z" fill="#B97855" opacity="0.28"/>
              <path d="M35 -52C43 -41 44 -27 29 -17C38 -27 42 -40 35 -52Z" fill="#C9845E" opacity="0.24"/>

              <!-- Side hair roots kept at y=-98..-99.2 so they tuck seamlessly beneath the peci edge -->
              <g id="${p}SideHair">
                <path d="M-47.2 -99.2C-51.8 -89.5 -54.2 -77.5 -53.2 -65.5C-52.8 -59.5 -51.2 -53.2 -48.6 -49.5C-46.4 -51 -45.6 -55 -46 -60.5C-46.5 -68.5 -45.2 -76 -42.8 -83.5C-41.8 -86.8 -40.8 -92 -41.2 -98.2Z"
                      fill="url(#${p}HairGrad)" stroke="#3A2018" stroke-width="1.75" stroke-linejoin="round"/>
                <path d="M-48.8 -89.5C-50.2 -81 -50.2 -70.5 -48.8 -58.5" fill="none" stroke="#BEB5A7" stroke-width="1.05" stroke-linecap="round" opacity="0.72"/>
                <path d="M-45.5 -86.5C-46.8 -79.2 -47.2 -71 -46.8 -63.5" fill="none" stroke="#FFFFFF" stroke-width="0.9" stroke-linecap="round" opacity="0.52"/>

                <path d="M47 -99C51.6 -89.2 54 -77.2 53 -65.5C52.6 -59.5 51 -53.4 48.4 -49.8C46.2 -51.2 45.4 -55.2 45.8 -60.5C46.3 -68.5 45 -76 42.6 -83.5C41.6 -86.8 40.6 -92 41 -98Z"
                      fill="url(#${p}HairGrad)" stroke="#3A2018" stroke-width="1.75" stroke-linejoin="round"/>
                <path d="M48.6 -89.2C50 -80.8 50 -70.2 48.6 -58.5" fill="none" stroke="#BEB5A7" stroke-width="1.05" stroke-linecap="round" opacity="0.72"/>
                <path d="M45.3 -86.2C46.6 -79 47 -70.8 46.6 -63.2" fill="none" stroke="#FFFFFF" stroke-width="0.9" stroke-linecap="round" opacity="0.52"/>
              </g>

              <g id="${p}ForeheadLines" opacity="0.52">
                <path d="M-19.5 -90.5Q-1.5 -94.8 18.5 -90.8" fill="none" stroke="#A86B49" stroke-width="1.25" stroke-linecap="round"/>
                <path d="M-12.5 -84.6Q1 -87.4 11.8 -84.8" fill="none" stroke="#A86B49" stroke-width="1.05" stroke-linecap="round"/>
              </g>

              <ellipse id="${p}BlushL" cx="-33.5" cy="-45.8" rx="14" ry="8.2" fill="url(#${p}BlushGrad)" opacity="0.46"/>
              <ellipse id="${p}BlushR" cx="33.2" cy="-46.2" rx="14" ry="8.2" fill="url(#${p}BlushGrad)" opacity="0.46"/>

              <g id="${p}CrowFeet" opacity="0.5">
                <path d="M-36.2 -59.8L-41.2 -56.6M-35.2 -63.8L-40.8 -64.8" stroke="#A56948" stroke-width="1.2" stroke-linecap="round"/>
                <path d="M36 -59.6L41 -56.4M35 -63.6L40.6 -64.6" stroke="#A56948" stroke-width="1.2" stroke-linecap="round"/>
              </g>

              <g id="${p}EyesOpen">
                <g id="${p}EyeL">
                  <ellipse cx="-22" cy="-64" rx="9.8" ry="9.4" fill="#FFFDF8" stroke="#3A2018" stroke-width="2"/>
                  <g clip-path="url(#${p}EyeClipL)">
                    <g id="${p}PupilL" transform="translate(-22 -64)">
                      <circle cx="0" cy="0" r="6.5" fill="#422214"/>
                      <circle cx="0" cy="0.2" r="5.1" fill="#5D321C" opacity="0.65"/>
                      <circle cx="0" cy="0.4" r="3.3" fill="#21100A"/>
                      <path d="M-3.5 3.2A4.6 4.6 0 0 0 3.5 3.2" fill="none" stroke="#9B6036" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
                      <circle cx="-2.2" cy="-2.5" r="2.15" fill="#FFFFFF"/>
                      <circle cx="2.1" cy="2.1" r="0.95" fill="#FFFFFF" opacity="0.8"/>
                    </g>
                    <rect id="${p}LidL" x="-34" y="-94" width="24" height="22" fill="#EBB991"/>
                    <path id="${p}LidEdgeL" d="M-33 -72Q-22 -69 -11 -72" fill="none" stroke="#3A2018" stroke-width="2.15" stroke-linecap="round"/>
                  </g>
                  <path d="M-32.4 -68.8Q-22 -77.2 -11.8 -68.8" fill="none" stroke="#3A2018" stroke-width="2.45" stroke-linecap="round"/>
                  <path d="M-28.5 -53.2Q-22 -51.4 -15.5 -53.2" fill="none" stroke="#B67653" stroke-width="1" stroke-linecap="round" opacity="0.42"/>
                </g>

                <g id="${p}EyeR">
                  <ellipse cx="22" cy="-64" rx="9.8" ry="9.4" fill="#FFFDF8" stroke="#3A2018" stroke-width="2"/>
                  <g clip-path="url(#${p}EyeClipR)">
                    <g id="${p}PupilR" transform="translate(22 -64)">
                      <circle cx="0" cy="0" r="6.5" fill="#422214"/>
                      <circle cx="0" cy="0.2" r="5.1" fill="#5D321C" opacity="0.65"/>
                      <circle cx="0" cy="0.4" r="3.3" fill="#21100A"/>
                      <path d="M-3.5 3.2A4.6 4.6 0 0 0 3.5 3.2" fill="none" stroke="#9B6036" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
                      <circle cx="-2.2" cy="-2.5" r="2.15" fill="#FFFFFF"/>
                      <circle cx="2.1" cy="2.1" r="0.95" fill="#FFFFFF" opacity="0.8"/>
                    </g>
                    <rect id="${p}LidR" x="10" y="-94" width="24" height="22" fill="#EBB991"/>
                    <path id="${p}LidEdgeR" d="M11 -72Q22 -69 33 -72" fill="none" stroke="#3A2018" stroke-width="2.15" stroke-linecap="round"/>
                  </g>
                  <path d="M11.8 -68.8Q22 -77.2 32.4 -68.8" fill="none" stroke="#3A2018" stroke-width="2.45" stroke-linecap="round"/>
                  <path d="M15.5 -53.2Q22 -51.4 28.5 -53.2" fill="none" stroke="#B67653" stroke-width="1" stroke-linecap="round" opacity="0.42"/>
                </g>
              </g>

              <g id="${p}EyesHappy" opacity="0">
                <path d="M-32 -63Q-22 -76 -12 -63" fill="none" stroke="#3A2018" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M12 -63Q22 -76 32 -63" fill="none" stroke="#3A2018" stroke-width="3.5" stroke-linecap="round"/>
              </g>

              <g id="${p}BrowL" transform="translate(-23 -82)">
                <path id="${p}BrowPathL" d="M-13 2Q-1 -6 12 0C14 1 13 5.5 10 5Q-1 0.5 -10 6C-13 7.5 -15 3.5 -13 2Z"
                      fill="url(#${p}HairGrad)" stroke="#3A2018" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M-7 1.2L-4.5 -0.8M-1 0.6L1.8 -0.8M5 1.4L7.4 0.4" fill="none" stroke="#BEB5A7" stroke-width="0.95" stroke-linecap="round" opacity="0.68"/>
              </g>
              <g id="${p}BrowR" transform="translate(23 -82)">
                <path id="${p}BrowPathR" d="M-12 0Q1 -6 13 2C15 3.5 13 7.5 10 6Q1 0.5 -10 5C-13 5.5 -14 1 -12 0Z"
                      fill="url(#${p}HairGrad)" stroke="#3A2018" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M7 1.2L4.5 -0.8M1 0.6L-1.8 -0.8M-5 1.4L-7.4 0.4" fill="none" stroke="#BEB5A7" stroke-width="0.95" stroke-linecap="round" opacity="0.68"/>
              </g>

              <g id="${p}Nose">
                <path d="M-10 -48.5C-8.5 -41.5 -4.2 -38.8 0 -38.8C4.2 -38.8 8.5 -41.5 10 -48.5" fill="#CF8C64" opacity="0.46"/>
                <path d="M-10.8 -52.2C-9.6 -44.2 -5 -41.2 0 -41.2C5 -41.2 9.6 -44.2 10.8 -52.2C9 -55.2 4.8 -58.5 0 -58.5C-4.8 -58.5 -9 -55.2 -10.8 -52.2Z"
                      fill="#F1C39B"/>
                <path d="M-9.6 -50C-6.8 -44.2 -3.4 -42.2 0 -42.2C3.4 -42.2 6.8 -44.2 9.6 -50" fill="none" stroke="#9A5E3E" stroke-width="1.75" stroke-linecap="round"/>
                <circle cx="-4.6" cy="-45.2" r="1.15" fill="#8C5236" opacity="0.42"/>
                <circle cx="4.6" cy="-45.2" r="1.15" fill="#8C5236" opacity="0.42"/>
                <ellipse cx="-2.4" cy="-52.8" rx="3.5" ry="2.2" fill="#FCE5C9" opacity="0.72"/>
              </g>

              <g id="${p}MouthGroup">
                <path id="${p}MouthFill" d="M-15 -31Q0 -23 15 -31Q0 -15 -15 -31Z" fill="#782321"/>
                <g clip-path="url(#${p}MouthClip)">
                  <path id="${p}MouthTeeth" d="M-12 -30Q0 -26 12 -30L10 -27Q0 -24 -10 -27Z" fill="#FFFDF7" opacity="0.95"/>
                  <ellipse id="${p}MouthTongue" cx="0" cy="-21" rx="8" ry="5" fill="#DC766B" opacity="0.95"/>
                </g>
                <path id="${p}MouthOutline" d="M-15 -31Q0 -23 15 -31Q0 -15 -15 -31Z" fill="none" stroke="#3A2018" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
                <path id="${p}MouthLine" d="M-14 -30Q0 -21 14 -30" fill="none" stroke="#3A2018" stroke-width="2.3" stroke-linecap="round" opacity="0"/>
                <path id="${p}ChinDimple" d="M-6.8 -15.6Q0.2 -13 7.2 -15.6" fill="none" stroke="#A86B49" stroke-width="1.2" stroke-linecap="round" opacity="0.54"/>
              </g>

              <g id="${p}Mustache" transform="translate(0 -37)">
                <path d="M0 -3.6C-7.2 -8.2 -20.4 -6.4 -27.4 2.6C-29.4 5.2 -27.2 8.4 -23.6 7.4C-19 6.2 -13.8 2 -8.8 2.4C-4.8 2.8 -2 4.4 0 2.4
                         C2.1 4.4 5.2 2.8 9.2 2.4C14.2 2 19.2 6 23.8 7.1C27.2 7.9 29.2 4.8 27 2.2C19.8 -6.2 7 -8.1 0 -3.6Z"
                      fill="url(#${p}HairGrad)" stroke="#3A2018" stroke-width="2" stroke-linejoin="round"/>
                <path d="M-21 3.4C-15.5 -1.4 -8.8 -2.2 -2.8 0.2" fill="none" stroke="#C6BDB0" stroke-width="1.15" stroke-linecap="round"/>
                <path d="M20.6 3.1C15.2 -1.6 8.6 -2.2 2.8 0.2" fill="none" stroke="#C6BDB0" stroke-width="1.15" stroke-linecap="round"/>
                <path d="M-12 -1.8C-8 -2.8 -4.5 -2.2 -2 -1" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity="0.58"/>
              </g>

              <g id="${p}Peci">
                <path d="M-52 -94C-54 -115 -50 -138 -39.5 -146.5C-26 -153.5 24 -154.5 38.5 -146C49.5 -137.5 53.5 -114 51.5 -94C30 -100.5 -30 -100.5 -52 -94Z"
                      fill="url(#${p}PeciGrad)" stroke="#1E1916" stroke-width="2.65" stroke-linejoin="round"/>
                <g clip-path="url(#${p}PeciClip)">
                  <path d="M-38.5 -152C-22 -144 -17 -114 -24 -92L-49 -92C-53 -116 -49.5 -140 -38.5 -152Z" fill="#FFFFFF" opacity="0.07"/>
                  <path d="M-18 -144C-2 -142 14 -142.5 28 -140" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.06"/>
                  <path d="M-53 -113Q0 -121 53 -113" fill="none" stroke="#C59B27" stroke-width="1" opacity="0.72"/>
                  <g transform="translate(0 -1)">
                    ${buildPeciBand()}
                  </g>
                  <path d="M-53 -100Q0 -108 53 -100" fill="none" stroke="#C59B27" stroke-width="1.15" opacity="0.88"/>
                </g>
                <path d="M-52 -94C-54 -115 -50 -138 -39.5 -146.5C-26 -153.5 24 -154.5 38.5 -146C49.5 -137.5 53.5 -114 51.5 -94C30 -100.5 -30 -100.5 -52 -94Z"
                      fill="none" stroke="#1E1916" stroke-width="2.55" stroke-linejoin="round"/>
              </g>

              <g id="${p}AccentListen" opacity="0" transform="translate(-108 -74)">
                <path class="listen-arc-1" d="M6 -14C-4 -6 -4 6 6 14" fill="none" stroke="#C59B27" stroke-width="2.6" stroke-linecap="round"/>
                <path class="listen-arc-2" d="M-4 -22C-18 -9 -18 9 -4 22" fill="none" stroke="#7A1C1C" stroke-width="2.1" stroke-linecap="round" opacity="0.72"/>
              </g>

              <g id="${p}AccentThink" opacity="0" transform="translate(66 -110)">
                <circle class="think-dot-1" cx="0" cy="18" r="4.2" fill="#FFFDF8" stroke="#7E5B0B" stroke-width="1.9"/>
                <circle class="think-dot-2" cx="12" cy="4" r="6" fill="#FFFDF8" stroke="#7E5B0B" stroke-width="1.9"/>
                <circle class="think-dot-3" cx="27" cy="-14" r="8.5" fill="#FFFDF8" stroke="#7E5B0B" stroke-width="1.9"/>
              </g>

              <g id="${p}AccentAngry" opacity="0" transform="translate(64 -106)">
                <path class="angry-mark" d="M-8 -4L-2 -2L-4 -8M8 -4L2 -2L4 -8M-8 4L-2 2L-4 8M8 4L2 2L4 8"
                      fill="none" stroke="#8E2220" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
              </g>

              <g id="${p}AccentLaugh" opacity="0">
                <path class="laugh-arc-l" d="M-68 -74C-76 -66 -76 -54 -68 -46M-78 -80C-90 -66 -90 -50 -78 -38"
                      fill="none" stroke="#C59B27" stroke-width="2.4" stroke-linecap="round"/>
                <path class="laugh-arc-r" d="M68 -74C76 -66 76 -54 68 -46M78 -80C90 -66 90 -50 78 -38"
                      fill="none" stroke="#C59B27" stroke-width="2.4" stroke-linecap="round"/>
                <path class="laugh-spark-r" transform="translate(72 -106)" d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z" fill="#E0BA4B"/>
              </g>

              <g id="${p}AccentCelebrate" opacity="0">
                <path class="celeb-star-1" transform="translate(-86 -96)" d="M0 -11L2.6 -2.6L11 0L2.6 2.6L0 11L-2.6 2.6L-11 0L-2.6 -2.6Z" fill="#DFB84C"/>
                <path class="celeb-star-2" transform="translate(86 -104)" d="M0 -13L3.1 -3.1L13 0L3.1 3.1L0 13L-3.1 3.1L-13 0L-3.1 -3.1Z" fill="#E8C25B"/>
                <path class="celeb-star-3" transform="translate(-96 -42)" d="M0 -8L1.9 -1.9L8 0L1.9 1.9L0 8L-1.9 1.9L-8 0L-1.9 -1.9Z" fill="#C59B27"/>
                <path class="celeb-star-4" transform="translate(94 -46)" d="M0 -9L2.2 -2.2L9 0L2.2 2.2L0 9L-2.2 2.2L-9 0L-2.2 -2.2Z" fill="#DFB84C"/>
              </g>
            </g>
          </g>

          <g id="${p}ArmR" transform="translate(146 220)">
            <g id="${p}ArmRForeOutline" transform="translate(0 58)">
              <path d="M-15 -2C-16.2 10 -15 26 -11.4 56C-11 59.5 -6.2 61.5 0 61.5C6.2 61.5 11 59.5 11.4 56C15 26 16.2 10 15 -2C14 -10 8.5 -13 0 -13C-8.5 -13 -14 -10 -15 -2Z"
                    fill="#3A2018"/>
            </g>
            <path d="M-14.2 -2C-15.6 11 -14.2 35 -12.6 55.5C-12.2 59 -6.8 61.5 0 61.5C6.8 61.5 12.2 59 12.6 55.5C14.2 35 15.6 11 14.2 -2C13.2 -9 8 -11.8 0 -11.8C-8 -11.8 -13.2 -9 -14.2 -2Z"
                  fill="url(#${p}SleeveGrad)"/>
            <path d="M-9.5 14C-8.5 25 -8 37 -8.5 47" fill="none" stroke="#B84942" stroke-width="1.4" stroke-linecap="round" opacity="0.3"/>
            <g id="${p}ArmRForeFill" transform="translate(0 58)">
              <path d="M-12.8 -2C-13.8 10 -12.6 26 -9.3 55.6C-9 58.2 -5.2 59.6 0 59.6C5.2 59.6 9 58.2 9.3 55.6C12.6 26 13.8 10 12.8 -2C12 -8.2 7.2 -10.8 0 -10.8C-7.2 -10.8 -12 -8.2 -12.8 -2Z"
                    fill="url(#${p}SleeveForeGrad)"/>
              <path d="M-6.4 7C-7.2 21 -6.2 35 -5 46.5" fill="none" stroke="#BA4943" stroke-width="1.5" stroke-linecap="round" opacity="0.32"/>
              <path d="M-9.5 4.2Q-3 7.6 3 4.8" fill="none" stroke="#4D0E0E" stroke-width="1.15" stroke-linecap="round" opacity="0.42"/>
              <path d="M-9.6 50.6Q0 53.6 9.6 50.6" fill="none" stroke="#DDB84C" stroke-width="1.85" stroke-linecap="round"/>
              <path d="M-9.9 46Q0 49 9.9 46" fill="none" stroke="#EBC96B" stroke-width="0.9" stroke-dasharray="2.1 2.1" opacity="0.9"/>
              <g id="${p}HandR" transform="translate(0 58)">
                ${buildRightHands(p)}
                <g id="${p}AccentHint" opacity="0" transform="translate(4.5 -57)">
                  <path d="M0 -10L2.3 -2.3L10 0L2.3 2.3L0 10L-2.3 2.3L-10 0L-2.3 -2.3Z" fill="#DFB84C"/>
                  <circle cx="0" cy="0" r="13" fill="none" stroke="#C59B27" stroke-width="1.25" opacity="0.52"/>
                </g>
              </g>
            </g>
          </g>

          <g id="${p}ArmL" transform="translate(274 220)">
            <g id="${p}ArmLForeOutline" transform="translate(0 58)">
              <path d="M-15 -2C-16.2 10 -15 26 -11.4 56C-11 59.5 -6.2 61.5 0 61.5C6.2 61.5 11 59.5 11.4 56C15 26 16.2 10 15 -2C14 -10 8.5 -13 0 -13C-8.5 -13 -14 -10 -15 -2Z"
                    fill="#3A2018"/>
            </g>
            <path d="M-14.2 -2C-15.6 11 -14.2 35 -12.6 55.5C-12.2 59 -6.8 61.5 0 61.5C6.8 61.5 12.2 59 12.6 55.5C14.2 35 15.6 11 14.2 -2C13.2 -9 8 -11.8 0 -11.8C-8 -11.8 -13.2 -9 -14.2 -2Z"
                  fill="url(#${p}SleeveGrad)"/>
            <path d="M9.5 15C8.5 27 8 37 8.5 47" fill="none" stroke="#4D0E0E" stroke-width="1.4" stroke-linecap="round" opacity="0.32"/>
            <g id="${p}ArmLForeFill" transform="translate(0 58)">
              <path d="M-12.8 -2C-13.8 10 -12.6 26 -9.3 55.6C-9 58.2 -5.2 59.6 0 59.6C5.2 59.6 9 58.2 9.3 55.6C12.6 26 13.8 10 12.8 -2C12 -8.2 7.2 -10.8 0 -10.8C-7.2 -10.8 -12 -8.2 -12.8 -2Z"
                    fill="url(#${p}SleeveForeGrad)"/>
              <path d="M6.4 7C7.2 21 6.2 35 5 46.5" fill="none" stroke="#490D0D" stroke-width="1.5" stroke-linecap="round" opacity="0.32"/>
              <path d="M-3 4.8Q3 7.6 9.5 4.2" fill="none" stroke="#4D0E0E" stroke-width="1.15" stroke-linecap="round" opacity="0.42"/>
              <path d="M-9.6 50.6Q0 53.6 9.6 50.6" fill="none" stroke="#DDB84C" stroke-width="1.85" stroke-linecap="round"/>
              <path d="M-9.9 46Q0 49 9.9 46" fill="none" stroke="#EBC96B" stroke-width="0.9" stroke-dasharray="2.1 2.1" opacity="0.9"/>
              <g id="${p}HandL" transform="translate(0 58)">
                <g id="${p}HandLanternPivot" transform="translate(0 19)">
                  <g id="${p}HandLantern">
                    ${buildLanternShape(p)}
                  </g>
                </g>
                ${buildLeftHands(p)}
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>`;
}

