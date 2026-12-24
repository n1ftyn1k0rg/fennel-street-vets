// The two reads this site offers. Neither touches the page or anything about a visitor.
import { checkChocolate, TYPES } from "./chocolate.js";
import { clinicInfo } from "./clinic.js";

export const ACTIONS = [
  {
    name: "check_chocolate",
    description: "Work out how serious it is that a dog ate chocolate. Call it for every chocolate question, and never do this sum yourself. It needs the kind, the grams eaten and the dog's weight in kg. If one is missing, say which. If the wrapper gives a cocoa percentage, pass it: it can double the result. Returns the dose in mg/kg, whether to call a vet now, the advice, the timing and the source, or ok false with a reason. It covers chocolate only.",
    effect: "read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["type", "grams", "dogKg"],
      properties: {
        type: { type: "string", enum: Object.keys(TYPES), description: "Kind of chocolate. Use dark for semisweet." },
        grams: { type: "number", description: "Grams eaten. One ounce is 28.35 g." },
        dogKg: { type: "number", description: "Dog's weight in kg. One pound is 0.4536 kg." },
        cocoaPercent: { type: "number", description: "Cocoa percentage from the wrapper. Leave it out if not given." },
      },
    },
    execute: checkChocolate,
  },
  {
    name: "get_clinic_info",
    description: "Read the clinic's phone number, hours, whether it is open now, and what to do when it is closed. Call it before answering about any of these.",
    effect: "read",
    inputSchema: { type: "object", additionalProperties: false, properties: {} },
    execute: () => clinicInfo(),
  },
];
