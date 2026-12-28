import assert from "node:assert/strict";
import { test } from "node:test";
import { journeyConfig } from "../../config/site";
import { buildJourney } from "../../lib/journey/build";

const job = (id: string, start: string, end: string | null) => ({ id, role: `Role ${id}`, company: "Company", startDate: new Date(start), endDate: end ? new Date(end) : null });
const past = (count: number) => Array.from({ length: count }, (_, index) => job(`p${index}`, `${2000 + index}-01-01`, `${2000 + index}-12-01`));
const ids = (stops: ReturnType<typeof buildJourney>) => stops.map((stop) => stop.jobs.map(({ id }) => id).join("+") || stop.kind);

test("no jobs, no stops", () => assert.deepEqual(buildJourney([]), []));

test("camps follow the start dates, whatever order the dashboard has", () => {
  assert.deepEqual(ids(buildJourney([job("now", "2025-01-01", null), ...past(3).reverse()])), ["p0", "p1", "p2", "now"]);
});

test("every current job stands on the summit, up to the limit", () => {
  const current = Array.from({ length: journeyConfig.maxSummitJobs + 1 }, (_, index) => job(`c${index}`, `2020-0${index + 1}-01`, null));
  const summit = buildJourney([...current, ...past(1)]).at(-1);
  assert.equal(summit?.jobs.length, journeyConfig.maxSummitJobs);
  assert.equal(summit?.more, 1);
  assert.match(summit?.jobs[0].period ?? "", /now$/);
});

test("without a current job the latest one takes the summit, once", () => {
  assert.deepEqual(ids(buildJourney(past(3))), ["p0", "p1", "p2"]);
  assert.doesNotMatch(buildJourney(past(3)).at(-1)?.jobs[0].period ?? "", /now/);
  assert.deepEqual(buildJourney(past(1)).map(({ kind }) => kind), ["summit"]);
});

test("the trail never gets more camps than fit, and no job is lost", () => {
  for (let count = 0; count <= 20; count++) {
    const stops = buildJourney([job("now", "2030-01-01", null), ...past(count)]);
    assert.ok(stops.length <= journeyConfig.maxCamps + 1);
    assert.equal(stops.reduce((sum, stop) => sum + stop.jobs.length + stop.more, 0), count + 1);
  }
});
