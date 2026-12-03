# Front-view pulldown replay status

The two product claims need their own real-video checks. A detected short elbow-angle range is not a positive example of the grip-height rule. A shoulder rising at the very top of a rep is not a positive example of shrug during descent or near the bottom.

## Current evidence

- Screened 27 local candidate files using frames extracted at five positions throughout each video. These are files, not 27 distinct people or independent sessions. The YMove MP4 and WebM are the same original. Several other files show overlapping creators or sessions. This was a source and framing audit, not MediaPipe inference or a measurement of accuracy.
- Two existing clips were suitable as known unsupported-view controls right away. The YMove rep counts use a fixed strict side profile. The Life Time view is rear and the hips are cropped. Their manually defined bottom-to-return windows are in [front-form-video-controls.json](results/front-form-video-controls.json). The main release benchmark does not count either as a successful positive video.
- GO4IT is useful to show counting, but is a rear view rather than the required front setup. Dynamic Fitness is frontal but has two independent handles. Adelaide switches angles. Some stock clips have cropped wrists, few complete cycles or a moving camera. These are not ready, matched positives for either new feature.
- The local DeltaBolic mistake clip depicts bottom shrug but switches views and has only one complete cycle in the existing source annotation. It cannot supply a three-rep matching reference and a held-out positive. It is the same source as the linked Commons copy, not a second data point.
- The production video attempt stopped at Chromium launch in this execution environment, before the first frame. The receipt is [front-form-video-smoke.json](results/front-form-video-smoke.json). No video-level recall or false-alarm result exists for either new feature.

| Public lead | What it provides, and why it is not counted yet |
| --- | --- |
| [DeltaBolic / Commons, Common Lat Pulldown Mistakes](https://commons.wikimedia.org/wiki/File:Common_Lat_Pulldown_Mistakes.webm) | Explicit bottom-shrug demonstration. Already represented by the edited local clip. No matching start-to-finish calibration. |
| [DeltaBolic, 2025 mistakes](https://www.youtube.com/watch?v=KK-6hcBLCqY) | Source description identifies shoulder shrug. Exact complete reps and front-view calibration still need screening. |
| [Lat Pulldown: Proper Form and Engagement](https://www.youtube.com/watch?v=RMJbfGKxvIQ) | Includes discussion of shrugging. Treat as a source lead until the relevant frame sequence is independently annotated. |
| [Jay Cutler demo covered by Men's Fitness](https://www.mensfitness.com/news/jay-cutler-shares-the-most-common-lat-pulldown-mistakes-and-how-to-fix-them) | The article identifies not pulling low enough. Full clip, usable camera angle and matching calibration not established. |

## How to get meaningful video results

Record or acquire 10–20 independently recorded examples per error. The same recording may contribute to both error cohorts if it contains separate clear labeled examples. Mirrors, resizes, or excerpts from the same recording use one source ID. Reserve entire recordings as untouched test data before changing thresholds.

A useful clip shows three normal calibration reps and then test reps from the same camera position. In the test part, label each full top-to-top cycle as positive, negative, or unassessable **separately for each error**. Add good-form controls and challenging negatives such as head movement, overhead-only shrug, occluded wrists, or side-view footage. Label RGB before running the detector. Do not use short elbow range alone as a label for bar height, or trainer commentary alone as a visible shrug label.

The browser runner [check-front-form-videos.mjs](../ui/scripts/check-front-form-videos.mjs) uses the production MediaPipe tracker, counting engine and policy, and requests a real local Qwen response when there is a cue. It retains unmatched counts and alerts and records missed reps or withheld decisions separately. The default target is 10 separately recorded positives per category. It also requires observed specificity on negatives, not just positive recall. These are engineering acceptance criteria, not an estimate of a population or assurance of a live take.

Run from `ui` with the existing dev server and Qwen available on loopback:

```sh
node scripts/check-front-form-videos.mjs \
  --manifest ../docs/results/front-form-video-controls.json --validate-only

node scripts/check-front-form-videos.mjs \
  --manifest /absolute/path/annotated-videos.json \
  --output /absolute/path/replay-results.json
```

Use the controls manifest as the schema example. `calibrationEndSec` marks the last calibration cycle before test reps. The three numbers on each rep are start, bottom and return times. `--validate-only` checks files and labels and reports sample coverage; it runs no model. A completed browser result is required for performance claims.
