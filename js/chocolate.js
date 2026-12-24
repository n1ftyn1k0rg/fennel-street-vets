// How much of chocolate's toxin a dog has eaten, and what the published figures say about it.
// The doses and signs are from the Merck Veterinary Manual, "Chocolate Toxicosis in Animals"
// (full review Sept 2024, updated Feb 2026). Scaling by cocoa percentage is our own estimate.
// The model never does this arithmetic.

export const SOURCE = {
  title: "Merck Veterinary Manual, Chocolate Toxicosis in Animals",
  url: "https://www.merckvetmanual.com/toxicology/food-hazards/chocolate-toxicosis-in-animals",
};

export const REAL_EMERGENCY_LINE =
  "This clinic is made up. In a real emergency call your own vet, or ASPCA Poison Control at (888) 426-4435 (US, 24 hours, a fee may apply).";

// Methylxanthines (theobromine plus caffeine) in mg per gram. Dark is listed as 5.3 to 5.6:
// the higher figure is used.
export const TYPES = {
  white: { label: "White chocolate", mgPerGram: 0.04 },
  milk: { label: "Milk chocolate", mgPerGram: 2.3 },
  dark: { label: "Dark chocolate", mgPerGram: 5.6 },
  baking: { label: "Unsweetened baking chocolate", mgPerGram: 15.5 },
  cocoa_powder: { label: "Cocoa powder", mgPerGram: 28.5 },
};

// A bar's cocoa percentage is roughly its share of unsweetened chocolate. Not used for white
// chocolate, whose percentage is cocoa butter.
const TYPES_WITH_PERCENT = ["milk", "dark"];

// Lowest dose in mg per kg of dog for each level, highest first.
export const LEVELS = [
  {
    level: "seizures", from: 60, callNow: true,
    meaning: "At 60 mg/kg and above, seizures are reported.",
    advice: "This is an emergency. Call a vet now and get ready to leave.",
  },
  {
    level: "heart", from: 40, callNow: true,
    meaning: "From 40 mg/kg, effects on the heart are reported. From 60, seizures are.",
    advice: "This is an emergency. Call a vet now, even if the dog looks well.",
  },
  {
    level: "mild_signs", from: 20, callNow: true,
    meaning: "Around 20 mg/kg, vomiting, diarrhea and thirst are reported.",
    advice: "Call a vet now. Do not wait for signs to start.",
  },
  {
    level: "below_usual_signs", from: 0, callNow: false,
    meaning: "This is below 20 mg/kg, where mild signs usually begin. Some dogs react to less.",
    advice: "Ring a vet to check, and call at once if the dog vomits, trembles or cannot settle.",
  },
];

const refuse = (field, reason) => ({ ok: false, field, reason });
const within = (value, low, high) => typeof value === "number" && value >= low && value <= high;

/** Estimate the dose for one dog. Refuses bad input with {ok: false, field, reason}. */
export function checkChocolate({ type, grams, dogKg, cocoaPercent } = {}) {
  if (!Object.hasOwn(TYPES, type)) {
    return refuse("type", "We can only estimate chocolate: white, milk, dark, baking chocolate or cocoa powder. For anything else, call a vet.");
  }
  if (!within(grams, 0.1, 5000)) {
    return refuse("grams", "Give the amount eaten in grams, from 0.1 to 5,000.");
  }
  if (!within(dogKg, 0.5, 120)) {
    return refuse("dogKg", "Give the dog's weight in kilograms, from 0.5 to 120.");
  }
  if (cocoaPercent != null && !within(cocoaPercent, 1, 100)) {
    return refuse("cocoaPercent", "Give the cocoa percentage from the wrapper, from 1 to 100, or leave it out.");
  }
  const usesPercent = cocoaPercent != null && TYPES_WITH_PERCENT.includes(type);
  const fromPercent = usesPercent ? TYPES.baking.mgPerGram * (cocoaPercent / 100) : 0;
  const mgPerGram = Math.max(TYPES[type].mgPerGram, fromPercent);
  const dose = (grams * mgPerGram) / dogKg + 1e-9; // 1e-9 absorbs float error at a threshold
  const found = LEVELS.find((entry) => dose >= entry.from);
  return {
    ok: true,
    eaten: `${grams} g of ${TYPES[type].label.toLowerCase()}${usesPercent ? `, ${cocoaPercent}% cocoa` : ""}`,
    dogKg,
    // Rounded down, so the number shown never reaches a threshold the level did not.
    doseMgPerKg: Math.floor(dose * 10) / 10,
    level: found.level,
    callNow: found.callNow,
    meaning: found.meaning,
    advice: found.advice,
    timing: "Signs usually start 6 to 12 hours after eating, so a dog that looks fine may not be. Tell the vet when it happened: making a dog vomit is mostly considered within about 2 hours, and only a vet should decide that.",
    caution: type === "dark" && !usesPercent
      ? "If the wrapper shows a cocoa percentage, check again with it. A 70% bar holds about twice this estimate."
      : null,
    realEmergencyLine: REAL_EMERGENCY_LINE,
    source: SOURCE,
  };
}
