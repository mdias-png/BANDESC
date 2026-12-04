import { useMemo } from 'react';

const GRID_SIZE = 21;

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isFinderCell(row, col) {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= GRID_SIZE - 7;
  const inBottomLeft = row >= GRID_SIZE - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isFinderSeparator(row, col) {
  const sepTopLeft = (row === 7 && col <= 7) || (col === 7 && row <= 7);
  const sepTopRight =
    (row === 7 && col >= GRID_SIZE - 8) || (col === GRID_SIZE - 8 && row <= 7);
  const sepBottomLeft =
    (row === GRID_SIZE - 8 && col <= 7) || (col === 7 && row >= GRID_SIZE - 8);
  return sepTopLeft || sepTopRight || sepBottomLeft;
}

function finderPixel(localRow, localCol) {
  if (localRow === 0 || localRow === 6 || localCol === 0 || localCol === 6) return true;
  if (localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4) return true;
  return false;
}

function buildMatrix(value) {
  const seed = hashString(String(value || 'BANESC'));
  const cells = [];

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      let dark = false;

      if (row < 7 && col < 7) {
        dark = finderPixel(row, col);
      } else if (row < 7 && col >= GRID_SIZE - 7) {
        dark = finderPixel(row, col - (GRID_SIZE - 7));
      } else if (row >= GRID_SIZE - 7 && col < 7) {
        dark = finderPixel(row - (GRID_SIZE - 7), col);
      } else if (isFinderSeparator(row, col)) {
        dark = false;
      } else if (row === 6 || col === 6) {
        dark = (row + col) % 2 === 0;
      } else if (!isFinderCell(row, col)) {
        const mix = hashString(`${seed}:${row}:${col}:${value}`);
        dark = (mix & 1) === 1;
      }

      if (dark) {
        cells.push({ row, col });
      }
    }
  }

  return cells;
}

export default function ReceiptQrCode({ value, size = 152, label = 'QR Code do comprovante' }) {
  const cells = useMemo(() => buildMatrix(value), [value]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${GRID_SIZE + 2} ${GRID_SIZE + 2}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={GRID_SIZE + 2} height={GRID_SIZE + 2} rx="1.5" fill="#ffffff" />
      {cells.map(({ row, col }) => (
        <rect
          key={`${row}-${col}`}
          x={col + 1}
          y={row + 1}
          width="1"
          height="1"
          fill="#102a20"
        />
      ))}
    </svg>
  );
}
