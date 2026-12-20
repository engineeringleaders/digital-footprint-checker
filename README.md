# Digital footprint checker for software developers

What does a recruiter see when they look you up? This free command-line tool checks your GitHub, your website and your LinkedIn text against 14 simple signals, and tells you what to fix first.

No account, no API key, no AI. It runs on your machine, stores nothing and sends nothing to us.

```bash
npx github:engineeringleaders/digital-footprint-checker --github your-name --site your-site.dev
```

You need [Node.js](https://nodejs.org) 20 or newer.

## What you get

```text
3 of 6 signals are visible

GitHub
  ✗ Your name and what you do  Jane Doe
  ✓ A way out to your other pages  jane.dev
  ✗ A profile README  none
  ✗ Three projects of your own with a description  1 of 9 own repos described
  ✓ A project README a stranger can follow  invoice-parser
  ✓ Work in the last 90 days  last push 12 days ago

Fix first
  1. Add your real name and one line: role, domain, what you build. (5 min)
  2. Give three repos one line each: what it does and who it is for. Archive what you would not show. (15 min)
  3. Create the repo jane/jane with a README: who you are, two projects, how to reach you. (30 min)
```

Jane is invented.

## Add your LinkedIn

The tool does not read LinkedIn for you. Open your own profile, select all, copy, and save it as a text file:

```bash
npx github:engineeringleaders/digital-footprint-checker --linkedin me.txt --headline "Backend engineer, payments, 3M transactions a day"
```

On a Mac you can skip the file: `pbpaste | npx github:engineeringleaders/digital-footprint-checker --linkedin -`

## The 14 signals

| Where | Signal |
|---|---|
| GitHub | Name and bio · a link to your other pages · a profile README · three own projects with a description · one project README over 80 words · a push in the last 90 days |
| Website | Title and description · your full name as text · links to GitHub and LinkedIn · a preview picture |
| LinkedIn | A headline that says more than a job title · three results with numbers · 250 words or more · a link to proof outside LinkedIn |

Each rule is a few lines in [`checks.mjs`](checks.mjs). If you think one is wrong, open an issue with an example.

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

This repo is the simple version. [Engineering Profile Strength](https://www.engineeringleaders.io/engineering-profile-strength/?utm_source=community&utm_medium=referral&utm_campaign=footprint-checker&utm_content=readme) is the paid one.

| | This tool | Full check |
|---|---|---|
| Price | Free, MIT licence | €10 per report |
| Reads | GitHub, your site, LinkedIn text you paste | Also LinkedIn posts, talks, podcasts, articles, package registries, X and 41 professional sites |
| Pages about other people with your name | Not searched | Compared with your profile and left out |
| Result | Signals and a fix list | A score on nine steps, the evidence behind it and a plan up to a quarter |
| Re-check | Run it again | One within 30 days |

## Contribute

`npm test` runs the tests. There are no dependencies, and we'd like to keep it that way. A GitLab check, output in your language or a GitHub Action would each be a good first contribution.

Made by [Engineering Leaders Community](https://www.engineeringleaders.io/), a community of engineering leaders in Central Europe. MIT licence.
