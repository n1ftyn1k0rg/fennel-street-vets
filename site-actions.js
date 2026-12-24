// The page's actions for its own assistant. bridge/bridge-actions.js shares the same two
// with other sites.
import { ACTIONS } from "./js/shared-reads.js";

export function registerActions(actions) {
  for (const action of ACTIONS) actions.register(action);
}
