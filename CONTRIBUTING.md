# Contributing

Corrections to a program's bar are the useful changes. A restyle that turns the copy into a pitch is not.

## Change a program

The scorer is `src/lib/grants/evaluate.ts`. The GitHub read is `src/lib/grants/check.ts`.

When you add or correct a program:

- Quote the requirement the vendor published. Link it from the result.
- If they did not publish a number, say so in the result. Do not invent a cutoff and present it as theirs.
- A heuristic, such as the Copilot Pro star range, has to be labeled as this project's guess.
- Add a case in `src/lib/grants/evaluate.test.ts` for the verdict you changed.

```bash
npm test
```

Open a pull request against `main` with the source you read and what the old result got wrong.
