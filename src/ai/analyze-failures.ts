import { readFile } from 'node:fs/promises';

interface Failure {
  title: string;
  file: string;
  message: string;
}

function collectFailures(report: any): Failure[] {
  const failures: Failure[] = [];
  const visit = (suite: any) => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        for (const result of test.results ?? []) {
          if (result.status === 'failed' || result.status === 'timedOut') {
            failures.push({
              title: spec.title,
              file: spec.file ?? suite.file ?? 'unknown',
              message: result.error?.message ?? 'No error message'
            });
          }
        }
      }
    }
    for (const child of suite.suites ?? []) visit(child);
  };
  for (const suite of report.suites ?? []) visit(suite);
  return failures;
}

function heuristicSummary(failures: Failure[]) {
  const buckets = new Map<string, Failure[]>();
  for (const failure of failures) {
    const message = failure.message.toLowerCase();
    const category = message.includes('timed out') ? 'Timeout / availability'
      : message.includes('status') || message.includes('response') ? 'API response mismatch'
      : message.includes('expected') ? 'Contract or assertion mismatch'
      : 'Unclassified test failure';
    buckets.set(category, [...(buckets.get(category) ?? []), failure]);
  }

  return [
    '# API test failure summary',
    '',
    `Failed checks: ${failures.length}`,
    '',
    ...[...buckets.entries()].flatMap(([category, items]) => [
      `## ${category} (${items.length})`,
      ...items.map((item) => `- **${item.title}** — ${item.message.split('\n')[0].slice(0, 180)}`),
      '',
      'Suggested next step: reproduce the narrow test, inspect the raw response, then compare it with the contract.',
      ''
    ])
  ].join('\n');
}

async function githubModelsSummary(failures: Failure[]) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const response = await fetch('https://models.github.ai/inference/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.AI_MODEL ?? 'openai/gpt-4.1-mini',
      temperature: 0.1,
      messages: [
        { role: 'system', content: 'You are a senior QA engineer. Group failures by likely root cause. Be concise, do not invent facts, and recommend the first diagnostic step.' },
        { role: 'user', content: JSON.stringify(failures) }
      ]
    })
  });
  if (!response.ok) throw new Error(`GitHub Models returned ${response.status}`);
  const body = await response.json() as any;
  return body.choices?.[0]?.message?.content as string | undefined;
}

const reportPath = process.argv[2] ?? 'test-results/results.json';
const report = JSON.parse(await readFile(reportPath, 'utf8'));
const failures = collectFailures(report);

if (failures.length === 0) {
  console.log('# API test failure summary\n\nAll checks passed. No failure analysis required.');
} else {
  try {
    console.log((await githubModelsSummary(failures)) ?? heuristicSummary(failures));
  } catch (error) {
    console.error(`AI analysis unavailable: ${error instanceof Error ? error.message : String(error)}`);
    console.log(heuristicSummary(failures));
  }
}

