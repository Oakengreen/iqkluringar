// Pusslen. Varje pussel är bara data: delar, hur de driver varandra och frågan.
// Svaret räknas ut av motorn – det skrivs aldrig in för hand.
// Vinklar i grader, moturs från höger. Veven vrids alltid MEDURS.
window.PUSSEL = [
  {
    nr: 1, titel: 'Veven och kolven', niva: 'Svår', modul: 2 * 1.2 / 18, spelVarv: 2,
    fraga: { typ: 'hojd', del: 'kolv', text: 'Åt vilket håll börjar kolven högst upp att röra sig?' },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 18, c: [-0.6, -4.3], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 12, driv: { fran: 'A', satt: 'ingrepp', vinkel: 60 } },
      { id: 'C', namn: 'hjul C', typ: 'kugg', z: 18, driv: { fran: 'B', satt: 'ingrepp', vinkel: 120 } },
      { id: 'kolv', namn: 'kolven', typ: 'vipparm', driv: { fran: 'C' }, tappR: 0.8, tappVinkel: 200, stake1: 2.6,
        led: [0.95, 1.5141], armIn: 1.2, armUt: 1.4, stake2: 2.0, kolvX: -0.25, lager: 0.45 },
    ],
  },
  {
    nr: 2, titel: 'Kugghjulskedjan', niva: 'Lätt', spelVarv: 1.5,
    fraga: { typ: 'rotation', del: 'D', text: 'Åt vilket håll snurrar det översta hjulet?' },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 16, c: [0, -3], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 10, driv: { fran: 'A', satt: 'ingrepp', vinkel: 65 } },
      { id: 'C', namn: 'hjul C', typ: 'kugg', z: 14, driv: { fran: 'B', satt: 'ingrepp', vinkel: 115 } },
      { id: 'D', namn: 'hjul D', typ: 'kugg', z: 12, driv: { fran: 'C', satt: 'ingrepp', vinkel: 65 }, mal: true },
    ],
  },
  {
    nr: 3, titel: 'Vinschen', niva: 'Lätt', spelVarv: 0.25,
    fraga: { typ: 'hojd', del: 'vikt', text: 'Går vikten upp eller ner?' },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 18, c: [-1.2, 0], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 10, driv: { fran: 'A', satt: 'ingrepp', vinkel: 20 } },
      { id: 'T', namn: 'trumman', typ: 'trumma', r: 1.0, driv: { fran: 'B', satt: 'axel' }, lager: 0.5 },
      { id: 'vikt', namn: 'vikten', typ: 'vikt', driv: { fran: 'T' }, sida: 'hoger', langd: 3.6, lager: 0.5 },
    ],
  },
  {
    nr: 4, titel: 'Remmen och kuggstången', niva: 'Medel', spelVarv: 0.6,
    fraga: { typ: 'sida', del: 'stang', text: 'Åt vilket håll går kuggstången högst upp?' },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 14, c: [-1.0, -2.2], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 12, driv: { fran: 'A', satt: 'ingrepp', vinkel: 0 } },
      { id: 'P1', namn: 'den nedre trissan', typ: 'trissa', r: 0.8, driv: { fran: 'B', satt: 'axel' }, lager: 0.5 },
      { id: 'P2', namn: 'den övre trissan', typ: 'trissa', r: 0.8, c: [0.82, 2.0], lager: 0.5, driv: { fran: 'P1', satt: 'korsrem' } },
      { id: 'G', namn: 'hjul G', typ: 'kugg', z: 18, driv: { fran: 'P2', satt: 'axel' }, lager: 0 },
      { id: 'stang', namn: 'kuggstången', typ: 'kuggstang', driv: { fran: 'G' }, sida: 'over', langd: 4.4 },
    ],
  },
  {
    nr: 5, titel: 'Kammen', niva: 'Medel', spelVarv: 1.5,
    fraga: { typ: 'hojd', del: 'F', text: 'Börjar stången ovanpå kammen att gå upp eller ner?' },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 16, c: [0, -2.2], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 10, driv: { fran: 'A', satt: 'ingrepp', vinkel: 90 } },
      { id: 'K', namn: 'kammen', typ: 'kam', e: 0.38, rk: 1.0, excVinkel: 150, driv: { fran: 'B', satt: 'axel' }, lager: 0.5 },
      { id: 'F', namn: 'stången', typ: 'foljare', driv: { fran: 'K' }, lager: 0.5 },
    ],
  },
  {
    nr: 6, titel: 'Växellådan', niva: 'Svår', spelVarv: 1,
    fraga: { typ: 'varv', del: 'D', text: 'Hur många varv snurrar hjul D när du vevar ett varv?', val: ['0.5', '1', '2', '4'] },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 24, c: [-1.3, -1.6], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 12, driv: { fran: 'A', satt: 'ingrepp', vinkel: 10 } },
      { id: 'C', namn: 'hjul C', typ: 'kugg', z: 24, driv: { fran: 'B', satt: 'axel' }, lager: 1.1 },
      { id: 'D', namn: 'hjul D', typ: 'kugg', z: 12, driv: { fran: 'C', satt: 'ingrepp', vinkel: 100 }, lager: 1.1, mal: true },
    ],
  },
  {
    nr: 7, titel: 'Hela maskinen', niva: 'Svår', spelVarv: 2,
    fraga: { typ: 'sida', del: 'kolv', text: 'Börjar kolven längst upp att gå åt vänster eller höger?' },
    delar: [
      { id: 'A', namn: 'hjul A', typ: 'kugg', z: 16, c: [-1.1, -3.6], vev: true },
      { id: 'B', namn: 'hjul B', typ: 'kugg', z: 16, driv: { fran: 'A', satt: 'ingrepp', vinkel: 30 } },
      { id: 'C', namn: 'hjul C', typ: 'kugg', z: 10, driv: { fran: 'B', satt: 'ingrepp', vinkel: 120 } },
      { id: 'P1', namn: 'den nedre trissan', typ: 'trissa', r: 0.62, driv: { fran: 'C', satt: 'axel' }, lager: 0.55 },
      { id: 'P2', namn: 'den övre trissan', typ: 'trissa', r: 0.9, c: [0.5, 2.7], lager: 0.55, driv: { fran: 'P1', satt: 'rem' } },
      { id: 'kolv', namn: 'kolven', typ: 'vevstake', driv: { fran: 'P2' }, tappR: 0.6, tappVinkel: 60, stake: 2.3,
        axel: 'x', linje: 2.7, sida: -1, lager: 0.9 },
    ],
  },
];
