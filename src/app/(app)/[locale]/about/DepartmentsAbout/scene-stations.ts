/**
 * The scene beside the divisions on the About page: the car drawn as lines (like the landing page), with
 * one "station" per division. Scrolling from one division to the next moves the camera to the next station
 * while that division's surroundings draw themselves in (and the previous ones go):
 * 0 Mechanical – the car on a race track, 1 Electrical – lidar points that make a track of cones,
 * 2 Operations – the car on a stage with fireworks behind it.
 *
 * Shared by the live drawing (division-scene-3d.tsx, local site only) and the recordings played on the site
 * (division-scene-video.tsx): the stations' cameras, the clips between them and the order they play in.
 */

export interface Station {
  /** Camera angle around the car in degrees: 0 = from the right side, 90 = from the front. */
  azimuth: number;
  /** Camera angle above the ground in degrees. */
  elevation: number;
  /** Distance as a multiple of what fits the whole car (more = further, more of the surroundings). */
  fit: number;
  /** Field of view in degrees. */
  fov: number;
  /** Move the car on screen, as a fraction of the frame: + right, + down. */
  shift: [number, number];
  /** Front wheels turned, in degrees: + to the left, - to the right. */
  steer: number;
}

export const STATIONS: readonly Station[] = [
  { azimuth: 40, elevation: 24, fit: 1.1, fov: 24, shift: [0, 0.04], steer: 0 },
  {
    azimuth: 215,
    elevation: 30,
    fit: 1.55,
    fov: 24,
    shift: [0.21, 0.15],
    steer: -12,
  },
  { azimuth: 70, elevation: 9, fit: 1.15, fov: 24, shift: [0, 0.14], steer: 0 },
];

/** A clip: the car and the first station drawing in (from null), or the move from one station to the next. */
export interface Clip {
  from: number | null;
  to: number;
}

/** Seconds, as the site plays them. */
export const INTRO_SECONDS = 3.4;
export const MOVE_SECONDS = 2.6;

export const clipSeconds = (clip: Clip) =>
  clip.from === null ? INTRO_SECONDS : MOVE_SECONDS;

/** File name of a clip's recording: "intro-0", "0-1", "1-0" and so on. */
export const clipName = (clip: Clip) =>
  clip.from === null
    ? `intro-${String(clip.to)}`
    : `${String(clip.from)}-${String(clip.to)}`;

/**
 * Every clip the site can play: an entrance for each station, the moves between neighbours, and direct moves
 * between Mechanical and Operations both ways (scrolling quickly through Electrical, without stopping there).
 */
export const ALL_CLIPS: readonly Clip[] = [
  { from: null, to: 0 },
  { from: null, to: 1 },
  { from: null, to: 2 },
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 1 },
  { from: 1, to: 0 },
  { from: 0, to: 2 },
  { from: 2, to: 0 },
];

/** The move from one station to another, if there is a clip of it. */
const moveBetween = (from: number, to: number) =>
  ALL_CLIPS.find((clip) => clip.from === from && clip.to === to);

/**
 * Before a move that a direct move could replace (into Electrical from either end, when the reader may be
 * scrolling on through it), the scene waits this long to see where the reader stops.
 */
export const SETTLE_SECONDS = 0.5;

/**
 * A move that began less than this long ago can still turn into another move from the same station: the
 * camera has hardly moved yet and the new surroundings have not started to draw (they start at 35%).
 */
export const SWITCH_SECONDS = 0.4;

/**
 * Which clip plays next. The page says which division is being read (the target); the clips play one after
 * another until the scene stands at the target: straight there if there is a clip of that move, otherwise one
 * station at a time. A clip is not cut short: a change of target while one plays waits for its end, unless the
 * clip has only just begun (SWITCH_SECONDS) and there is a clip from the same station to the new target.
 * play: start a clip, `offset` seconds in (0, or later when one move turns into another).
 */
export class StationSequencer {
  /** The station the scene stands at; null before the entrance. */
  current: number | null = null;
  private target = 0;
  private started = false;
  private playing: Clip | null = null;
  private playingSince = 0;
  private settling: ReturnType<typeof setTimeout> | null = null;
  private waited = false;

  constructor(
    private readonly play: (clip: Clip, offset: number) => void,
    private readonly now = () => performance.now(),
  ) {}

  /** The division being read. */
  setTarget(station: number) {
    this.target = station;
    const playing = this.playing;
    if (playing !== null && playing.from !== null && playing.to !== station) {
      const elapsed = (this.now() - this.playingSince) / 1000;
      const instead = moveBetween(playing.from, station);
      if (instead !== undefined && elapsed < SWITCH_SECONDS) {
        this.playing = instead;
        this.play(instead, elapsed);
        return;
      }
    }
    this.next();
  }

  /** The scene is going away: no clip starts later. */
  stop() {
    if (this.settling !== null) {
      clearTimeout(this.settling);
      this.settling = null;
    }
    this.started = false;
  }

  /** The scene came on screen: the entrance may play. */
  start() {
    this.started = true;
    this.next();
  }

  /** The clip that was playing reached its end. */
  ended() {
    if (this.playing === null) {
      return;
    }
    this.current = this.playing.to;
    this.playing = null;
    this.next();
  }

  get busy() {
    return this.playing !== null;
  }

  private next() {
    if (!this.started || this.playing !== null || this.settling !== null) {
      return;
    }
    const current = this.current;
    const target = this.target;
    if (current === null) {
      this.begin({ from: null, to: target });
      return;
    }
    if (current === target) {
      this.waited = false;
      return;
    }
    const step = target > current ? 1 : -1;
    // there is a move further on the same way (straight past Electrical, when Electrical is the target): wait
    // a moment once, the reader may be going there
    const further = ALL_CLIPS.some(
      (clip) => clip.from === current && (clip.to - target) * step > 0,
    );
    if (further && !this.waited) {
      this.waited = true;
      this.settling = setTimeout(() => {
        this.settling = null;
        this.next();
      }, SETTLE_SECONDS * 1000);
      return;
    }
    this.waited = false;
    this.begin(
      moveBetween(current, target) ?? { from: current, to: current + step },
    );
  }

  private begin(clip: Clip) {
    this.playing = clip;
    this.playingSince = this.now();
    this.play(clip, 0);
  }
}
