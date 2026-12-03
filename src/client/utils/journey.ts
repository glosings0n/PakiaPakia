import { telemetry } from '@devvit/analytics/client/reddit';

/**
 * Devvit Journeys: tells Reddit how far the player is in today's bag, so the
 * Games tab can show "completed" and the streak, and the app's Analytics tab can
 * show where players stop. Every call is fire and forget: telemetry never
 * blocks or breaks the game.
 */

let queue: Promise<unknown> = Promise.resolve();
let started = false;
let lastProgress = -1;
let readySent = false;

/** Runs events one after another, so progress never arrives before the start. */
const enqueue = (label: string, run: () => Promise<unknown>) => {
  queue = queue.then(run).catch((error: unknown) => {
    console.warn(`Journey event "${label}" not sent`, error);
  });
};

const ensureStarted = async () => {
  if (started) return;
  const { journeyId } = await telemetry.startJourney();
  started = journeyId.length > 0;
};

export const journey = {
  /** The game is drawn and takes input. */
  ready: () => {
    if (readySent) return;
    readySent = true;
    enqueue('ready', () => telemetry.appReady());
  },

  /** Share of the receipt in the bag, from 0 to 1. The first call starts the journey. */
  progress: (fraction: number) => {
    const value = Math.max(0, Math.min(0.95, fraction));
    if (value === lastProgress) return;
    lastProgress = value;
    enqueue('progress', async () => {
      await ensureStarted();
      if (started) await telemetry.progress({ progress: value });
    });
  },

  /** The bag is solved. The score is the solve time in seconds. */
  complete: (timeMs: number) =>
    enqueue('complete', async () => {
      await ensureStarted();
      if (!started) return;
      await telemetry.endJourney({
        complete: true,
        game: { win: true, score: Math.round(timeMs / 1000) },
      });
      started = false;
    }),

  /** A community action (vote, receipt, share, join), counted in the Analytics tab. */
  action: (action: string, details?: string) =>
    enqueue(action, () =>
      telemetry.interaction(
        details ? { action, actionDetails: details } : { action }
      )
    ),
};
