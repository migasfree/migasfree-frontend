# Script Reference

The following `yarnpkg` scripts are available in the project for development, testing, and building.

## Development

| Command                       | Description                                                              |
| :---------------------------- | :----------------------------------------------------------------------- |
| `yarnpkg dev`                 | Start the app in development mode (hot-code reloading, error reporting). |
| `yarnpkg install --immutable` | Install project dependencies strictly from `yarn.lock`.                  |
| `yarnpkg postinstall`         | Run `quasar prepare` after dependency installation.                      |
| `yarnpkg prepare`             | Install Husky Git hooks.                                                 |
| `yarnpkg storybook`           | Start Storybook dev server on port `6006`.                               |

## Build

| Command                     | Description                                                               |
| :-------------------------- | :------------------------------------------------------------------------ |
| `yarnpkg build`             | Build the application for production. Output is generated in `dist/spa/`. |
| `yarnpkg check-bundle-size` | Check built JS bundle sizes against configured budgets.                   |
| `yarnpkg storybook:build`   | Build static Storybook output to `storybook-static/`.                     |

## Quality & Testing

| Command                 | Description                                  |
| :---------------------- | :------------------------------------------- |
| `yarnpkg lint`          | Run ESLint to check for code quality issues. |
| `yarnpkg format`        | Run Prettier to format the codebase.         |
| `yarnpkg format:check`  | Verify formatting with Prettier.             |
| `yarnpkg test`          | Run the test suite using Vitest.             |
| `yarnpkg test:watch`    | Run tests in watch mode.                     |
| `yarnpkg test:coverage` | Run tests and generate a coverage report.    |
| `yarnpkg cypress:open`  | Open Cypress Test Runner.                    |
| `yarnpkg cypress:run`   | Run Cypress E2E tests headless.              |

## Internationalization (i18n)

| Command                     | Description                                                    |
| :-------------------------- | :------------------------------------------------------------- |
| `yarnpkg gettext:extract`   | Extract strings marked for translation.                        |
| `yarnpkg gettext:translate` | Auto-translate empty/fuzzy entries via `scripts/translate.sh`. |
| `yarnpkg gettext:compile`   | Compile translation files.                                     |
| `yarnpkg gettext:all`       | Run extract, translate, compile, and format in sequence.       |
