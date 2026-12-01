# Merge verification · 合并前核查

**The interactive-training branch was reviewed against its existing project foundation on 2026-12-01.** The application under test is `6c448a243a9e73aad1d5f5c97e0f67ff041095a4`; the subsequent change only corrects and extends documentation and evidence. Plans, per-set snapshots, advice and source review, history compatibility, replay isolation, recording transport, calibration continuity and arm association were checked. No confirmed blocking application defect was found in this review. The material finding was an invalid interpretation of mixed and partly unconfirmed video references, corrected in the [data-scope audit](pulldown-data-scope.md).

## Functional checks · 功能检查

**All execution used allocated HPC compute nodes.** Job 951320 passed 219 tests across 33 files and a production build. Job 951341 passed seven browser scenarios: overlay/side-view layout, demo exit, manual history, privacy, source label/back navigation, camera denial and classroom summary. It also completed the three-set simulated-camera workflow: targets 10/8/6, loads 35/30/unrecorded, separate observation focuses and a final return target of 0.5 seconds persist without rewriting prior sets. This verifies application behavior, not motion-measurement accuracy or participant benefit.

**Ordinary and chunked browser recordings reached the expected short-input result.** The chunked WebM initially reported infinite duration; upload and analysis nevertheless completed with insufficient-calibration messaging. No speculative application patch was added. Job 951450 also passed full, bounded, open-ended, suffix, invalid and HEAD requests against the actual packaged classroom archive. An earlier run passed those checks but failed temporary-directory cleanup; the runner cleanup was corrected and the job rerun successfully. That infrastructure failure is not a recognition result.

## Evidence scope · 录像依据

**The existing three-file application demonstration retains success, a counting gap and an input-label correction.** GO4IT matches four existing formal references; Pexels 35585697 matches two of five provisional formal windows. Mixkit 100549 is unconfirmed/row-like motion and no longer supplies two positive pulldown misses. These are not three new independent test subjects. The [demonstration report](current-video-demonstration.md) keeps actual screenshots and compact outcomes.

**Job 951412 sampled eighteen timestamped images from each of twenty-eight previously pulldown-labelled files.** Twenty-six support the pulldown family, while Mixkit and the tight Pexels 3209802 close-up remain unconfirmed. Motion screening does not establish exact repetition truth, correct technique, continuous shots or suitability of every variant. Edited, instructional, cropped and short material has explicit restrictions in the [reviewed register](results/pulldown-reviewed-inputs.json). The historical 25/36 and label-only 14/21 are not approved pulldown accuracy figures; no replacement aggregate improvement is claimed.

**Job 951584 verified all twenty-eight prepared input identities and all 125 application source/configuration files against the tested snapshot.** The local illustrated reading copy also passed desktop/mobile overflow checks, decoding of all 44 illustrations across 24 sections and playback of three recordings. The source files on the local branch match that same snapshot. See the [compact verification record](results/merge-verification.json).

## Limits · 仍未解决

**Recognition reliability, independent reference annotation and participant benefit remain open.** The Pexels reference gap is retained; edited footage needs continuous-shot reannotation, and uncertain motion must be resolved before positive scoring. Synthetic flow checks and a successful build do not establish real-time performance on all devices or accurate bilateral estimates in arbitrary views. Existing EXP and wardrobe rules are unchanged. Historical experiment files remain intact so the scope correction is auditable.
