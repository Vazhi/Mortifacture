// Schema77 occupation predicate. Shared identity and pause reads keep their
// existing contracts. Unpaid work remains interruptible where its actor permits.
import {worker,lichJob} from "./thermal-opening-state.mjs";

export const completionLocked = (v, id) =>
  !!worker(v, id)?.titanId || (lichJob(v)?.actors.includes(id) ?? false);
