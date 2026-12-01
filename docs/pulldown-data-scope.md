# Pulldown data scope · 高位下拉材料范围

**The previous 25/36 result is not a high-pulldown accuracy result and must not be used as one.** Its eighteen-file source list contains twelve entries labelled lat pulldown and six squats, each routed to its selected exercise. A later visual audit also found that one of the twelve labels is not sufficiently supported by the footage. Historical JSON files are retained for traceability; their pooled denominator is superseded for claims about pulldowns.

## What qualifies · 先确认实际动作

**Positive pulldown material must visibly support an overhead pull with elbow flexion and a return, not merely a filename or stock-site title.** A horizontal pull toward the torso, a squat, an unidentifiable close-up, a static pose or an incomplete fragment cannot supply missed positive pulldown repetitions. Pulldown machine variants, mixed demonstrations, camera cuts, cropped joints and short clips are separately labelled. Motion identity does not prove correct technique or sufficient evidence for every measurement.

**The audit inspected eighteen timestamped frames spanning each of twenty-eight previously pulldown-labelled files across the development and supplementary lists.** Frame extraction ran on HPC. These sheets support motion/scene screening, not new exact repetition labels, proof of continuity between samples or independent human ground truth. The [reviewed input register](results/pulldown-reviewed-inputs.json) records screening and restrictions. No new recognition accuracy is claimed by this reclassification.

## Corrections · 撤回不成立的漏数解释

**Mixkit 100549 is quarantined as unconfirmed motion, resembling a horizontal row.** Across the reviewed images, the arms extend forward and retract toward the torso; a clear overhead starting position is absent. The source title alone is not sufficient to call it a lat pulldown. Its observed application outcome remains “calibration incomplete,” but the previous claim that this represents two missed pulldown repetitions is withdrawn. It is retained as an unresolved/non-target input example, not silently deleted or relabelled to improve a score.

**Adelaide Parks is an outdoor pulldown-machine variation with visible camera cuts.** Counting the first three cycles across different shots as one calibration sequence is not justified for this application. Its two old “missed” formal windows require fresh, shot-specific reference annotation before scoring. Incomplete calibration across a cut is not by itself a counting bug.

**Future Fitness contains movement instruction followed by a “COMMON MISTAKES” segment.** Its motion is pulldown-related, but the file is not a homogeneous standard demonstration. Shot continuity and reference boundaries need review before treating the whole recording as one positive accuracy sequence. Existing application events remain recorded; the material is kept separately from clean continuous demonstrations.

**Pexels 3209802 is too tightly cropped to establish the full movement from the reviewed images.** It already had no reliable count reference. It remains unscorable and cannot support a missed-repetition claim. The mistakes montage, short clips and clips with only the three reserved calibration cycles likewise do not supply formal-count denominators.

## What remains supported · 可以保留的具体事实

**The GO4IT rear-view demonstration visibly contains overhead pulldowns, and the current application confirms its four existing post-calibration references.** Pexels 35585697 also visibly contains overhead-to-chest pulldowns; the current application confirms the last two of five existing formal reference windows. Three earlier windows remain unmatched under that provisional annotation. The moving view and delayed calibration remain explicit conditions; this is not a general accuracy estimate.

**Separating only the old exercise labels gives 14/21 for pulldown-labelled entries and 11/15 for squats, but even 14/21 is not an approved corrected benchmark.** It still includes the ambiguous Mixkit input and the shot-boundary issue above. Removing questionable cases and advertising the resulting higher percentage would conflate a denominator correction with an algorithm improvement. There is therefore no replacement aggregate accuracy claim in this audit.

**The earlier “eleven missed” headline cannot remain a pulldown failure count.** Four references belonged to squats, two to the now-quarantined Mixkit input, two to the cut-containing Adelaide recording, and three to the Pexels recording with confirmed pulldown motion. Raw results remain available, but only appropriately classified and revalidated references may support future positive pulldown scoring.

## Future evaluation · 后续怎样核对

**Use the reviewed register to choose motion-confirmed pulldown inputs, then mark continuous shots and complete cycles before running the system.** Reserve three calibration cycles within the same valid continuous setup; retain subsequent eligible references, incomplete motions, unobservable intervals and any extra confirmations separately. If there are not enough cycles, report insufficient input rather than a missed repetition. Independent human review of motion identity and time windows remains needed for a formal accuracy claim. Squats and rows may be tested under their own supported paths or explicitly as non-target inputs, but never counted as missed pulldowns.
