# FitPal Live Coach MVP

On this Mac, double-click **Start_FitPal_MVP.command** in the FitPal folder. It opens the live lat pulldown page in Chrome and starts the existing local Qwen runtime if available. If starting from source on a different checkout, install dependencies and prepare the pose model and production build using the UI README. The model setup for another Apple-silicon Mac is documented in [local-coach.md](local-coach.md).

## Try the webcam path

1. Allow camera permission. Keep both hands, shoulders, ears, and hips in frame with a fixed, near-front view. Complete the usual three calibration reps. The coach does not block calibration or training. Use side view only for the separate torso-swing check.
2. Track the live counter and motion overlays. Click **画中分析** for the on-video data, optionally turn on **骨架**. The two new checks do not alter the rep count.
3. Click **结束这一组**. The result immediately shows one next-set cue. A validated Qwen response can refine it in place, with the **本地 AI 教练** label. If the coach cannot respond, the original cue stays. Select a numbered rep and expand **查看肩线与耸肩依据** where evidence is available.
4. Select **开始第 2 组** to continue without recalibrating unless the view changed. End the session before opening another camera app that requires exclusive use.

MediaPipe Pose Landmarker Full runs in the browser on one person and sends no video to Qwen. The fixed-view rules label an above-line grip proxy from both wrists and repeated shoulder elevation relative to the ears and torso. The shoulder baseline uses accepted calibration cycles, so the calibrating reps should not contain substantial shrug. Small effects and unsupported views can be unassessed. This is a webcam prototype, not a bar detector or a validated form grader.

The set policies use a camera-visibility cue first, then a side-view torso-swing cue where available, then the most frequent new front-view issue (shoulder shrug wins a tie), then the existing elbow-range cue. On a clean set FitPal confirms the count and does not invent a correction. The model selects a grounded observation and next-set action from allowable phrases, and FitPal rejects a response that changes the evidence.

For the presentation, the screen recording should show the live count, the **结束这一组** transition, and a selected rep with its evidence and AI badge. This MVP does not make either of the requested final presentation recordings.

To run automated checks with the actual Qwen weights (no HTTP service needed), run `FITPAL_VERIFY_QWEN=1 npm test` in `ui`. The front-view geometry checks use controlled landmark sequences; they are not validation on new webcam footage.
