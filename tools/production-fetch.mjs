// One production request for the post-deploy checks (tools/seo-qa.mjs --production, tools/indexability-check.mjs).
// A single 5xx from GitHub Pages or a dropped connection turned two good deploys red on 2026-12-17, so those two cases
// (and only those) are asked again, and each retry is logged. Once GIVE_UP_AFTER URLs have stayed down through every retry it is an
// outage, not a blip: later URLs are asked once, so the check fails quickly. Any other answer, such as 404 or a redirect, is returned at once and still fails the check.
const GIVE_UP_AFTER = 3;
const runState = { exhausted: 0 };

export async function fetchWithRetry(url, options = {}, { fetchImpl = fetch, state = runState, log = console.log, delaysMs = [2_000, 5_000, 10_000], wait = (ms) => new Promise((done) => setTimeout(done, ms)) } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    const last = attempt >= delaysMs.length || state.exhausted >= GIVE_UP_AFTER;
    let problem;
    try {
      // options may be a function, so that each attempt gets its own timeout signal.
      const response = await fetchImpl(url, typeof options === "function" ? options() : options);
      if (response.status < 500) return response;
      if (last) {
        state.exhausted += 1;
        return response;
      }
      problem = `HTTP ${response.status}`;
    } catch (error) {
      if (last) {
        state.exhausted += 1;
        throw error;
      }
      problem = error.message;
    }
    log(`Retrying ${url} in ${delaysMs[attempt] / 1000} s: ${problem}`);
    await wait(delaysMs[attempt]);
  }
}
