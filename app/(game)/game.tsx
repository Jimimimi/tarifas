'use client';
import { useEffect } from 'react';

/** Starts the game in the page's own canvas. It is plain JavaScript and runs once; React only delivers the page. */
export function Game() {
  useEffect(() => void import('../../src/main.js'), []);
  return null;
}
