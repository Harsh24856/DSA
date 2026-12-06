import type { GModule } from "../types.ts";
import { REASONING_MODELS } from "../modules/s10/reasoning-models.ts";
import { MIXTURE_OF_EXPERTS } from "../modules/s10/mixture-of-experts.ts";
import { VISION_LANGUAGE } from "../modules/s10/vision-language.ts";

export const MODULES_10: Record<string, GModule> = {
  "reasoning-models": REASONING_MODELS,
  "mixture-of-experts": MIXTURE_OF_EXPERTS,
  "vision-language": VISION_LANGUAGE,
};
