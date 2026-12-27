import { defineAgent, defineDynamic } from "eve";
import {
  findLatestPaiTextModelRoute,
  PAI_DEFAULT_TEXT_MODEL_ID,
  resolvePaiTextModelId,
} from "@/lib/pai-models";

export default defineAgent({
  model: defineDynamic({
    fallback: PAI_DEFAULT_TEXT_MODEL_ID,
    events: {
      // `step.started` is the dynamic resolver scope that receives the turn's
      // ephemeral clientContext message (`Client context: {...}`). Session and
      // turn scopes do not expose that message in their resolve context.
      "step.started": (_event, ctx) => {
        const route = findLatestPaiTextModelRoute(ctx.messages);
        return route ? { model: resolvePaiTextModelId(route) } : null;
      },
    },
  }),
});
