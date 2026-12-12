# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal technical blog (AriesOxO.github.io) built with Jekyll using the [jekyll-TeXt-theme](https://github.com/kitian616/jekyll-TeXt-theme). It's hosted on GitHub Pages and primarily contains Chinese-language technical articles covering Java, Spring Boot, MySQL, Docker, etc.

The site also includes an **open-source project showcase** system with Landing Page style project pages.

## Common Commands

```bash
# Install dependencies (run once)
bundle install
npm install

# Local development server (recommended)
npm run default        # bundle exec jekyll serve -H 0.0.0.0 -t

# Production build
npm run build          # JEKYLL_ENV=production bundle exec jekyll build

# Lint JavaScript
npm run eslint
npm run eslint-fix

# Lint Sass/SCSS
npm run stylelint
npm run stylelint-fix

# Create a new blog post
rake post title="文章标题"
```

## Content workflow

Read [the publishing guide](docs/content/publishing-guide.md) before editing
posts or projects. Follow [writing](docs/content/writing-guide.md),
[projects](docs/content/project-guide.md), [taxonomy](docs/content/taxonomy.md)
and [design](docs/design/design-system.md). Use `npm run new:post -- "标题"`
or `npm run new:project -- slug "项目名"`. Keep existing URLs stable.
Run `npm run validate` and preview affected pages locally before publishing.

## Commit Message Convention

Commits are enforced by commitlint (via Husky). Format: `type: subject` (max 72 chars)

Valid types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `improvement`, `perf`, `refactor`, `release`, `revert`, `style`, `test`

- Type must be lowercase
- Subject must not be empty, not end with a period, not be sentence/pascal/upper case

## Site structure

See [Repository Guidelines](AGENTS.md) for layout, styles and deployment.
Project cases live in `_projects/`. Their journals use `project` and
`series_order`. Update `_data/series.yml` for custom chapter boundaries.
Pushing to master deploys via GitHub Actions. Get approval first.
