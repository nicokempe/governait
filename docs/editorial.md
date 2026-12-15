# Editorial guide

## Premise and judgement

Assume unanimous political backing for a fundamental redesign of **Germany**. Describe current German and EU law separately from the design exercise. The mandate is hypothetical. The Blueprint will eventually specify constitutional text, public bodies, taxes, transitions and one consolidated budget. Report unresolved costs or conflicts instead of silently assuming them away.

Apply these priorities in order.

1. Protect future generations.
2. Make government action transparent.
3. Minimise complexity and bureaucracy.
4. Support economic prosperity.
5. Expand equality of opportunity.

Name the decisive trade-off. Start with the intuitive solution and actively look for evidence that would overturn it. Keep descriptions useful to readers who disagree with the recommendation.

## Choosing the next question

With a topic, turn it into one decision, one affected population and an outcome. Without a topic, first check open questions in the subject map, existing claims that need updating and missing dependencies between proposals. Search both German and English terms. Check active PRs and issues to avoid duplication.

When no priority is obvious, review recent economic reporting, studies, statistics and evaluations. Compare candidates by relevance to Germany, importance for the five priorities, current coverage, timing, primary evidence and potential effect on the Blueprint. Record the winner and strongest alternative in the PR. A headline is a lead. Follow it back to the original evidence. If nothing meets the standard, report the gap and stop without a speculative article.

## Writing

Open with an answer a non-specialist can use. Explain how the decision reaches a person. Keep dates, geographical scope and the responsible level of government visible. Label hypotheses and political preferences as such. Avoid unnecessary length. Use tables when comparison is easier than prose.

- **Atlas** explains the current system, responsibilities, staff, delivery or spending.
- **Questions** compares the baseline with credible alternatives, including inaction. Explain differences in law, population and institutions before comparing outcomes.
- **Blueprint** states a preferred change. Address funding, implementation, affected groups, legal constraints, who can object, failure conditions and a way to reverse course.

An optional `proposal` on any article appears in the Blueprint with a link back to the reasoning. Check the existing proposals for contradictory promises. Track one-off versus recurring cost, effort transferred to households or municipalities, and whether two reforms spend the same savings.

## Data and citations

The Markdown file determines the URL. Use a durable lowercase kebab-case slug. Copy the frontmatter shape from an existing article. [shared/schema.ts](../shared/schema.ts) defines the fields and [shared/subjects.ts](../shared/subjects.ts) defines valid subject IDs. Each article belongs to one subject. Keep links to related articles as exact paths without trailing slashes. Use a quoted ISO date for the last substantive update. Mention data periods separately. Drafts live on branches. Every valid article on a published branch is public.

Open primary sources and include publisher, original title, durable HTTPS URL and a precise table, page, clause or section in `locator`. Include the access date for changing datasets. Use one-based Markdown links such as `[1](#source-1)` after the supported claim. Cite every source and preserve working order when editing. Link supporting evidence for each substantive factual assertion. A programme rule establishes procedure, while a claim about effectiveness needs measured outcomes. Check counterevidence and separate association from causation.

Recompute consequential numbers from the cited data. Document base, units, rounding, sample, coverage and uncertainty. Use the optional chart only for **mutually exclusive parts of a meaningful whole**, with two to ten unique labels and positive values in euros or headcounts. Preserve the original numbers. Readers can switch between amounts and shares. Use a Markdown table for comparisons that do not add up to a total. Use regular Markdown without a page H1, HTML, Vue, MDC components or code that runs in the reader's browser.

## Review and corrections

AI can propose and challenge ideas independently. Disclose its contribution in the PR with only verifiable model and reasoning details. The editor checks reasoning and significant errors. Neither review nor automation guarantees factual accuracy. Include the hardest claim to verify and the strongest objection in the PR. Reviewers should be able to reproduce the key calculation without hunting for sources.

Run `npm run verify` and review the rendered article, related links, chart and citations. Explain any missing verification. Use one PR per question, leaving final approval to a person. For material corrections update the original article and date, state what changed and why, and link the public issue or evidence in the PR.

## From issue to decision

Use **Research a policy question** for a new hypothesis and **Check a published claim** for an existing passage. Search open and closed issues before filing. The live queue is on GitHub. The website links to specific investigations without mirroring their status.

When selecting work, check the relevant issue against current primary evidence, document what would falsify the hypothesis and use the completion criteria to scope the article. Link the issue as `Refs #number` in the PR and name any criteria still open. Keep it open until an editor has evaluated the evidence. A correction should identify the old claim, its replacement and any affected recommendation. Never present an issue as an established finding.

## Blueprint reading order

Use a concise title, a one-sentence `proposal` for the index and a `summary` that adds context on the article page. Keep the actual rule, its scope, remedies, costs and failure conditions in Markdown. The Blueprint includes every article in that collection and every proposal from the Atlas or Questions.

Start each chapter with a system-wide design. Explain which institutions make decisions, how money and information move between them, and where responsibility ends. Walk through an ordinary case and a difficult exception. Link to separate rules for specific questions, such as a parliamentary pay cap. When adding a narrow rule, check it against the chapter's funding, rights and appeal process. Flag any conflicts explicitly.

The chapter plan in [shared/investigations.ts](../shared/investigations.ts) controls the sidebar, reading order, structured data and public research index. A chapter can reserve an overview or a rule before its article exists. Empty chapters stay hidden. Explicit placements take priority, then new proposals follow their primary subject. Unmapped proposals remain under **Further proposals**. Research branches only need the article.

Keep one primary `subject` in Markdown. The Atlas, search and public index also associate a chapter overview with its chapter's subjects. In `research.json`, each entry's `subjects` array starts with its primary subject. Each chapter's `overviewPath` is either its first published path or `null` while the overview is missing. The remaining paths lead to specific rules.
