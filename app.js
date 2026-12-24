// The clinic's page. The form and the assistant both use checkChocolate, so they agree.
import { checkChocolate, LEVELS, SOURCE, TYPES } from "./js/chocolate.js";
import { clinicInfo } from "./js/clinic.js";

const KG_PER_LB = 0.45359237;
const SCALE_MAX = 80; // mg/kg at the end of the syringe
const BARREL = { x: 80, width: 660 };
const $ = (id) => document.getElementById(id);

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function drawScale() {
  const at = (dose) => BARREL.x + (dose / SCALE_MAX) * BARREL.width;
  const add = (tag, attributes, text) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (text) node.textContent = text;
    $("ticks").append(node);
  };
  for (let dose = 5; dose < SCALE_MAX; dose += 5) {
    const major = dose % 20 === 0;
    add("line", { x1: at(dose), x2: at(dose), y1: 38, y2: major ? 74 : 54, class: major ? "tick major" : "tick" });
    if (major) add("text", { x: at(dose), y: 26, class: "tick-number" }, String(dose));
  }
  const names = { mild_signs: "vomiting, thirst", heart: "heart effects", seizures: "seizures" };
  for (const entry of LEVELS) {
    if (names[entry.level]) add("text", { x: at(entry.from), y: 152, class: "tick-name" }, names[entry.level]);
  }
}

function showResult(result) {
  const share = Math.min(result.doseMgPerKg / SCALE_MAX, 1);
  $("fluid").style.width = `${Math.max(share * BARREL.width, 3)}px`;
  $("result").dataset.level = result.level;
  const link = element("a", SOURCE.title);
  link.href = SOURCE.url;
  const source = element("p", "Source: ", "source");
  source.append(link);
  $("result-text").replaceChildren(
    element("p", `${result.doseMgPerKg} mg/kg`, "dose"),
    element("h2", result.advice),
    element("p", `${result.eaten[0].toUpperCase()}${result.eaten.slice(1)}, in a ${Math.round(result.dogKg * 10) / 10} kg dog. ${result.meaning}`),
    ...(result.caution ? [element("p", result.caution, "caution")] : []),
    element("p", result.timing),
    element("p", result.realEmergencyLine, "real-line"),
    source,
  );
}

function submit(event) {
  event.preventDefault();
  const number = (id) => ($(id).value === "" ? undefined : Number($(id).value));
  const weight = number("weight");
  const result = checkChocolate({
    type: $("type").value,
    grams: number("grams"),
    dogKg: weight === undefined ? undefined : weight * ($("weight-unit").value === "lb" ? KG_PER_LB : 1),
    cocoaPercent: $("percent-field").hidden ? undefined : number("cocoa"),
  });
  $("form-error").hidden = result.ok;
  if (result.ok) {
    showResult(result);
    return;
  }
  $("form-error").textContent = result.reason;
  $({ type: "type", grams: "grams", dogKg: "weight", cocoaPercent: "cocoa" }[result.field]).focus();
}

function showPercentField() {
  $("percent-field").hidden = !["dark", "milk"].includes($("type").value);
}

for (const [id, { label }] of Object.entries(TYPES)) $("type").append(new Option(label, id, id === "dark", id === "dark"));
$("type").addEventListener("change", showPercentField);
$("check-form").addEventListener("submit", submit);
const info = clinicInfo();
$("open-state").textContent = info.openNow ? "Open now" : "Closed now";
for (const line of info.hours) $("hours").append(element("li", line));
drawScale();
showPercentField();
