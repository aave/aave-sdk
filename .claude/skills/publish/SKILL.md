---
name: publish
description: Use when manually publishing SDK packages to npm registry, after all changes are merged to main
---

# Publish SDK Packages

Publishes `@aave` packages to npm using changesets.

The V4 SDK publishes the same `@aave/*` package names and owns the `latest` dist-tag. V3 releases MUST publish under `v3-latest`. A plain `pnpm changeset publish` moves `latest` to V3, which breaks `npm install @aave/client` for V4 users.

The Release workflow cannot publish V3: npm trusted publishing (OIDC) is set up for the V4 repo, so CI fails with `ENEEDAUTH`. A merged release PR therefore leaves its versions bumped but unpublished, and this manual flow publishes them.

## Checklist

**You MUST track EACH step below as a to-do item using whatever task/todo tool your runtime provides (e.g. `TaskCreate`). Mark each complete only after verification.**

### Pre-flight

- [ ] Verify on `main` branch and up-to-date: `git checkout main && git pull`
- [ ] Verify working directory is clean: `git status` shows no uncommitted changes
- [ ] Verify Node version satisfies the repo's `.nvmrc` / `engines` (run `node --version`; if you use a version manager, `nvm use` / `fnm use`)
- [ ] Run `corepack enable` to ensure correct pnpm version
- [ ] Run `pnpm install` to update dependencies
- [ ] Run `pnpm build` to build all packages

### Version Bump

- [ ] Run `pnpm changeset status` to check for pending changesets
  - If none exist, check whether the current local versions are on npm (`npm view <pkg>@<version> version` for each non-private package). If any are missing, a merged release PR already bumped them: skip to Publish. If all are published, there is nothing to publish (STOP)
- [ ] Run `pnpm changeset version` to bump versions
- [ ] Review the version output and confirm changes look correct
- [ ] Stage and commit changed files: `git add <changed files> && git commit -m "chore: bumps up versions"`

### Publish

- [ ] Verify npm authentication: run `npm whoami`
  - If it fails: ask user to run `npm login` then re-verify
- [ ] Ask user to run `pnpm changeset publish --tag v3-latest` from their interactive terminal (no OTP required)
- [ ] Wait for user to confirm publish is done
- [ ] Verify dist-tags for each published package: `npm view <pkg> dist-tags`. `v3-latest` must be the new V3 version and `latest` must still be a V4 version
  - If `latest` points at V3: give the user `npm dist-tag add <pkg>@<previous V4 version> latest`, one command per package. These need an OTP, so the user runs them
- [ ] Push the version bump commit, if there is one: `git push`
  - If direct push to main is rejected (branch protection): create a `chore/bump-versions` branch, push it, and open a PR
- [ ] Push only the release tags changesets just created: `git push origin <pkg>@<version> ...` (see `git tag --points-at HEAD`)
  - Don't use `git push --follow-tags`: it also pushes stale local snapshot tags (`0.0.0-*`)

## Stop Conditions

| Condition | Action |
|-----------|--------|
| Not on main branch | `git checkout main && git pull` first |
| Uncommitted changes | Stash or commit first |
| No changesets and every local version is already on npm | Nothing to publish — inform user |
| `npm whoami` fails | Ask user to run `npm login` |

## Common Mistakes

1. **Wrong Node version** — Node not matching `.nvmrc` (22.x) can cause install/build failures
2. **Publishing without `--tag v3-latest`** — Steals `latest` from the V4 SDK; restoring it needs a manual `npm dist-tag add` with an OTP
3. **Using `git push --follow-tags`** — Pushes every reachable local tag, including stale snapshot tags; push the release tags by name
4. **Forgetting to push the release tags** — npm versions end up unlinked from git history
5. **Assuming direct push to main works** — Branch protection requires a PR; tags still push fine
6. **Treating "no changesets" as "nothing to publish"** — A merged release PR whose CI publish failed leaves bumped versions unpublished
