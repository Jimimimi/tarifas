// Paste-in test driver (dev only): follows nav.route to a target using the real keys and physics.
export function autopilot(dbg, target, max = 11) {
  const { car, nav, keys, traffic } = dbg;
  let route = null, idx = 0, stuck = 0, back = 0, jam = 0;
  const line = () => {
    const from = nav.nearest(car.x, car.z, 40, (e) => e.main);
    route = from && nav.route(from, car.h, target());
    if (!route) return [];
    const pts = [];
    route.legs.forEach((l, k) => {
      const off = (l.dir > 0 ? l.e.fwd : l.e.bwd).at(-1) ?? 0;
      const a = k ? 0 : l.dir > 0 ? from.s : l.e.len - from.s;
      const T = target(), b = k === route.legs.length - 1 ? (l.dir > 0 ? T.s : l.e.len - T.s) : l.e.len;
      for (let s = a; s < b; s += 2) {
        const [x, z, dx, dz] = nav.at(l.e, s, l.dir);
        pts.push([x - dz * off, z + dx * off]);
      }
    });
    return pts;
  };
  let pts = line();
  const step = () => {
    const set = (k, on) => (on ? keys.add(k) : keys.delete(k));
    let best = 1e9;
    for (let i = Math.max(0, idx - 3); i < Math.min(pts.length, idx + 25); i++) {
      const d = Math.hypot(pts[i][0] - car.x, pts[i][1] - car.z);
      if (d < best) (best = d), (idx = i);
    }
    if (best > 14) (pts = line()), (idx = 0);
    const v = Math.abs(car.v), aim = pts[Math.min(pts.length - 1, idx + 2 + Math.round(v * 0.45))];
    if (!aim) return;
    let a = Math.atan2(aim[1] - car.z, aim[0] - car.x) - car.h;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    const far = pts[Math.min(pts.length - 1, idx + 3 + Math.round(v * 1.1))];
    let b = Math.atan2(far[1] - car.z, far[0] - car.x) - car.h;
    b = Math.abs(Math.atan2(Math.sin(b), Math.cos(b)));
    const end = pts.length - idx < 4;
    let want = end ? 0 : Math.max(3.2, Math.min(max, 2 + (pts.length - idx) * 0.45) * (1 - Math.min(1, b * 1.3)));
    const c = Math.cos(car.h), s = Math.sin(car.h);
    for (const o of traffic.cars) {
      const dx = o.x - car.x, dz = o.z - car.z, u = dx * c + dz * s, w = -dx * s + dz * c;
      if (u > 0 && u < 7 + v * 1.6 && Math.abs(w) < 1.8) want = Math.min(want, Math.max(0, (u - 6.5) * 0.7));
    }
    // nose to nose with somebody: back off, like anyone would
    jam = v < 0.3 && !end ? jam + 1 : 0;
    if (jam > 260) (jam = 0), (back = 45);
    stuck = v < 0.3 && want > 1 ? stuck + 1 : 0;
    if (stuck > 40) (back = 30), (stuck = 0);
    if (back-- > 0) {
      set('KeyW', false), set('KeyS', true), set('KeyA', a > 0), set('KeyD', a < 0);
      return;
    }
    set('KeyD', a > 0.045);
    set('KeyA', a < -0.045);
    set('KeyW', car.v < want - 0.4);
    set('KeyS', car.v > want + 1.6 || (want === 0 && car.v > 0.3));
  };
  return { step, stop: () => keys.clear(), get left() { return (pts.length - idx) * 2; } };
}

/** Plays whole fares by itself and records what happened. */
export function playtest(dbg, max = 11) {
  const { fares, car, nav } = dbg;
  const log = [], say = fares.say.bind(fares);
  fares.say = (a, b, c) => (log.push(`${Math.round(fares.t)}s ${b}`), say(a, b, c));
  let mode = '', pilot = null, target = null;
  const nearest = () => [...fares.hail].sort((a, b) => Math.hypot(a.x - car.x, a.z - car.z) - Math.hypot(b.x - car.x, b.z - car.z))[0];
  let idle = 0;
  const step = () => {
    pilot?.step();
    // stopped on the wrong side of a wide road: let that one go
    idle = mode === 'seek' && Math.abs(car.v) < 0.3 ? idle + 1 : 0;
    if (idle > 240 && target?.p) (idle = 0), log.push(`${Math.round(fares.t)}s gave up on a passenger, ${Math.round(Math.hypot(target.p.x - car.x, target.p.z - car.z))} m away`), fares.drop(target.p);
    const want = fares.state === 'ride' ? 'ride' : fares.state === 'free' ? 'seek' : 'wait';
    const gone = mode === 'seek' && !fares.hail.includes(target?.p);
    if (want === mode && !gone) return;
    pilot?.stop();
    pilot = null;
    mode = want;
    if (want === 'seek') {
      const p = nearest();
      if (!p) return (mode = '');
      const h = nav.nearest(p.x, p.z, 30, (e) => e.main);
      target = { ...h, p };
    } else if (want === 'ride') target = fares.ride.dest;
    if (want !== 'wait') pilot = autopilot(dbg, () => target, max);
    log.push(`${Math.round(fares.t)}s -> ${want} ${want === 'ride' ? target.en + ' ' + Math.round(fares.ride.dist) + 'm' : ''}`);
  };
  return { log, step, stop: () => pilot?.stop(), status: () => ({ mode, state: fares.state, left: pilot?.left, v: +car.v.toFixed(1), ms: +dbg.stats.ms.toFixed(1), scale: +dbg.view.scale.toFixed(2), done: fares.done, money: fares.money, pos: [Math.round(car.x), Math.round(car.z)], fps: Math.round(1000 / dbg.stats.ms) }) };
}

/** Runs the game loop without drawing, as fast as the machine allows. */
export async function fastForward(dbg, pt, seconds, watch) {
  const render = dbg.view.render, t0 = performance.now();
  dbg.renderer.setAnimationLoop(null);
  dbg.view.render = () => {};
  let now = performance.now();
  try {
    for (let i = 0; i < seconds * 60; i++) {
      dbg.tick(1 / 60, (now += 1000 / 60));
      if (i % 3 === 0) pt?.step();
      watch?.(i / 60);
      if (i % 30 === 0) await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
      if (performance.now() - t0 > 22000) return `ran ${(i / 60).toFixed(0)} s of ${seconds}`;
    }
  } finally {
    dbg.view.render = render;
    dbg.renderer.setAnimationLoop(dbg.frame);
  }
  return `ran ${seconds} s in ${((performance.now() - t0) / 1000).toFixed(1)} s`;
}
