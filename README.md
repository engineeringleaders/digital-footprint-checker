<p align="center">
  <img src="docs/banner.png" alt="Digital footprint checker by Engineering Leaders Community: what a recruiter sees when they look you up, and what to fix first. For software developers." width="100%">
</p>

<p align="center">
  <a href="https://github.com/engineeringleaders/digital-footprint-checker/actions/workflows/test.yml"><img src="https://github.com/engineeringleaders/digital-footprint-checker/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
  <img src="https://img.shields.io/badge/node-20%2B-3fb6ff" alt="Node.js 20 or newer">
  <img src="https://img.shields.io/badge/dependencies-0-5ee0a0" alt="No dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff73de" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-14-signals">The 14 signals</a> ·
  <a href="#options">Options</a> ·
  <a href="#the-full-check">The full check</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

A free command-line tool for software developers. It checks your GitHub, your website and your LinkedIn text against 14 simple signals, and lists what to fix first.

- **Private.** It runs on your machine, stores nothing and sends nothing to us.
- **No setup.** No account, no API key, no AI.
- **Readable.** Each rule is a few lines of code in [`checks.mjs`](checks.mjs).

## Quick start

```bash
npx github:engineeringleaders/digital-footprint-checker --github your-name --site your-site.dev
```

You need [Node.js](https://nodejs.org) 20 or newer.

<p align="center">
  <img src="docs/example.png" alt="Example output for Jane Doe, an invented developer: 7 of 14 signals are visible, listed by GitHub, website and LinkedIn, then five fixes sorted by the time they take, starting with a real name and a one-line bio on GitHub (5 minutes)." width="820">
</p>

<p align="center"><em>Jane Doe is invented. The output is real.</em></p>

### Add your LinkedIn

The tool does not open LinkedIn. Go to your own profile, select all, copy, and save it as a text file:

```bash
npx github:engineeringleaders/digital-footprint-checker --linkedin me.txt --headline "Backend engineer, payments, 3M transactions a day"
```

On a Mac you can skip the file and run `pbpaste | npx github:engineeringleaders/digital-footprint-checker --linkedin -`.

## The 14 signals

| GitHub | Website | LinkedIn |
|---|---|---|
| Your name and a bio | Page title and description | A headline that says more than a job title |
| A link to your other pages | Your full name as text | Three results with numbers |
| A profile README | Links to GitHub and LinkedIn | 250 words or more |
| Three own projects with a description | A preview picture for sharing | A link to proof outside LinkedIn |
| One project README over 80 words | | |
| A push in the last 90 days | | |

## Options

| Option | What it does |
|---|---|
| `--github <user>` | Your GitHub user name |
| `--site <url>` | Your website |
| `--linkedin <file>` | Text copied from your own profile, `-` reads stdin |
| `--headline <text>` | Your LinkedIn headline |
| `--name <full name>` | Your name, when GitHub does not have it |
| `--json` | JSON, for a script or an AI agent |

GitHub allows 60 requests an hour without a token, and one check needs up to 8. Set `GITHUB_TOKEN` for more.

## What it does not do

A signal is there or it is not. The tool does not judge your code, your skill or your pay, and it has not been tested against recruiters' decisions.

Use it on your own pages. It is not for screening candidates or colleagues.

## The full check

This tool is the simple version. [Engineering Profile Strength](https://www.engineeringleaders.io/engineering-profile-strength/?utm_source=community&utm_medium=referral&utm_campaign=footprint-checker&utm_content=readme) is the full one: it reads 32 kinds of sources, checks the quotes, scores 10 areas and gives you a plan.

<p align="center">
  <a href="https://www.engineeringleaders.io/engineering-profile-strength/?utm_source=community&utm_medium=referral&utm_campaign=footprint-checker&utm_content=readme-picture"><img src="docs/full-check.webp" alt="How the full check works: your main profile, code, voice and reputation footprints feed an evidence compiler and a quote checker, ten areas are scored into one multiplier, and the result is an action plan for today, this week, this month and this quarter." width="100%"></a>
</p>

<p align="center"><em>How the paid check works. This repo does not contain that engine.</em></p>

| | This tool | Full check |
|---|---|---|
| Price | Free, MIT licence | €10 per report |
| Reads | GitHub, your site, LinkedIn text you paste | Also LinkedIn posts, talks, podcasts, articles, package registries, X and 41 professional sites |
| Pages about other people with your name | Not searched | Compared with your profile and left out |
| Result | Signals and a fix list | A score on nine steps, the evidence behind it and a plan up to a quarter |
| Re-check | Run it again | One within 30 days |

[See a sample report (PDF)](https://www.engineeringleaders.io/engineering-profile-strength/sample-report.pdf) · [Get your report](https://app.engineeringleaders.io/s/profile-strength?utm_source=community&utm_medium=referral&utm_campaign=footprint-checker&utm_content=readme-report)

## Licence

MIT. Made by [Engineering Leaders Community](https://www.engineeringleaders.io/?utm_source=community&utm_medium=referral&utm_campaign=footprint-checker&utm_content=readme-footer), a community of engineering leaders in Central Europe.
