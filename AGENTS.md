# Repository Guidelines

## Project Structure

Lexid is at its initial commit. The repository root contains the MIT license in
`LICENSE` and ignore rules in `.gitignore`. Source code, tests, and assets have
yet to be added. When introducing the first module, document where contributors
can find its entry point, tests, and any assets it needs.

## Build, Test, and Development Commands

There is currently no package manifest, build configuration, or local run
command. Use `git status --short` to review changed files and `git diff --check`
to catch whitespace errors in tracked changes. If your change introduces
tooling, document the actual setup, run, build, and test commands alongside it.

## Coding Style and Testing

The initial repository has no established indentation, naming, linting, or
formatting conventions. Follow the conventions of the language and tooling
introduced by the implementation, and apply them consistently across related
files. There is no configured test runner, test naming pattern, or coverage
threshold. When adding tests, follow the chosen runner's discovery conventions
and document how to run them.

## Commits and Pull Requests

The only existing commit subject is `Initial commit`. Use short, descriptive
subjects, such as `Add contributor guide`. In a pull request, summarize what
changed and why, list the checks you ran, and link any relevant issue. Include
screenshots when a change affects a visible interface.

## Local Configuration

Keep local credentials in ignored environment files such as `.env`. If you add
required environment variables, use `.env.example` to show their names and safe
placeholder values. The existing ignore rules also cover common dependency,
build, and coverage outputs.
