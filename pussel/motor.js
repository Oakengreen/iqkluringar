// Pusselmotor: räknar ut hur varje del står för en given vevvinkel. Ingen grafik här.
// Koordinater: x åt höger, y uppåt. Vinklar moturs i radianer. Medurs = negativ vinkel.
// Fungerar både i webbläsaren (window.Motor) och i node (module.exports) för kontroller.
(function (root) {
  const TAU = Math.PI * 2;
  const rad = g => g * Math.PI / 180;

  function bygg(spec) {
    const m = spec.modul || 0.14;
    const delar = spec.delar.map(d => Object.assign({}, d));
    const id = {};
    delar.forEach(d => { id[d.id] = d; });
    // geometri som inte beror på vinkeln
    for (const d of delar) {
      const rot = ['kugg', 'trissa', 'trumma', 'kam'].includes(d.typ);
      if (d.typ === 'kugg') d.r = m * d.z / 2;
      d.lager = d.lager || 0;
      if (!rot) continue;
      const k = d.driv;
      if (!k) { d.c = d.c || [0, 0]; continue; }
      const p = id[k.fran];
      if (k.satt === 'ingrepp') {
        const v = rad(k.vinkel);
        d.c = [p.c[0] + (p.r + d.r) * Math.cos(v), p.c[1] + (p.r + d.r) * Math.sin(v)];
        d.lager = d.lager || p.lager;
      } else if (k.satt === 'axel') {
        d.c = p.c.slice();
      }
    }
    const motor = { spec, delar, id, m };
    motor.ang0 = {};
    const L0 = las(motor, 0, true);
    for (const d of delar) if (L0[d.id] && L0[d.id].ang !== undefined) motor.ang0[d.id] = L0[d.id].ang;
    return motor;
  }

  function skarning(p0, r0, p1, r1, gren) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy);
    if (d > r0 + r1 || d < Math.abs(r0 - r1)) return null;
    const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d), h = Math.sqrt(Math.max(r0 * r0 - a * a, 0));
    const mx = p0[0] + a * dx / d, my = p0[1] + a * dy / d;
    const l1 = [mx + h * dy / d, my - h * dx / d], l2 = [mx - h * dy / d, my + h * dx / d];
    return gren === 'over' ? (l1[1] > l2[1] ? l1 : l2) : (l1[1] < l2[1] ? l1 : l2);
  }

  // Läge för alla delar vid vevvinkel phi.
  function las(motor, phi, forsta) {
    const L = {};
    const ang0 = forsta ? {} : motor.ang0;
    const vridning = idn => L[idn].ang - (forsta ? L[idn].ang : ang0[idn]);  // hur långt delen vridits sedan start
    for (const d of motor.delar) {
      const k = d.driv;
      switch (d.typ) {
        case 'kugg': case 'trissa': case 'trumma': case 'kam': {
          let a;
          if (!k) a = phi;
          else {
            const p = motor.id[k.fran], pa = L[k.fran].ang;
            if (k.satt === 'ingrepp') {
              const v = rad(k.vinkel);
              a = v + Math.PI - Math.PI / d.z + (v - pa) * p.z / d.z;
            } else if (k.satt === 'axel') a = pa + rad(k.fas || 0);
            else if (k.satt === 'rem') a = (pa - (forsta ? pa : ang0[k.fran])) * p.r / d.r + (forsta ? 0 : ang0[d.id]);
            else if (k.satt === 'korsrem') a = -(pa - (forsta ? pa : ang0[k.fran])) * p.r / d.r + (forsta ? 0 : ang0[d.id]);
          }
          L[d.id] = { ang: a };
          break;
        }
        case 'vevstake': {   // tapp på roterande del -> stake -> kolv på en rak linje
          const p = motor.id[k.fran], v = rad(d.tappVinkel) + (forsta ? 0 : vridning(k.fran));
          const P = [p.c[0] + d.tappR * Math.cos(v), p.c[1] + d.tappR * Math.sin(v)];
          let S;
          if (d.axel === 'y') { const dx = d.linje - P[0]; S = [d.linje, P[1] + d.sida * Math.sqrt(d.stake * d.stake - dx * dx)]; }
          else { const dy = d.linje - P[1]; S = [P[0] + d.sida * Math.sqrt(d.stake * d.stake - dy * dy), d.linje]; }
          L[d.id] = { P, S, ok: isFinite(S[0]) && isFinite(S[1]) };
          break;
        }
        case 'vipparm': {    // tapp -> stake1 -> vipparm runt fast led -> stake2 -> kolv (lodrät)
          const p = motor.id[k.fran], v = rad(d.tappVinkel) + (forsta ? 0 : vridning(k.fran));
          const P = [p.c[0] + d.tappR * Math.cos(v), p.c[1] + d.tappR * Math.sin(v)];
          const R = skarning(P, d.stake1, d.led, d.armIn, d.gren || 'under');
          if (!R) { L[d.id] = { ok: false }; break; }
          const vipp = Math.atan2(R[1] - d.led[1], R[0] - d.led[0]);
          const Q = [d.led[0] - d.armUt * Math.cos(vipp), d.led[1] - d.armUt * Math.sin(vipp)];
          const dx = d.kolvX - Q[0];
          const S = [d.kolvX, Q[1] + Math.sqrt(d.stake2 * d.stake2 - dx * dx)];
          L[d.id] = { P, R, Q, S, vipp, ok: isFinite(S[1]) };
          break;
        }
        case 'kuggstang': {  // kuggstång över/under ett kugghjul
          const p = motor.id[k.fran], dv = forsta ? 0 : vridning(k.fran);
          const tecken = d.sida === 'over' ? -1 : 1;
          const y = p.c[1] + (d.sida === 'over' ? p.r : -p.r);
          L[d.id] = { x: p.c[0] + tecken * p.r * dv, y, ok: true };
          break;
        }
        case 'vikt': {       // rep från trummans vänstra/högra sida ned till en vikt
          const p = motor.id[k.fran], dv = forsta ? 0 : vridning(k.fran);
          const x = p.c[0] + (d.sida === 'hoger' ? p.r : -p.r);
          const y = p.c[1] - d.langd + (d.sida === 'hoger' ? p.r * dv : -p.r * dv);
          L[d.id] = { x, y, topp: p.c[1], ok: y < p.c[1] - 0.4 };
          break;
        }
        case 'foljare': {    // platt följare ovanpå en excenterkam
          const p = motor.id[k.fran], th = rad(p.excVinkel) + (forsta ? 0 : vridning(k.fran));
          L[d.id] = { x: p.c[0], y: p.c[1] + p.e * Math.sin(th) + p.rk, th, ok: true };
          break;
        }
      }
    }
    return L;
  }

  // Mätvärde som frågan gäller
  function matt(motor, L, fraga) {
    const d = motor.id[fraga.del], l = L[fraga.del];
    if (fraga.typ === 'rotation' || fraga.typ === 'varv') return l.ang;
    if (d.typ === 'vevstake' || d.typ === 'vipparm') return fraga.typ === 'sida' ? l.S[0] : l.S[1];
    if (d.typ === 'kuggstang') return l.x;
    return l.y;
  }

  function svar(motor) {
    const f = motor.spec.fraga, dphi = -0.01;          // vevas medurs
    const a = matt(motor, las(motor, 0), f), b = matt(motor, las(motor, dphi), f);
    const d = b - a;
    if (f.typ === 'rotation') return d < 0 ? 'medurs' : 'moturs';
    if (f.typ === 'hojd') return d > 0 ? 'upp' : 'ner';
    if (f.typ === 'sida') return d > 0 ? 'hoger' : 'vanster';
    if (f.typ === 'varv') return String(Math.round(Math.abs(d / dphi) * 100) / 100);
  }

  // Förklaring steg för steg, räknad från rörelsen (inte handskriven)
  function forklaring(motor) {
    const L0 = las(motor, 0), L1 = las(motor, -0.01);
    const varv = (id) => (L1[id].ang - L0[id].ang) < 0 ? 'clockwise' : 'counterclockwise';
    const hall = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 'up' : 'down') : (dx > 0 ? 'right' : 'left'); };
    const fart = (id) => { const f = Math.abs((L1[id].ang - L0[id].ang) / 0.01); return Math.abs(f - 1) < 1e-6 ? '' : ` – ${f > 1 ? fmt(f) + '× as fast as' : '1/' + fmt(1 / f) + ' the speed of'} the crank`; };
    const fmt = x => (Math.round(x * 100) / 100).toString();
    const steg = [];
    for (const d of motor.delar) {
      const k = d.driv, n = d.namn || d.id, pn = k ? (motor.id[k.fran].namn || k.fran) : '';
      switch (d.typ) {
        case 'kugg': case 'trissa': case 'trumma': case 'kam':
          if (!k) steg.push([d.id, `You turn ${n}`, 'clockwise']);
          else if (k.satt === 'ingrepp') steg.push([d.id, `${cap(n)} meshes with ${pn} and turns the other way${fart(d.id)}`, varv(d.id)]);
          else if (k.satt === 'axel') steg.push([d.id, `${cap(n)} sits on the same axle as ${pn} – same direction`, varv(d.id)]);
          else if (k.satt === 'rem') steg.push([d.id, `Open belt: ${n} turns the same way as ${pn}`, varv(d.id)]);
          else if (k.satt === 'korsrem') steg.push([d.id, `Crossed belt: ${n} turns the opposite way to ${pn}`, varv(d.id)]);
          break;
        case 'vevstake':
          steg.push([d.id, `The pin on ${pn} moves the connecting rod – ${n} moves`, hall(L0[d.id].S, L1[d.id].S)]);
          break;
        case 'vipparm':
          steg.push([d.id, `The pin on ${pn} pulls the connecting rod`, hall(L0[d.id].P, L1[d.id].P)]);
          steg.push([d.id, 'The inner end of the rocker moves', hall(L0[d.id].R, L1[d.id].R)]);
          steg.push([d.id, 'The outer end moves the opposite way, like a seesaw', hall(L0[d.id].Q, L1[d.id].Q)]);
          steg.push([d.id, `${cap(n)} moves`, hall(L0[d.id].S, L1[d.id].S)]);
          break;
        case 'kuggstang':
          steg.push([d.id, `${cap(n)} sits ${d.sida === 'over' ? 'on top of' : 'under'} ${pn} and follows its teeth`, L1[d.id].x > L0[d.id].x ? 'right' : 'left']);
          break;
        case 'vikt': {
          const upp = L1[d.id].y > L0[d.id].y;
          steg.push([d.id, `The rope ${upp ? 'winds onto' : 'unwinds from'} ${pn} – ${n} moves`, upp ? 'up' : 'down']);
          break;
        }
        case 'foljare': {
          const upp = L1[d.id].y > L0[d.id].y;
          steg.push([d.id, `The ${upp ? 'high' : 'low'} side of the cam turns towards ${n} – it moves`, upp ? 'up' : 'down']);
          break;
        }
      }
    }
    return steg;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // Kontroll: låser sig mekanismen inom spelvinkeln?
  function kontroll(motor) {
    const max = motor.spec.spelVarv * TAU;
    for (let i = 0; i <= 400; i++) {
      const L = las(motor, -max * i / 400);
      for (const d of motor.delar) if (L[d.id] && L[d.id].ok === false) return `låser vid ${(i / 400 * motor.spec.spelVarv).toFixed(2)} varv (${d.id})`;
    }
    return 'ok';
  }

  const api = { bygg, las, svar, forklaring, kontroll, rad };
  if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(this);
