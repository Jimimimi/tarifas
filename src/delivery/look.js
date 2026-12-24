// A scooter of the app, for whoever sees it from outside: our own camera (cab/cameras.js) and the other players (actors/others.js).
import * as THREE from 'three';
import { MOTO } from '../game/flow.js';

/** As actors/traffic.js draws it. An odd look is the one with a box on the back; nobody else in town has this colour. */
export const SCOOTER = { kind: MOTO, look: 1, taxi: false, len: 2, hw: 0.36, paint: new THREE.Color(0x9fd10a) };
