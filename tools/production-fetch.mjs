// One production request for the post-deploy checks (tools/seo-qa.mjs --production, tools/indexability-check.mjs).
// A single 5xx from GitHub Pages or a dropped connection turned two good deploys red on 2026-12-17, so those two cases
// (and only those) are asked again. Any other answer, such as 404 or a redirect, is returned at once and still fails the check.
export async function fetchWithRetry(url, options = {}, { fetchImpl = fetch, delaysMs = [2_000, 5_000, 10_000], wait = (ms) => new Promise((done) => setTimeout(done, ms)) } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    const last = attempt >= delaysMs.length;
    try {
      // options may be a function, so that each attempt gets its own timeout signal.
      const response = await fetchImpl(url, typeof options === "function" ? options() : options);
      if (response.status < 500 || last) return response;
    } catch (error) {
      if (last) throw error;
    }
    await wait(delaysMs[attempt]);
  }
}
