// Strips markdown code fences (```jsx, ```css, ```markdown, ...) from AI output.
export function stripCodeFences(text) {
  if (!text) return '';
  return text.replace(/```[a-zA-Z]*/g, '').trim();
}
