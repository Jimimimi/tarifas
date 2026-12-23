// Lines that a live voice has read before. The same questions and turns come again and again, and each reading costs money:
// the latest ones stay in memory until the next update, and are played again.
const ROOM = 64e6; // letters of base64: about two hundred lines

export class Again {
  private kept = new Map<string, string[]>();
  private size = 0;
  constructor(private room = ROOM) {}
  get(key: string) {
    const had = this.kept.get(key);
    if (had) this.kept.delete(key), this.kept.set(key, had); // the ones in use stay longest
    return had;
  }
  put(key: string, sound: string[]) {
    if (!sound.length || this.kept.has(key)) return;
    this.kept.set(key, sound);
    this.size += length(sound);
    for (const [k, s] of this.kept) {
      if (this.size <= this.room) break;
      this.kept.delete(k);
      this.size -= length(s);
    }
  }
}
const length = (sound: string[]) => sound.reduce((n, s) => n + s.length, 0);
