/** Two names are one skill when they match ignoring case and spaces: "UX writing" is "uxwriting". */
export const skillKey = (name: string): string => name.toLocaleLowerCase().replace(/\s+/g, "");

export const sameSkill = (a: string, b: string): boolean => skillKey(a) === skillKey(b);
