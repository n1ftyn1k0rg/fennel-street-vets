// Shares both reads with every site: they return only what the public page shows, and are
// told nothing about who is asking.
import { ACTIONS } from "../js/shared-reads.js";

export function registerActions(actions) {
  for (const action of ACTIONS) {
    actions.register({ ...action, availability: "bridge", callerOrigins: ["*"] });
  }
}
