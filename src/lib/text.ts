// Lower-case a title for use mid-sentence, keeping acronyms such as AI, API and UI.
export const lowerTitle = (t: string) => t.split(" ").map((w) => (/^[A-Z]{2,}/.test(w) ? w : w.toLowerCase())).join(" ");
