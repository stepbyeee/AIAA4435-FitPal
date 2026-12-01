# Current video demonstration · 当前录像实跑

**The unchanged application was rerun on three existing recordings on 2026-12-01.** This checks how the actual interface behaves on a working example, a partial counting failure and a subsequently quarantined non-confirmed-motion input. It does not replace the eighteen-file cohort, introduce unseen data or establish real-time camera performance. All inference, screen recording and browser checks ran on allocated HPC compute nodes. Source media and full screen recordings remain in the evaluation workspace; screenshots and compact outcomes are included here.

## Working example · 正常示范

**GO4IT rear view confirmed all four formal reference repetitions.** Seven complete reference cycles include three reserved for calibration. Confirmations at approximately 21.87, 27.60, 33.00 and 38.60 seconds match the four existing formal windows without extra confirmations. The original elbow-angle display appears alongside range and whole-repetition timing. Torso tilt remains unavailable when the view does not support it.

![Actual running application: original elbow angles and added process charts](images/current-video-normal.png)

## Partial failure · 仍有漏数

**Pexels 35585697 confirmed two of five formal references.** The confirmations at approximately 13.27 and 14.60 seconds match the last two windows. Three earlier formal references remain missed. A rendered result page and available timing charts must not be mistaken for complete recognition.

![Actual result: two confirmations, with three reference movements still missed](images/current-video-missed.png)

## Quarantined input · 动作未确认材料

**Mixkit 100549 ended without calibration, but this is no longer reported as a pulldown recognition failure.** Visual review found forward extension and retraction toward the torso without a clear overhead starting position. The file is quarantined as unconfirmed/row-like motion. Its previous two-reference positive-pulldown denominator is withdrawn; see the [scope correction](pulldown-data-scope.md). The screenshot remains to explain the correction.

![Unconfirmed-motion input: calibration incomplete does not establish missed pulldowns](images/current-video-calibration.png)

## Interpretation and provenance · 结果范围

**None of the three replays wrote personal training history or persistent EXP.** The first combined job completed and saved the first two cases, then reached its allocation limit during the third. The third was rerun from the beginning in a separate completed job; the interrupted portion was not scored. Runtime includes analysis and screen-recording overhead and is not a device latency benchmark. See the [compact outcomes](results/current-video-demonstration.json), [source list](results/training-video-cohort-sources.json) and [full previous cohort](recognition-continuity.md).

**Missed repetitions predate the interactive-training extension, but the current misses cannot all be attributed to that earlier state.** The [pre-extension report](https://github.com/stepbyeee/AIAA4435-FitPal/blob/1bfd47a/docs/pulldown-recall-rules.md) already documents failures. There is no matched eighteen-file pre-extension run under the current evaluation conditions. The later 18/36, 20/36, 22/36 and 25/36 progression describes successive development versions, not a measured pre-handoff/post-handoff comparison.

**The pooled historical totals mentioned above are superseded for pulldown accuracy claims by the [motion-scope audit](pulldown-data-scope.md).**
