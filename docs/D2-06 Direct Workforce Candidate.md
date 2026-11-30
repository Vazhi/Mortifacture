# D2-06 — direct workforce control

Candidate commit: 8d6cafb43bb27b007114dfff40619943c7a9127c. [Standalone HTML](https://github.com/Vazhi/Mortifacture/blob/8d6cafb43bb27b007114dfff40619943c7a9127c/prototype/web/mortifacture-D2-06.html). [Native regression](https://github.com/Vazhi/Mortifacture/actions/runs/46326923233). [Portrait acceptance](https://github.com/Vazhi/Mortifacture/actions/runs/46326923254).

## D2-05 owner observations and record

Owner requested immediate interruption of worker actions, automatic reassignment from remains collection when needed, and automatic single-use sacrifice. Owner reported the sacrifice button was greyed out without an understandable reason. Session duration 193.871s, 8 births, 66 collections, 8 study completions, 0 sacrifices, 61 unused remains, 2 mana. Two study-assigned workers qualified; the old chooser required manual unassignment even when study had completed. No rejected requests were logged because disabled controls never submitted requests.

## Implementation

Immediate worker interruption releases reservations and both participants of a teaching job, without outputs, successful history credit or physical wear. Plus prefers an eligible idle worker, then a collector in the same capability category. Minus leaves the worker available. No unrequested transfers out of specialist tasks. Lich switching remains deferred; first-come resource reservation unchanged. Sacrifice selects a qualified donor at admission (not at click time when queued), interrupts routine work, commits one form, and stops after completion. Stop preserves the living donor and restores its assignment. No chooser or preliminary unassignment. The disabled action explains the required qualification. Current recipe-specific ranking preserves excess history: normalized surplus above required minima is minimized; ties prefer ordinary architecture, lower integrity, lower effort, stable ID. This numerical policy is provisional. No sacrifice can interrupt an existing lich commitment. Manual dismantle at the technical cap remains separate.

## Verification

20/20 direct scoped assertions and native scoped execution passed. Replaying the owner's D2-05 sequence under new semantics yielded 59 unused remains and two eligible assigned workers; the single sacrifice command produced one imprint, left seven workers, cleared selection and replayed exactly. This is a counterfactual replay, not a new human session. Full native and portrait results are tracked at the pinned workflows above. D2-05 historical artifact preserved. Revised save schema awakening-history-2 rejects older saves; start fresh. No change in economy rates or advanced affinity routes; excess remains and broader history balance remain unresolved.
