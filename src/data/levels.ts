export type Direction = 'up' | 'down' | 'left' | 'right';
export type MirrorType = '/' | '\\';

export interface LevelData {
  id: number;
  cols: number;
  rows: number;
  emitter: { x: number; y: number; dir: Direction };
  target: { x: number; y: number };
  walls: { x: number; y: number }[];
  mirrors: { id: number; x: number; y: number; type: MirrorType }[];
  name: string;
}

export const levels: LevelData[] = [
  {
    id: 1,
    cols: 5,
    rows: 5,
    name: "First Link",
    emitter: { x: 0, y: 2, dir: 'right' },
    target: { x: 4, y: 1 },
    walls: [],
    mirrors: [
      { id: 1, x: 2, y: 2, type: '\\' },
      { id: 2, x: 2, y: 1, type: '\\' }
    ]
  },
  {
    id: 2,
    cols: 6,
    rows: 6,
    name: "The Blockade",
    emitter: { x: 1, y: 5, dir: 'up' },
    target: { x: 5, y: 1 },
    walls: [
      { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 3, y: 2 }, 
      { x: 3, y: 3 }
    ],
    mirrors: [
      { id: 1, x: 1, y: 4, type: '\\' },
      { id: 2, x: 4, y: 4, type: '\\' },
      { id: 3, x: 4, y: 1, type: '\\' }
    ]
  },
  {
    id: 3,
    cols: 7,
    rows: 7,
    name: "Optic Maze",
    emitter: { x: 0, y: 0, dir: 'down' },
    target: { x: 6, y: 6 },
    walls: [
      { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 },
      { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 4, y: 4 }
    ],
    mirrors: [
      { id: 1, x: 0, y: 5, type: '\\' },
      { id: 2, x: 3, y: 5, type: '\\' },
      { id: 3, x: 3, y: 1, type: '\\' },
      { id: 4, x: 6, y: 1, type: '\\' }
    ]
  },
  {
    id: 4,
    cols: 8,
    rows: 8,
    name: "Quantum Zigzag",
    emitter: { x: 0, y: 7, dir: 'up' },
    target: { x: 7, y: 0 },
    walls: [
      { x: 1, y: 6 }, { x: 3, y: 4 }, { x: 5, y: 2 }
    ],
    mirrors: [
      { id: 1, x: 0, y: 4, type: '\\' },
      { id: 2, x: 2, y: 4, type: '\\' },
      { id: 3, x: 2, y: 2, type: '\\' },
      { id: 4, x: 4, y: 2, type: '\\' },
      { id: 5, x: 4, y: 0, type: '\\' }
    ]
  },
  {
    id: 5,
    cols: 9,
    rows: 9,
    name: "Neural Core",
    emitter: { x: 4, y: 8, dir: 'up' },
    target: { x: 4, y: 4 },
    walls: [
      { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 },
      { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 },
      { x: 3, y: 4 }, { x: 5, y: 4 }
    ],
    // The target is completely surrounded! Wait! laser must enter through a specific point, or target must be exposed. Let's expose (4,4) from the top.
    // So wall at (4,3) is removed.
    // Laser comes from bottom (4,8) going UP. Blocked by (4,5).
    // Needs to go around.
    mirrors: [
      { id: 1, x: 4, y: 7, type: '\\' },
      { id: 2, x: 1, y: 7, type: '\\' },
      { id: 3, x: 1, y: 1, type: '\\' },
      { id: 4, x: 4, y: 1, type: '\\' }
    ]
  }
];

// Mutate Level 5 slightly to ensure it works
levels[4].walls = [
  // Box with only top open
  { x: 3, y: 4 }, { x: 5, y: 4 },
  { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 }
];
