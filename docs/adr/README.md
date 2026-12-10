# Architecture decision records

Short records of decisions that shape this repo. Format (MADR-lite): Title, Status, Context, Decision, Consequences.

| ADR                                                   | Title                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------- |
| [0001](./0001-ionic-9-capacitor-9-react-19-vite-8.md) | Move to Ionic 9, Capacitor 9, React 19 and Vite 8           |
| [0002](./0002-react-router-7-override.md)             | Run @ionic/react-router on react-router 7 through overrides |
| [0003](./0003-exact-pins-and-npm-hardening.md)        | Exact dependency pins and npm supply-chain settings         |
| [0004](./0004-ci-security-and-dependabot.md)          | CI, code scanning and Dependabot policy                     |

## Adding one

1. Copy the latest file to `NNNN-short-title.md` with the next number.
2. Fill in Title, Status (`Proposed`, `Accepted`, `Superseded by NNNN`), Date, Context, Decision, Consequences.
3. Add it to the table above. Do not rewrite an accepted ADR; supersede it with a new one.
