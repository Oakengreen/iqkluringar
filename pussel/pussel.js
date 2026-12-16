// The puzzles (UI text in English).
// Pusslen. Varje pussel är bara data: delar, hur de driver varandra och frågan.
// Svaret räknas ut av motorn – det skrivs aldrig in för hand.
// Vinklar i grader, moturs från höger. Veven vrids alltid MEDURS.
window.PUSSEL = [
  {
    nr: 1, titel: 'The Crank and the Piston', niva: 'Hard', modul: 2 * 1.2 / 18, spelVarv: 2,
    fraga: { typ: 'hojd', del: 'kolv', text: 'Which way does the piston at the top start to move?' },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 18, c: [-0.6, -4.3], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 12, driv: { fran: 'A', satt: 'ingrepp', vinkel: 60 } },
      { id: 'C', namn: 'gear C', typ: 'kugg', z: 18, driv: { fran: 'B', satt: 'ingrepp', vinkel: 120 } },
      { id: 'kolv', namn: 'the piston', typ: 'vipparm', driv: { fran: 'C' }, tappR: 0.8, tappVinkel: 200, stake1: 2.6,
        led: [0.95, 1.5141], armIn: 1.2, armUt: 1.4, stake2: 2.0, kolvX: -0.25, lager: 0.45 },
    ],
  },
  {
    nr: 2, titel: 'The Gear Chain', niva: 'Easy', spelVarv: 1.5,
    fraga: { typ: 'rotation', del: 'D', text: 'Which way does the top gear turn?' },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 16, c: [0, -3], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 10, driv: { fran: 'A', satt: 'ingrepp', vinkel: 65 } },
      { id: 'C', namn: 'gear C', typ: 'kugg', z: 14, driv: { fran: 'B', satt: 'ingrepp', vinkel: 115 } },
      { id: 'D', namn: 'gear D', typ: 'kugg', z: 12, driv: { fran: 'C', satt: 'ingrepp', vinkel: 65 }, mal: true },
    ],
  },
  {
    nr: 3, titel: 'The Winch', niva: 'Easy', spelVarv: 0.25,
    fraga: { typ: 'hojd', del: 'vikt', text: 'Does the weight go up or down?' },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 18, c: [-1.2, 0], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 10, driv: { fran: 'A', satt: 'ingrepp', vinkel: 20 } },
      { id: 'T', namn: 'the drum', typ: 'trumma', r: 1.0, driv: { fran: 'B', satt: 'axel' }, lager: 0.5 },
      { id: 'vikt', namn: 'the weight', typ: 'vikt', driv: { fran: 'T' }, sida: 'hoger', langd: 3.6, lager: 0.5 },
    ],
  },
  {
    nr: 4, titel: 'The Belt and the Rack', niva: 'Medium', spelVarv: 0.2,
    fraga: { typ: 'sida', del: 'stang', text: 'Which way does the rack at the top move?' },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 14, c: [-1.0, -2.2], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 12, driv: { fran: 'A', satt: 'ingrepp', vinkel: 0 } },
      { id: 'P1', namn: 'the lower pulley', typ: 'trissa', r: 0.8, driv: { fran: 'B', satt: 'axel' }, lager: 0.5 },
      { id: 'P2', namn: 'the upper pulley', typ: 'trissa', r: 0.8, c: [0.82, 2.0], lager: 0.5, driv: { fran: 'P1', satt: 'korsrem' } },
      { id: 'G', namn: 'gear G', typ: 'kugg', z: 18, driv: { fran: 'P2', satt: 'axel' }, lager: 0 },
      { id: 'stang', namn: 'the rack', typ: 'kuggstang', driv: { fran: 'G' }, sida: 'over', langd: 4.4 },
    ],
  },
  {
    nr: 5, titel: 'The Cam', niva: 'Medium', spelVarv: 1.5,
    fraga: { typ: 'hojd', del: 'F', text: 'Does the rod on top of the cam start to move up or down?' },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 16, c: [0, -2.2], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 10, driv: { fran: 'A', satt: 'ingrepp', vinkel: 90 } },
      { id: 'K', namn: 'the cam', typ: 'kam', e: 0.38, rk: 1.0, excVinkel: 150, driv: { fran: 'B', satt: 'axel' }, lager: 0.5 },
      { id: 'F', namn: 'the rod', typ: 'foljare', driv: { fran: 'K' }, lager: 0.5 },
    ],
  },
  {
    nr: 6, titel: 'The Gearbox', niva: 'Hard', spelVarv: 1,
    fraga: { typ: 'varv', del: 'D', text: 'How many turns does gear D make when you turn the crank once?', val: ['0.5', '1', '2', '4'] },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 24, c: [-1.3, -1.6], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 12, driv: { fran: 'A', satt: 'ingrepp', vinkel: 10 } },
      { id: 'C', namn: 'gear C', typ: 'kugg', z: 24, driv: { fran: 'B', satt: 'axel' }, lager: 1.1 },
      { id: 'D', namn: 'gear D', typ: 'kugg', z: 12, driv: { fran: 'C', satt: 'ingrepp', vinkel: 100 }, lager: 1.1, mal: true },
    ],
  },
  {
    nr: 7, titel: 'The Whole Machine', niva: 'Hard', spelVarv: 2,
    fraga: { typ: 'sida', del: 'kolv', text: 'Does the piston at the top start to move left or right?' },
    delar: [
      { id: 'A', namn: 'gear A', typ: 'kugg', z: 16, c: [-1.1, -3.6], vev: true },
      { id: 'B', namn: 'gear B', typ: 'kugg', z: 16, driv: { fran: 'A', satt: 'ingrepp', vinkel: 30 } },
      { id: 'C', namn: 'gear C', typ: 'kugg', z: 10, driv: { fran: 'B', satt: 'ingrepp', vinkel: 120 } },
      { id: 'P1', namn: 'the lower pulley', typ: 'trissa', r: 0.62, driv: { fran: 'C', satt: 'axel' }, lager: 0.55 },
      { id: 'P2', namn: 'the upper pulley', typ: 'trissa', r: 0.9, c: [0.5, 2.7], lager: 0.55, driv: { fran: 'P1', satt: 'rem' } },
      { id: 'kolv', namn: 'the piston', typ: 'vevstake', driv: { fran: 'P2' }, tappR: 0.6, tappVinkel: 60, stake: 2.3,
        axel: 'x', linje: 2.7, sida: -1, lager: 0.9 },
    ],
  },
];
