/* Turn taxonomy keys like price_range / mid_range into words people use. */

const VALUE_LABELS: Record<string, string> = {
  budget: "Budget",
  mid_range: "Mid-range",
  premium: "Premium",
  luxury: "Luxury",
  standard: "Standard",
  sci_fi: "Sci-fi",
  science_fiction: "Sci-fi",
  "t-shirts": "T-shirts",
  nintendo_switch: "Switch",
  pc: "PC",
  iOS: "iOS",
  business_casual: "Smart casual",
  formal_wear: "Formal",
  comfort: "Comfort first",
  noise_cancellation: "Noise cancelling",
  small_appliance: "Small appliances",
};

const ATTRIBUTE_SUFFIX: Record<string, string> = {
  price_range: "price",
  style: "style",
  skin_type: "skin",
};

export function sentenceCase(raw: string) {
  const s = raw.replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function valueLabel(value: string) {
  return VALUE_LABELS[value] ?? sentenceCase(value);
}

/* "price_range", "premium" -> "Premium price"; "genre", "mystery" -> "Mystery" */
export function humanize(attribute: string, value: string) {
  const v = valueLabel(value);
  const suffix = ATTRIBUTE_SUFFIX[attribute];
  return suffix ? `${v} ${suffix}` : v;
}

export function attributeLabel(attribute: string) {
  return sentenceCase(attribute);
}
