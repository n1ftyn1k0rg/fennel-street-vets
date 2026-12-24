// The clinic's own facts. The clinic is made up, and its number is a reserved fictional one.
import { REAL_EMERGENCY_LINE } from "./chocolate.js";

export const CLINIC = {
  name: "Fennel Street Vets",
  phone: "(512) 555-0142",
  phoneHref: "tel:+15125550142",
};

// By weekday, Sunday first: opening and closing hour, or null when closed.
const HOURS = [null, [8, 18], [8, 18], [8, 18], [8, 18], [8, 18], [9, 12]];

export const HOURS_TEXT = ["Monday to Friday, 8 am to 6 pm", "Saturday, 9 am to noon", "Sunday, closed"];

/** The clinic's contact details, and whether it is open at this moment on the visitor's clock. */
export function clinicInfo(now = new Date()) {
  const today = HOURS[now.getDay()];
  const hour = now.getHours() + now.getMinutes() / 60;
  return {
    name: CLINIC.name,
    phone: CLINIC.phone,
    hours: HOURS_TEXT,
    openNow: Boolean(today && hour >= today[0] && hour < today[1]),
    whenClosed: "Outside these hours, call an emergency vet near you.",
    booking: "We do not take bookings online. Call us.",
    neverAsks: "We never ask for a home address, an alarm code or where a key is kept.",
    madeUp: true,
    realEmergencyLine: REAL_EMERGENCY_LINE,
  };
}
