/**
 * Local stand-in for `@devvit/analytics/client/reddit`, used only by `npm run dev:local`.
 * Journey events are printed in the browser console instead of reaching Reddit.
 */
let journeyId = '';
const ok = { receipt: { status: 'JOURNEY_RECEIPT_VALID', message: 'Local' } };
const log = (event: string, payload?: unknown) => {
  console.info(`[journey] ${event}`, payload ?? '');
  return Promise.resolve(ok);
};

export const telemetry = {
  appReady: () => log('appReady'),
  startJourney: () => {
    journeyId ||= `local_${Date.now()}`;
    return log('startJourney', journeyId).then(() => ({ ...ok, journeyId }));
  },
  progress: (input: { progress: number }) => log('progress', input),
  interaction: (input: { action: string; actionDetails?: string }) =>
    log('interaction', input),
  endJourney: (input?: unknown) => {
    journeyId = '';
    return log('endJourney', input);
  },
};
