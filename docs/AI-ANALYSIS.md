# AI failure analysis

The test run produces `test-results/results.json`. The analyzer extracts only failed tests and sends a compact, privacy-conscious payload to GitHub Models when `GITHUB_TOKEN` is available.

AI is asked to:

- group failures by likely root cause;
- separate observed evidence from inference;
- recommend the first diagnostic step;
- avoid claiming a defect without evidence.

Without a token, the same command produces a deterministic rule-based summary. This keeps local development and pull requests usable.

## Try the AI path

```bash
GITHUB_TOKEN=your_models_read_token npm run analyze
```

The token needs permission to read GitHub Models. Never commit it to the repository.

