/** Replaces names between percent signs, such as `%settings.title%` or `%row%`, with their texts or numbers. */
export const fill = (template: string, texts: object) => template.replace(/%([a-z][\w.]*)%/g, (_, name: string) => {
  const text = name.split(".").reduce((part: any, key) => part?.[key], texts);
  if (text === undefined) throw new Error(`There is no text called "${name}".`);
  return text;
});
