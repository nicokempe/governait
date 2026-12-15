# GOVERNAIT

**Germany, reimagined.** An open research project about rebuilding the German state. Start with common sense, test it against evidence and publish the costs and trade-offs.

- [Atlas](content/atlas) covers real institutions, public employment and government expenditure.
- [Questions](content/questions) compares policy choices and identifies evidence gaps.
- [Blueprint](content/blueprint) develops a coherent reform proposal for Germany.

AI assists research and drafting. Editorial review targets plausibility and major mistakes. Accuracy and completeness are not guaranteed. Please report corrections with a source and the affected passage.

## Develop

Use Node 24.12 or newer within Node 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run verify` to run content tests, validate all Markdown, check TypeScript, generate HTML and verify the site index, citations and SEO. For an editorial change start with `npm run check:content`. See [AGENTS.md](AGENTS.md), the [editorial guide](docs/editorial.md) and the [PR template](.github/pull_request_template.md).

## Architecture

Nuxt 4, Tailwind CSS and local variable fonts. Nuxt Content uses native SQLite at build time. Nuxt Charts renders figures from the same Markdown values as their accessible controls. The initial charts use the public module. Keep Pro downloads and any licence keys outside this repository.

[Nuxt SEO](https://nuxtseo.com/) provides canonicals, a sitemap, robots directives and structured data. The site serves article pages as prerendered HTML. Search operates in the browser. The public [research index](https://governait.nke.workers.dev/research.json) contains the subject map, dated metadata, original sources, proposals and figures. The articles themselves are the Markdown files in Git. No AI API key or remote database is required.

## Research workflow

Suggest a [research question](https://github.com/nicokempe/governait/issues/new?template=research.yml) or [a claim to check](https://github.com/nicokempe/governait/issues/new?template=correction.yml) in GitHub Issues. The sidebar links to the subject map and the research queue. Press `/` or `Ctrl/⌘ K` to search. Dark mode is the default. The theme preference is stored on the device.

The [project simulator](app/components/ProjectScenario.vue) uses fictional bids to illustrate expected costs and delays. Its assumptions and tests are independent of article evidence.

Use GOVERNAIT Research with a question or simply request the next research run. The plugin reads the current contract on main, then proposes Markdown on a `docs/research-*` branch. Authors can follow the same process manually. Review the claim, evidence and uncertainties before merging. CI checks the research branch diff and the rendered site. A passing build cannot verify the truth of a claim.

## Cloudflare Workers

The target is the **governait** static assets Worker at [governait.nke.workers.dev](https://governait.nke.workers.dev/). The configuration is in [cloudflare.config.ts](cloudflare.config.ts). For a different domain update the site URL in [nuxt.config.ts](nuxt.config.ts) and these links together.

After a verified build, check the packaging without changing traffic.

```sh
npm exec -- cf deploy .output/public --dry-run
```

The [Verify workflow](.github/workflows/verify.yml) runs the checks and dry run on pull requests. A push to `main` also deploys that same build with `npm exec -- cf deploy --prebuilt`. Production runs are serialized. Before uploading, the workflow checks the current branch tip so rerunning an old build cannot roll back the site.

In [Actions settings](https://github.com/nicokempe/governait/settings/secrets/actions), set the repository variable `CLOUDFLARE_ACCOUNT_ID` for the account that owns `nke.workers.dev` and the Actions secret `CLOUDFLARE_API_TOKEN` for a dedicated token with the Individual Workers Editor role on `governait`. Only the publish step receives the token. Keep Cloudflare Git builds disabled to avoid two publishers.

Failed verification leaves production unchanged. If deployment fails, check the active version in Cloudflare, correct the settings and rerun Verify on the current `main` commit. To revert a release, merge a revert PR. Reserve `npm run deploy` for manual recovery from a verified checkout of `main` with the correct Cloudflare account selected.
