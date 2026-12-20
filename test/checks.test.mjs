import assert from "node:assert/strict";
import { test } from "node:test";
import { githubChecks, linkedinChecks, siteChecks, summary } from "../checks.mjs";
import { readGithub, readSite, render } from "../cli.mjs";

const NOW = Date.parse("2026-12-20T00:00:00Z");
const ok = (list) => Object.fromEntries(list.map((c) => [c.id, c.ok]));
const repo = (name, extra = {}) => ({ name, fork: false, archived: false, description: "does a thing", pushed_at: "2026-12-01T00:00:00Z", stargazers_count: 0, ...extra });
const long = "word ".repeat(90);

test("a full GitHub profile passes, an empty one fails with a fix for each", () => {
	const full = githubChecks({ user: { login: "jane", name: "Jane Doe", bio: "Backend", blog: "jane.dev" }, repos: [repo("a"), repo("b"), repo("c")], readmes: { a: long }, profileReadme: long }, NOW);
	assert.ok(full.every((c) => c.ok === true));
	const empty = githubChecks({ user: { login: "jane" }, repos: [], readmes: {}, profileReadme: null }, NOW);
	assert.ok(empty.every((c) => c.ok === false && c.fix && c.time));
});

test("forks, archived repos and the profile repo are not projects of your own", () => {
	const r = ok(githubChecks({ user: { login: "jane" }, repos: [repo("jane"), repo("x", { fork: true }), repo("y", { archived: true }), repo("a"), repo("b")], readmes: {}, profileReadme: null }, NOW));
	assert.equal(r["gh-repos"], false);
});

test("website: attributes in any order, accents in names, no name means not checked", () => {
	const html = `<title>Jan Husák</title><meta content='Backend engineer' name=description><meta property="og:image" content="/a.png"><a href="https://github.com/jan">x</a><a href="https://www.linkedin.com/in/jan">y</a>`;
	assert.deepEqual(ok(siteChecks({ url: "", html }, { name: "Jan Husak" })), { "site-title": true, "site-name": true, "site-links": true, "site-card": true });
	const bare = ok(siteChecks({ url: "", html: "<p>hi</p><script>var t='Doe'</script>" }, { name: "Jane Doe" }));
	assert.deepEqual(bare, { "site-title": false, "site-name": false, "site-links": false, "site-card": false });
	assert.equal(ok(siteChecks({ url: "", html }))["site-name"], null);
});

test("LinkedIn: a job title alone is not a headline, numbers need a unit", () => {
	const h = (x) => ok(linkedinChecks("", x))["li-headline"];
	assert.equal(h("Senior Software Engineer at Big Company"), false);
	assert.equal(h("Backend engineer, payments, 3M transactions a day"), true);
	assert.equal(h(""), null);
	assert.equal(ok(linkedinChecks("2019 2020 2021 12"))["li-numbers"], false);
	assert.equal(ok(linkedinChecks("cut cost by 30%, led 8 engineers, €2M budget"))["li-numbers"], true);
	assert.equal(ok(linkedinChecks("www.linkedin.com/in/jane"))["li-links"], false);
	assert.equal(ok(linkedinChecks("jane.dev"))["li-links"], true);
});

test("the list starts with the shortest fix and skips what was not looked at", () => {
	const s = summary([{ ok: false, time: "1 h" }, { ok: false, time: "5 min" }, { ok: null, time: "1 min" }, { ok: true, time: "1 min" }]);
	assert.deepEqual([s.visible, s.looked, s.fixes[0].time], [1, 3, "5 min"]);
});

test("reads GitHub and a site, and says plainly what went wrong", async () => {
	const answers = { "/users/jane": { login: "jane", name: "Jane" }, "/users/jane/repos": [repo("a")] };
	const fetcher = async (u) => {
		const path = new URL(u).pathname;
		if (answers[path]) return Response.json(answers[path]);
		return path.endsWith("/a/readme") ? new Response("hello") : new Response("", { status: 404 });
	};
	const gh = await readGithub("jane", fetcher, "");
	assert.deepEqual([gh.readmes, gh.profileReadme], [{ a: "hello" }, null]);
	assert.match(render(githubChecks(gh, NOW), false), /of 6 signals are visible/);
	await assert.rejects(readGithub("nobody", fetcher, ""), /no user "nobody"/);
	await assert.rejects(readGithub("../x", fetcher, ""), /not a GitHub user name/);
	await assert.rejects(readGithub("jane", async () => new Response("", { status: 403 }), ""), /hourly limit/);
	await assert.rejects(readSite("jane.dev", async () => new Response("", { status: 500 })), /answered 500/);
});
