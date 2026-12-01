# Recognition continuity repair and failure analysis

**Data-scope correction (2026-12-01): the historical eighteen-file totals below mix pulldown-labelled clips and squats. They are not pulldown accuracy. Mixkit 100549 is now quarantined as unconfirmed/row-like motion; Adelaide references require shot-specific reannotation. These historical pooled denominators are superseded for pulldown claims; see [the scope audit](pulldown-data-scope.md). Raw application records remain unchanged.**

## Version provenance

The 22/36 baseline is the previous repair version (`d569a33`), not the state before interactive-training work began. On this fixed cohort the recorded progression is 18/36 → 20/36 → 22/36 → 25/36. Even 18/36 was measured after interactive-training and recorded-video processing changes; it is not a measured pre-handoff score. The earlier UI comparison uses `1bfd47a`, which has no matching eighteen-file result here. Cumulative improvement over the first recorded cohort score is seven reference repetitions; this latest repair contributes three. No new recognition result is claimed by the subsequent mobile-layout and attribution changes.

The fixed eighteen-recording development cohort changed from **22/36 matched, 14 missed and 0 unmatched confirmations** to **25/36 matched, 11 missed and 0 unmatched confirmations**. Calibration completion changed from 9 to 10 recordings. There were 0 lost previously matched windows. These are improvements to the existing recognition pipeline, not new pose estimation, new reward rules, or a claim that all remaining failures are solved. The seven previously unused recordings remain at 0/7 references in both versions; the separate historical positive controls retain 12/12. General recognition reliability remains unresolved.

## Two bounded repairs

**Idle-top continuity:** Dynamic Fitness had a raised, idle arm at 17.333 seconds, no usable arm at 17.400 seconds, and directly observed returning frames immediately afterward. A calibrated counter previously lost readiness for the final movement. The repair retains only the old idle-top reference for at most 250 ms. A returning observation must match its angle and lift/overhead state and remain within 0.06 normalized shoulder distance. A second eligible overhead frame may match within the original deadline; the deadline is never renewed. Fixed calibration remains fixed. Interrupted active repetitions, long gaps and displaced bodies do not gain fabricated completions.

**Moving-screen grip association:** In Pexels 35585697, raw shoulder and wrist observations move together while the learned absolute wrist lane rejects an otherwise visible arm. The repair preserves an existing same-side association or complete pair, including the original upper-arm fallback. Only when neither is available does it try wrist-minus-shoulder offsets with the existing distance limit. This new rescue rejects duplicate source arms and isolated cross-side relabelling; reciprocal swaps require both corresponding arms. These safeguards describe the added rescue, not a rewrite of every legacy association path. No missing joint is interpolated or invented.

Both changes operate on the shared observed-pose stream. Real-file results below do not establish live-camera accuracy or throughput. The previous empty-frame retry remains recording-specific; it is not expanded to cameras in this round.

## Actual development results

**dynamic-dual-pulldown.mp4:** 1/2 matched, 1 missed and 0 unmatched confirmations before; 2/2 matched, 0 missed and 0 unmatched confirmations after. Calibration completed at 12.53 seconds.

**pexels-35585697.mp4:** 0/5 matched, 5 missed and 0 unmatched confirmations before; 2/5 matched, 3 missed and 0 unmatched confirmations after. Calibration completed at 12 seconds.

**Historical unmatched windows require scope correction before interpretation.** The old list was Adelaide 2, Mixkit 2, Pexels 3 and Szat front squat 4. Mixkit is now quarantined as unconfirmed motion; Adelaide needs continuous-shot reference annotation; squats remain separate. Only Pexels has confirmed pulldown motion with three existing provisional windows unmatched here, occurring before or around calibration completion. No replacement pooled pulldown accuracy is claimed; see [scope audit](pulldown-data-scope.md).

![Previous application: moving-camera recording ends before calibration completes](images/continuity-moving-before.png)

![Current application: same full recording completes calibration and confirms two formal repetitions](images/continuity-moving-after.png)

The displayed EXP follows the unchanged confirmation rule. These are replay settlements and do not increase personal training progress.

## Frozen additional evaluation

Fourteen additional files were retained, but a provenance check against older `replay-sources.json` found seven were already historical test material. The evaluation therefore separates **seven previously unused recordings** from **seven historical short controls**. This correction happened before any additional-file inference. Neither filenames nor the recent twenty-eight-recording subset are sufficient to establish novelty. Related performers and production groups are recorded; unseen files do not imply independent participants or unseen pretraining data.

The new-recording split changed from **0/7 matched, 7 missed and 0 unmatched confirmations** to **0/7 matched, 7 missed and 0 unmatched confirmations**. Calibration completion was 1 before and 1 after. It contains seven formal reference cycles: two pulldowns and five squat body cycles. Cropped legs and limited views remain explicit limitations; visible body cycles do not establish technique quality or depth. The seven historical short controls provide no formal references, and both versions produce zero unmatched confirmations. They cannot establish counting accuracy.

An additional regression check reruns all four prior positive/short controls in the unchanged candidate. It changes from **12/12 matched, 0 missed and 0 unmatched confirmations** in the existing d569a33 records to **12/12 matched, 0 missed and 0 unmatched confirmations** now; only the two pulldown files supply twelve formal references. These controls were added after the difficult additional baseline outcomes to exercise previously working counting paths. They are historical regression checks, not new held-out evidence, and are not pooled with the seven new references to dilute failures. The earlier separate six-source result is not rerun.

All selected files, including shorts and failures, are retained. First three visually complete cycles are reserved for calibration; later completions are matched once in the annotated bottom-to-return interval plus 0.35 seconds. Initial/final partial cycles are excluded in the annotations. Candidate sources, file hashes, source provenance and reference windows were frozen before additional evaluation. No production retuning uses these additional outcomes. References are provisional visual annotations, not independent human ground truth.

Pexels files use the whole originals. Selected workout-vids archive entries use whole files scaled to fit 960 pixels with aspect ratio preserved; no temporal clipping, looping or spatial cropping was applied. Original and prepared hashes are both retained. Upstream participant identity and archive rights are not established, and no source media or raw pose streams are redistributed.

## Failed alternatives and remaining research

A global shoulder-relative replacement regressed Lifetime from two matched formal repetitions to calibration failure and was rejected. The final narrow rescue must retain its original two windows. Simply bypassing arm filtering yielded more observations in the moving-camera diagnostic but removes identity protection and was not shipped.

Independent IMAGE-mode probes on six development clips produced no verified formal repetitions and regressed working examples. A larger-model diagnostic did not fix Mixkit or Pexels calibration; Adelaide calibrated and confirmed one reference, while the front squat calibrated without confirming a formal reference. Model/runtime replacement was not shipped. These are exploratory diagnostics, not controlled speed comparisons or proof that changing the model alone is sufficient.

The [failure classification](recognition-failure-analysis.md) distinguishes directly diagnosed idle loss and stale-position suppression from observed scene properties whose causal contribution remains unresolved: cuts between views, high camera position, and overlapping people/equipment. Corresponding remedies and future work are recorded separately. Short/cropped recordings are input-boundary checks, not extra accuracy successes. Independent joint/identity annotation, continuous-shot evaluation, target retention and live-camera recordings remain necessary.

## Verification and reproducibility

All decoding, inference, program checks, builds and browser rendering ran on allocated HPC compute nodes. The final candidate passed 213 tests across 33 files, a production build and 11 browser scenarios, including the actual packaged facilitator flow and packaged video transport checks. These are functional checks, not real-time or participant-benefit measurements.

There are 50 primary fresh application runs over 36 distinct files: eighteen development candidates, fourteen additional files in both versions, and four historical positive/short controls in the candidate. Development and positive-control baselines reuse the prior d569a33 actual application captures with their recorded source hashes checked against that checkout. All 36 actual input files were checked against their published hashes. Both additional variants run fresh with separate caches. The same unchanged full pose model and runtime are used for production comparisons. Exploratory probes, cancelled candidates and infrastructure-failed runs are excluded from the primary score and described in the validation notes.

The primary audit first reproduces each actual UI count from its captured observations, then locates confirmations in the reference windows. Trace-only summaries are not the scoring authority: count-only repetitions can lack a wrist trace but still have a valid counter event. All old matched windows, misses and unmatched detections are retained in the [comparison](results/recognition-continuity-comparison.json).

Use the [source manifest](results/recognition-continuity-evaluation-sources.json), [candidate freeze](results/recognition-continuity-freeze.json), [application records](results/recognition-continuity-application-check.json) and [validation record](results/recognition-continuity-validation-check.json). Run `check-real-video-cohort.mjs` on complete prepared files in separate checkouts, then `audit-cohort-counts.mjs` on the captured application observations. [Failure cases](results/recognition-continuity-failure-cases.json) retain per-clip before/after windows and remedy status; [diagnostics](results/recognition-continuity-diagnostics.json) retain unshipped model/running-mode outcomes.

The [contribution scope](contribution-scope.md) credits the existing recognition, original interaction and original video-evaluation foundation. This stage adds specific training-flow extensions, bounded repairs and supplementary failure research; it does not establish that users train better or that every camera view is reliable.
