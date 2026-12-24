import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Cameras, CAMERAS, sides, sight } from './cameras.js';

const WALL = [-4, -10, -4, 10, 12]; // four metres behind a cab that looks east, twelve metres high
/** A cab at the origin, with these walls round it. */
function scene(walls = [], cars = []) {
  const car = { x: 0, z: 0, h: 0, v: 0, steer: 0, travel: 0, pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
  const city = { H: () => 0, stand: () => 0, rocks: null, around: () => [{ walls: { query: () => new Set(walls) } }] };
  const cams = new Cameras({ car, city, traffic: { cars }, trams: { solid: [] }, others: {}, fares: {} }), camera = new THREE.PerspectiveCamera(56, 1.6, 0.35, 1000);
  const at = (id, dt = 0.016, gaze = { yaw: 0, pitch: -0.06 }) => {
    cams.k = CAMERAS.findIndex((c) => c.id === id);
    cams.cab(true);
    return cams.place(camera, gaze, dt);
  };
  return { car, cams, camera, at };
}
const ahead = (camera) => camera.getWorldDirection(new THREE.Vector3());

test('a wall ends the view, unless one looks over it', () => {
  assert.equal(sight([0, 1, 0], [-8, 3, 0], [WALL]), 0.5);
  assert.equal(sight([0, 1, 0], [8, 3, 0], [WALL]), 1);
  assert.equal(sight([0, 1, 0], [-8, 30, 0], [WALL]), 1);
});
test('every camera sees the cab or the road ahead of it', () => {
  for (const { id } of CAMERAS.slice(1)) {
    const { camera, at } = scene();
    at(id);
    assert.ok(ahead(camera).x > 0.1, id);
    assert.ok([...camera.position, ...camera.quaternion].every(Number.isFinite), id);
  }
});
test('the camera behind stays on this side of a wall, and comes back slowly', () => {
  const walls = [WALL], { camera, at } = scene(walls);
  at('behind');
  assert.ok(camera.position.x > -4 && camera.position.x < -1, `at ${camera.position.x}`);
  walls.length = 0;
  at('behind');
  assert.ok(camera.position.x > -4.2);
  for (let i = 0; i < 300; i++) at('behind');
  assert.ok(camera.position.x < -6);
});
test('nor does it end up inside a bus', () => {
  const bus = { x: -9, z: 0, h: 0, len: 12, hw: 1.27 }, { camera, at } = scene([], [bus]);
  assert.equal(sides(bus, 3.5).length, 4);
  at('behind');
  assert.ok(camera.position.x > -3, `at ${camera.position.x}`);
});
test('the camera above moves over the street when a house is in the way', () => {
  const { camera, at } = scene([[-3, -10, -3, 10, 22]]);
  at('above');
  const free = scene();
  free.at('above');
  assert.ok(camera.position.x > free.camera.position.x);
});
test('only another camera or another place is a cut', () => {
  const { car, at } = scene();
  assert.equal(at('seat'), false);
  assert.equal(at('behind'), true);
  car.x = 0.5;
  assert.equal(at('behind'), false);
  car.x = 400;
  assert.equal(at('behind'), true);
  assert.equal(at('seat'), true);
});
test('in the menu one sits in the cab, whatever was chosen', () => {
  const { cams } = scene();
  cams.k = 1;
  assert.equal(cams.cab(false), null);
  assert.equal(cams.id, 'seat');
  assert.equal(cams.cab(true).taxi, true);
});
