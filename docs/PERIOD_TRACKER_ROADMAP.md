# Mooneva — roadmap for a focused period tracker

Research reviewed 2026-12-14. Scope: menstrual tracking, symptoms directly relevant to the cycle, fertility observations, contraception, and reproductive life-stage transitions. No nutrition, workouts, general medical records, community feed, advertising, or streaks.

## Research and implications

- Flo: [product tour](https://flo.health/product-tour/tracking-cycle), [predictions](https://help.flo.health/hc/en-us/articles/4406826523284-Checking-your-cycle-predictions), [symptom analysis](https://help.flo.health/hc/en-us/articles/4407228784276-Analyzing-your-cycles-and-symptoms), [prediction limitations](https://flo.health/flo-accuracy). Useful patterns: daily status, editable tracking categories, cycle reports and recurring symptom patterns. Do not copy engagement mechanics or unverified prediction claims.
- Clue: [customization and exclusions](https://support.helloclue.com/hc/en-us/articles/36736932239901-How-can-I-customize-Clue-to-fit-my-unique-needs), [doctor report](https://support.helloclue.com/hc/en-us/articles/37230262486685-What-kind-of-data-is-shown-in-the-report-for-my-doctor). Useful patterns: editable history, searchable/custom tracking, longitudinal overview.
- Epstein et al. (2017), [Examining Menstrual Tracking](https://pmc.ncbi.nlm.nih.gov/articles/PMC5432133/): 2,000 app reviews, 687 survey participants, 12 interviews. Support different goals and life stages; predictions and discretion matter.
- [2023 user experience study](https://www.rbmojournal.com/article/S1472-6483%2823%2900698-3/fulltext): ease of use and prediction accuracy were leading selection factors; irregular cycles are a source of frustration.
- [2024 mixed-methods study](https://www.jmir.org/2024/1/e53146/): next-cycle prediction was the most frequent use among app users. Make dates and logging primary.
- [Johnson et al. (2018)](https://pubmed.ncbi.nlm.nih.gov/29749274/): cycle dates alone do not accurately identify ovulation. Distinguish forecast, LH observation, temperature shift, and user-reported clinical findings. No safe-day claims.
- [Predictive model accounting for tracking adherence (2021)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8714275/), [calibrated generative model (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8782440/): explicitly distinguish forgotten logs from long cycles; evaluate interval calibration as well as point error. These research models are references, not validated implementations in this fork.
- [NHS period problems](https://www.nhs.uk/conditions/periods/period-problems/), [heavy periods](https://www.nhs.uk/conditions/heavy-periods/): make a useful symptom and bleeding history for a clinician. Guidance requires medical review and locale-specific adaptation.
- User discussions (anecdotal, not representative): [Flo alternatives, Nov 2026](https://www.reddit.com/r/Periods/comments/1xr1rru/flo_app_alternatives/) (paywalls, streaks, limited symptom options, data migration), [granular bleeding logs](https://www.reddit.com/r/Periods/comments/1tuavtj/cant_find_a_period_tracker_for_my_needs/) (timed product changes), [UI complaints](https://www.reddit.com/r/PMDD/comments/14e3g10) (clutter, loss of easy symptom entry).

## Verified current foundation (source inspection, not runtime QA)

- Version 3.2.0, React/TypeScript/Capacitor.
- DailyLog already has flow, symptoms, mood, discharge, LH/pregnancy tests, intimacy, medications, pregnancy flags. LH tests are recorded but do not change forecasts.
- Cycle model centralizes forecasts. Adaptive lengths use a mean of the last 3–6 eligible cycles; 18–45 day inclusion and >60-day tracking-gap rules deserve review for irregular cycles.
- Lab already supports product/timer/bleeding tracking and PBAC; improve its integration instead of duplicating it.
- Clinical reports, encrypted backups and importers exist. SECURITY.md documents limitations.
- The initial cycle-quality-v1 commit adds an observed start-date range (not a probability interval), an on-card display, test cases, and a zero-PMS interval fix. Tests still require execution.

## Product backlog

| Priority | Feature | Acceptance criteria |
|---|---|---|
| P0 | Calendar and quick log | Start/end/edit a period in at most two actions from the main screen; clearly distinguish recorded bleeding, spotting, no bleeding, unknown and forecast; do not silently infer missing records. |
| P0 | Prediction quality | Backtest mean, median, robust/recency-weighted and adherence-aware candidates against chronological held-out cycles; evaluate MAE, median AE, interval coverage and width by cycle variability. No claimed accuracy before validation. |
| P0 | Missing vs late | Ask a neutral question after expected dates; support forgot-to-log, no period yet, and known interruption; preserve data; do not move the forecast forward silently. |
| P0 | Fertility safety | Calendar estimate clearly marked; do not label days as safe; keep tests and observations distinct; suppress estimates in unsuitable contexts. |
| P0 | Reliability | Restore automated test execution; verify Android/iOS builds, local timezone and midnight transitions, edit/undo, import deduplication, encryption and backup restoration. |
| P1 | Symptom diary | Search, favorites, editable category order, custom symptoms, optional intensity/duration/time; differentiate explicitly absent from unrecorded; retain historical entries when hiding categories. |
| P1 | Bleeding detail | Connect Lab to day log and cycle reports; support timed product changes, flooding, clots, spotting and impact on daily life; no false precision in volume estimates. |
| P1 | Personal insights | Symptom frequency with numerator/denominator and logged-day coverage; compare cycles and personal baseline; no causal claims; explain why a prediction changed. |
| P1 | Reproductive observations | BBT with time and unit, optional measurement context, LH results, mucus and manually recorded ovulation evidence; show chart without claiming clinical validation. |
| P1 | Irregular cycle mode | Preserve genuinely long/short cycles; allow no-forecast mode; irregularity is not equivalent to a missing entry; handle contraception type and transitions explicitly. |
| P1 | Reports | Select 3/6/12 months or custom dates; factual bleeding, pain, symptom impact and observations, data gaps and excluded cycles; private PDF/CSV export. |
| P2 | Life stages | Adolescence, pregnancy interruption and return to tracking, postpartum/lactation and perimenopause; keep optional, no separate general health modules. |
| P2 | Discretion | Neutral notifications, user-controlled previews, PIN/security model review and offline backup migration; no network access by default. |

## UX and release gates

Keep Calendar as the main entry. Use existing Diary/Trends/Settings/Lab components; integrate Lab contextually rather than create competing logs. Avoid an additional dashboard unless usability testing demonstrates benefit. No compulsory check-in, streak, account, AI chat, or generic content feed.

Targets (not measured results): median quick log <= 10 seconds in usability testing; at most two actions to log period start; zero known data-loss regressions; no regression in forecast MAE and calibrated coverage improvement before promoting a new algorithm. Run usability tests with people with regular/irregular cycles and different goals; accessibility checks (screen reader, large text, contrast, non-color cues, RTL). Medical copy and prediction logic require independent domain review. No claims of contraception, diagnosis, or guaranteed ovulation.
