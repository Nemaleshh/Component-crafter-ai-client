import api from './api';
import { stripCodeFences } from '../utils/code';

const SYSTEM_CONTEXT = {
  hook: 'You are a senior React developer. Output ONLY raw React Hook code (e.g., function useSomething() {...} export default useSomething;). Do not include markdown formatting.',
  component: 'You are a senior React developer. Output ONLY raw JSX/React code. Use inline styles for styling. Do not include markdown formatting or explanations. End the code with render(<ComponentName />);',
};

// Every AI action maps to an endpoint, an optional extra request body and the
// kind of result it produces ('code', 'css', 'readme' or 'analysis').
export const AI_ACTIONS = {
  improve: { endpoint: '/ai/improve', result: 'code' },
  responsive: { endpoint: '/ai/responsive', result: 'code' },
  fix: {
    endpoint: '/ai/improve',
    result: 'code',
    body: { prompt: 'Fix any existing syntax errors, bugs, or warnings in this code.' },
  },
  accessibility: { endpoint: '/ai/accessibility', result: 'analysis' },
  seo: { endpoint: '/ai/seo', result: 'analysis' },
  performance: { endpoint: '/ai/performance', result: 'analysis' },
  explain: { endpoint: '/ai/explain', result: 'analysis' },
  hooks: { endpoint: '/ai/hooks', result: 'analysis' },
  css: { endpoint: '/ai/css', result: 'css' },
  readme: { endpoint: '/ai/readme', result: 'readme' },
};

export async function runAiAction(action, code, signal) {
  const config = AI_ACTIONS[action];
  if (!config) return null;

  const res = await api.post(config.endpoint, { code, ...config.body }, { signal });
  const result = res.data.result;

  return {
    result: config.result,
    value: config.result === 'analysis' ? result : stripCodeFences(result),
  };
}

export async function generateComponent(prompt, promptType, signal) {
  const res = await api.post(
    '/ai/generate',
    { prompt, code: SYSTEM_CONTEXT[promptType] || SYSTEM_CONTEXT.component },
    { signal }
  );
  return res.data.result ? stripCodeFences(res.data.result) : null;
}
