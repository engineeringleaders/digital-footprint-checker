// The checks. Each takes plain data and returns { ok: true | false | null, saw, fix, time }; null = could not look.
// No AI, no score model: a check is visible or not, and you can read the rule here.

const DAY = 86_400_000;
const words = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
const plain = (html) =>
	html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** gh = { user, repos, readmes: { repo: text|null }, profileReadme: text|null } */
export function githubChecks(gh, now = Date.now()) {
	const own = gh.repos.filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== gh.user.login.toLowerCase());
	const described = own.filter((r) => r.description);
	const good = Object.entries(gh.readmes).filter(([, t]) => t && words(t) >= 80);
	const pushed = Math.max(0, ...gh.repos.filter((r) => !r.fork).map((r) => Date.parse(r.pushed_at) || 0));
	const days = pushed ? Math.floor((now - pushed) / DAY) : null;
	return [
		{ id: "gh-name", area: "GitHub", title: "Your name and what you do", ok: Boolean(gh.user.name && gh.user.bio), saw: [gh.user.name, gh.user.bio].filter(Boolean).join(" · ") || "no name, no bio", fix: "Add your real name and one line: role, domain, what you build.", time: "5 min" },
		{ id: "gh-link", area: "GitHub", title: "A way out to your other pages", ok: Boolean(gh.user.blog), saw: gh.user.blog || "no link", fix: "Put your site or your LinkedIn in the website field.", time: "2 min" },
		{ id: "gh-readme", area: "GitHub", title: "A profile README", ok: Boolean(gh.profileReadme && words(gh.profileReadme) >= 20), saw: gh.profileReadme ? `${words(gh.profileReadme)} words` : "none", fix: `Create the repo ${gh.user.login}/${gh.user.login} with a README: who you are, two projects, how to reach you.`, time: "30 min" },
		{ id: "gh-repos", area: "GitHub", title: "Three projects of your own with a description", ok: described.length >= 3, saw: `${described.length} of ${own.length} own repos described`, fix: "Give three repos one line each: what it does and who it is for. Archive what you would not show.", time: "15 min" },
		{ id: "gh-docs", area: "GitHub", title: "A project README a stranger can follow", ok: good.length > 0, saw: good.length ? good.map(([n]) => n).join(", ") : "no README over 80 words in your top repos", fix: "Pick your best repo. Write what it does, how to run it, and one picture or example.", time: "1 h" },
		{ id: "gh-fresh", area: "GitHub", title: "Work in the last 90 days", ok: days !== null && days <= 90, saw: days === null ? "no public pushes" : `last push ${days} days ago`, fix: "Push one small improvement to a repo you would show.", time: "1 h" },
	];
}

/** site = { url, html } of the home page */
export function siteChecks(site, person = {}) {
	const tag = (re) => (site.html.match(re)?.[1] ?? "").trim();
	const title = plain(tag(/<title[^>]*>([\s\S]*?)<\/title>/i));
	const meta = (name) => {
		const t = (site.html.match(/<meta\b[^>]*>/gi) ?? []).find((m) => new RegExp(`(?:name|property)\\s*=\\s*["']?${name}["'\\s>]`, "i").test(m));
		return t ? (t.match(/content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i) ?? []).slice(1).find(Boolean) ?? "" : "";
	};
	const text = plain(site.html);
	const has = { github: /github\.com\/[\w-]+/i.test(site.html), linkedin: /linkedin\.com\/in\//i.test(site.html) };
	const last = person.name ? fold(person.name).split(/\s+/).at(-1) : null;
	return [
		{ id: "site-title", area: "Website", title: "A search result that says who you are", ok: Boolean(title && meta("description")), saw: title ? `title: ${title.slice(0, 70)}${meta("description") ? "" : ", no description"}` : "no title", fix: "Set the page title to your name and role, and write a meta description of one sentence.", time: "10 min" },
		{ id: "site-name", area: "Website", title: "Your name on the first page", ok: last ? fold(`${title} ${text}`).includes(last) : null, saw: last ? (fold(`${title} ${text}`).includes(last) ? "found" : `"${person.name}" is not there`) : "no name to look for (add --name)", fix: "Write your full name as text, the same way as on LinkedIn.", time: "5 min" },
		{ id: "site-links", area: "Website", title: "Links to your GitHub and your LinkedIn", ok: has.github && has.linkedin, saw: Object.entries(has).filter(([, v]) => v).map(([k]) => k).join(", ") || "neither", fix: "Link both. It shows a reader that the three pages belong to one person.", time: "5 min" },
		{ id: "site-card", area: "Website", title: "A preview picture when someone shares it", ok: Boolean(meta("og:image")), saw: meta("og:image") ? "found" : "no og:image", fix: "Add an og:image, 1200 by 630 pixels.", time: "30 min" },
	];
}

/** text = what you copied from your own LinkedIn page or its PDF. The headline is given on its own: the copy has no structure. */
export function linkedinChecks(text, headline = "") {
	const numbers = (text.match(/(?:[€$£]\s?\d[\d.,]*\s?[kKmMbB]?)|\b\d[\d.,]*\s?(?:%|x\b|×|\+|[kKmM]\b|people|engineers|developers|teams|users|customers|requests)/g) ?? []).map((s) => s.trim());
	const unique = [...new Set(numbers)];
	const bare = /^[\p{L}\s./-]+(?:\s(?:at|@|v|ve)\s[\p{L}\p{N}\s.&-]+)?$/u;
	const h = headline.trim();
	return [
		{ id: "li-headline", area: "LinkedIn", title: "A headline that says more than a job title", ok: h ? words(h) >= 5 && !bare.test(h) : null, saw: h || "not given (add --headline)", fix: "Role, domain, and one fact: \"Backend engineer, payments, 3M transactions a day\".", time: "20 min" },
		{ id: "li-numbers", area: "LinkedIn", title: "Results with numbers", ok: unique.length >= 3, saw: unique.length ? unique.slice(0, 5).join(", ") : "no numbers with a unit", fix: "Add one number to each of your last two roles: speed, money, users, team size.", time: "45 min" },
		{ id: "li-length", area: "LinkedIn", title: "Enough text to understand your work", ok: words(text) >= 250, saw: `${words(text)} words`, fix: "Write an About of 80 words or more, and three lines for each of your last two roles.", time: "1 h" },
		{ id: "li-links", area: "LinkedIn", title: "A link to proof", ok: /github\.com|https?:\/\/(?!\S*linkedin\.com)|\b[\w-]+\.(?:dev|io|com|me|cz|sk|pl)\b/i.test(text.replace(/\S*linkedin\.com\S*/gi, "")), saw: "looked for a link outside LinkedIn", fix: "Add your GitHub or your site to the contact info and to Featured.", time: "5 min" },
	];
}

/** Open fixes first by time, so the list starts with what you can finish today. */
const minutes = (t) => parseInt(t, 10) * (t.includes("h") ? 60 : 1);
export function summary(checks) {
	const seen = checks.filter((c) => c.ok !== null);
	return { visible: seen.filter((c) => c.ok).length, looked: seen.length, fixes: seen.filter((c) => !c.ok).sort((a, b) => minutes(a.time) - minutes(b.time)) };
}
