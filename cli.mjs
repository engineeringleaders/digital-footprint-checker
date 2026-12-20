#!/usr/bin/env node
import { readFile, realpath } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { githubChecks, linkedinChecks, siteChecks, summary } from "./checks.mjs";

const FULL = "https://www.engineeringleaders.io/engineering-profile-strength/?utm_source=community&utm_medium=referral&utm_campaign=footprint-checker&utm_content=cli";
const HELP = `digital-footprint-checker: what a recruiter sees when they look you up

  --github <user>       your GitHub user name
  --site <url>          your website
  --linkedin <file>     text you copied from your own LinkedIn profile ("-" reads stdin)
  --headline <text>     your LinkedIn headline
  --name <full name>    your name, when GitHub does not have it
  --json                print JSON
  --help

Give at least one of --github, --site, --linkedin. Check your own profile only.
GITHUB_TOKEN is used when set (more requests per hour). Nothing is stored and nothing is sent to us.`;

class Problem extends Error {}

async function get(url, headers = {}, fetcher = fetch) {
	try {
		return await fetcher(url, { headers: { "user-agent": "digital-footprint-checker", ...headers }, signal: AbortSignal.timeout(15_000) });
	} catch {
		throw new Problem(`Could not open ${url}.`);
	}
}

export async function readGithub(login, fetcher = fetch, token = process.env.GITHUB_TOKEN) {
	if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(login)) throw new Problem(`"${login}" is not a GitHub user name.`);
	const auth = token ? { authorization: `Bearer ${token}` } : {};
	const api = (path, accept = "application/vnd.github+json") => get(`https://api.github.com/${path}`, { accept, ...auth }, fetcher);
	const need = async (path) => {
		const r = await api(path);
		if (r.status === 404) throw new Problem(`GitHub has no user "${login}".`);
		if (r.status === 403 || r.status === 429) throw new Problem("GitHub's hourly limit is used up. Wait an hour or set GITHUB_TOKEN.");
		if (!r.ok) throw new Problem(`GitHub answered ${r.status}.`);
		return r.json();
	};
	const user = await need(`users/${login}`);
	const repos = await need(`users/${login}/repos?per_page=100&sort=pushed`);
	const readme = async (repo) => {
		const r = await api(`repos/${login}/${repo}/readme`, "application/vnd.github.raw+json");
		return r.ok ? r.text() : null;
	};
	const top = repos.filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== login.toLowerCase()).sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at)).slice(0, 5);
	const readmes = Object.fromEntries(await Promise.all(top.map(async (r) => [r.name, await readme(r.name)])));
	return { user, repos, readmes, profileReadme: await readme(login) };
}

export async function readSite(input, fetcher = fetch) {
	let url;
	try {
		url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
	} catch {
		throw new Problem(`"${input}" is not a web address.`);
	}
	const r = await get(url.href, { accept: "text/html" }, fetcher);
	if (!r.ok) throw new Problem(`${url.href} answered ${r.status}.`);
	return { url: url.href, html: await r.text() };
}

export function render(checks, color) {
	const c = (n, s) => (color ? `\x1b[${n}m${s}\x1b[0m` : s);
	const s = summary(checks);
	const out = [`\n${c(1, `${s.visible} of ${s.looked} signals are visible`)}\n`];
	for (const area of [...new Set(checks.map((x) => x.area))]) {
		out.push(c(1, area));
		for (const x of checks.filter((y) => y.area === area)) out.push(`  ${x.ok === null ? c(2, "-") : x.ok ? c(32, "✓") : c(31, "✗")} ${x.title}  ${c(2, x.saw.replace(/\s+/g, " ").slice(0, 90))}`);
		out.push("");
	}
	if (s.fixes.length) out.push(c(1, "Fix first"), ...s.fixes.slice(0, 5).map((f, i) => `  ${i + 1}. ${f.area}: ${f.fix} ${c(2, `(${f.time})`)}`), "");
	out.push(c(2, "A signal is there or not. This says nothing about how good you are at your job."), c(2, `The full check also reads talks, podcasts, articles and 41 sites: ${FULL}`), "");
	return out.join("\n");
}

async function main() {
	let a;
	try {
		a = parseArgs({ options: { github: { type: "string" }, site: { type: "string" }, linkedin: { type: "string" }, headline: { type: "string" }, name: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" } } }).values;
	} catch (e) {
		throw new Problem(`${e.message}\n\n${HELP}`);
	}
	if (a.help || !(a.github || a.site || a.linkedin)) return console.log(HELP);
	const checks = [];
	const problems = [];
	const part = async (fn) => {
		try {
			await fn();
		} catch (e) {
			if (!(e instanceof Problem)) throw e;
			problems.push(e.message);
		}
	};
	let name = a.name;
	if (a.github) await part(async () => {
		const gh = await readGithub(a.github.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/[@/]/g, ""));
		name ??= gh.user.name ?? undefined;
		checks.push(...githubChecks(gh));
	});
	if (a.site) await part(async () => checks.push(...siteChecks(await readSite(a.site), { name })));
	if (a.linkedin) await part(async () => {
		let text;
		try {
			text = await readFile(a.linkedin === "-" ? 0 : a.linkedin, "utf8");
		} catch {
			throw new Problem(`Could not read ${a.linkedin}.`);
		}
		checks.push(...linkedinChecks(text, a.headline));
	});
	for (const p of problems) console.error(p);
	if (!checks.length) return void (process.exitCode = 1);
	const { visible, looked } = summary(checks);
	console.log(a.json ? JSON.stringify({ visible, looked, checks }, null, 2) : render(checks, process.stdout.isTTY && !process.env.NO_COLOR));
}

if (process.argv[1] && (await realpath(process.argv[1])) === fileURLToPath(import.meta.url))
	main().catch((e) => {
		console.error(e instanceof Problem ? e.message : e);
		process.exitCode = 1;
	});
