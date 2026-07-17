/**
 * ai-review.js
 *
 * Runs after the Jest test suite in the CI pipeline. If any tests failed, it
 * sends the failure details to the Claude API and prints a suggested
 * diagnosis/fix directly into the GitHub Actions log — a small, real example
 * of "AI-assisted build automation" rather than a purely simulated one.
 *
 * Gracefully no-ops if ANTHROPIC_API_KEY is not set (e.g. on a fork/PR from
 * someone without access to the repo's secrets), so the pipeline never
 * breaks because of this optional step.
 */
const fs = require('fs');

async function main() {
  const resultsPath = 'jest-results.json';
  if (!fs.existsSync(resultsPath)) {
    console.log('[ai-review] No jest-results.json found, skipping.');
    return;
  }

  const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
  const failed = results.testResults
    .flatMap((suite) => suite.assertionResults)
    .filter((t) => t.status === 'failed');

  if (failed.length === 0) {
    console.log('[ai-review] All tests passed — no AI review needed.');
    return;
  }

  console.log(`[ai-review] ${failed.length} test(s) failed. Preparing AI-assisted diagnosis...`);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.log('[ai-review] ANTHROPIC_API_KEY not set — skipping AI diagnosis step.');
    console.log('[ai-review] Failing tests summary:');
    failed.forEach((t) => console.log(`  - ${t.fullName}: ${t.failureMessages[0]?.split('\n')[0]}`));
    return;
  }

  const summary = failed
    .map((t) => `Test: ${t.fullName}\nFailure: ${t.failureMessages[0]}`)
    .join('\n\n');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: `The following Jest tests failed in a CI build for a small JS task-manager app. In under 150 words, give the most likely root cause and a one-line suggested fix for each failure:\n\n${summary}`,
        },
      ],
    }),
  });

  const data = await response.json();
  const text = data?.content?.find((b) => b.type === 'text')?.text || '(no response)';

  console.log('\n===== AI Build Assistant: suggested diagnosis =====');
  console.log(text);
  console.log('====================================================\n');
}

main().catch((err) => {
  console.error('[ai-review] Error running AI review step:', err.message);
});
