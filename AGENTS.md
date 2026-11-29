# Repository Guidelines

## Project Structure & Module Organization

This repository is a Chinese technical blog and project showcase built with
Jekyll, jekyll-TeXt-theme, and GitHub Pages.

- `_posts/`: articles named `YYYY-MM-DD-slug.md` with YAML front matter.
- `_projects/`: project collection pages, such as `piz.md`.
- `_layouts/` and `_includes/`: Liquid templates and reusable partials;
  browser scripts live mainly in `_includes/scripts/`.
- `_sass/`: styles; `assets/css/main.scss` is the entry point, and
  `_sass/custom.scss` contains custom overrides.
- `_data/`: navigation, photos, memos, authors, and localization YAML.
- `assets/`: images, styles, and static files; `live2dw/`: character widget.
- `docs/design/`: design documents; maintain `docs/README.md` when adding docs.
- `_config.yml`: site configuration. Root HTML/Markdown files define pages.

## Build, Test, and Development Commands

Install Ruby/Bundler and Node.js/npm, then run:

- `bundle install` and `npm install`: install Ruby and JavaScript dependencies.
- `npm run default`: serve locally with trace output at `http://localhost:4000`.
- `npm run build`: generate the production site in `_site/`.
- `npm run eslint`: lint JavaScript under `_includes/`.
- `npm run stylelint`: lint SCSS under `_sass/`.

Prefer these commands over inherited Docker/demo scripts, whose referenced
configuration files are absent from this checkout.

## Coding Style & Naming Conventions

Follow `.editorconfig`: UTF-8, LF, two-space indentation, final newlines,
no trailing whitespace, and an 80-character line-length target.
JavaScript uses single quotes, semicolons, camelCase, and no trailing commas;
ESLint rejects console statements. Follow existing SCSS patterns and Stylelint.
Use descriptive, hyphenated filenames for new projects and partials.
Posts normally use `layout: article` and `<!--more-->` for excerpts.

## Testing Guidelines

No automated test suite, test naming convention, or coverage threshold is
configured. Validate changes with the production build and applicable linters.
Preview affected pages on desktop and mobile; check navigation, images,
front matter, and interactive behavior. Inline and asset scripts require
manual checks because the ESLint command only covers `_includes/**/*.js`.

## Commit & Pull Request Guidelines

History uses Conventional Commits, including Chinese subjects:
`feat: 新增摄影画廊页` or `fix: correct archive navigation`.
Follow `.commitlintrc.js`: lowercase type, optional lowercase scope,
header at most 72 characters, and no terminal period.

Keep pull requests focused. Describe the behavior change, link relevant issues,
report validation commands and results, and include screenshots for visual
changes. Pushes to `master` automatically build and deploy through GitHub
Actions; avoid committing generated `_site/` output or credentials.
