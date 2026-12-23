// Schema77 occupation predicate. Shared identity and pause reads keep their
// existing contracts. Unpaid work remains interruptible where its actor permits.
import {worker,lichJob} from "./thermal-opening-state.mjs";

/** Checks whether an actor belongs to a titan or participates in the lich job. Unlike locked, this predicate does not consider prepaid job status. */
export const completionLocked = (v, id) =>
  !!worker(v, id)?.titanId || (lichJob(v)?.actors.includes(id) ?? false);
