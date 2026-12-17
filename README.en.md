# Decisions API Playground

[日本語](README.md) · **English**

Run up to four decision models on the same input and questions. Compare probabilities, latency, token usage, and estimated costs across TypeSafe Jev, OpenAI Decisions API, Microsoft Foundry, and Gemini Decisions API.

[Open the Playground](https://decisions-api-playground.vercel.app/) · [Read the user guide](docs/usage.en.md)

> [!IMPORTANT]
> Use the setup wizard to select models and enter API keys for the selected providers. [Set up API keys](docs/usage.en.md#get-started)

The original demo was built for DX Dojo on October 14, 2026. [Slides in Japanese](https://www.docswell.com/s/eXpresser-UXM/53JQMD-2026-10-14-jev) · [Event page](https://dxdojo.connpass.com/event/408217/)

![Decision results for Jev and the OpenAI Decisions API](docs/images/03-results.png)

## What you can try

- Route support requests, classify email, or analyze product reviews.
- Test guardrails and evaluate FAQ answers with G-Eval.
- Compare Japanese and English clues, or change the wording of a question and run it again.
- Try stress tests with large choice lists or many questions in one request.
- Play **Guess the Japanese Food**. Describe a dish and compare each API’s pick from 100 dishes, its estimate of the dish’s roots, and five taste ratings. [Hands-on instructions](docs/usage.en.md#guess-the-japanese-food)

| Question type | What it returns |
| --- | --- |
| Choice | One option and the probability of each option, such as which team should handle a request |
| Score | A score across ordered levels and the probability of each level, such as the urgency of a request |
| Noul (Jev) / predicate (Decisions API) | The probability of a Yes answer, such as whether a request requires identity verification |

## Quick start

1. Open the Playground. Select **English** in the **Display language** menu.
2. Get a dedicated key from [TypeSafe](https://console.typesafe.ai/keys), [OpenAI](https://platform.openai.com/api-keys), or both, and set spending limits. Enter the keys in **Settings** and select **Go to playground**.
3. Select **Browse samples**. Use **Sample language** and **Use case** to filter the list. Picking a sample fills **State** and **Questions**.
4. Edit the input if you like, then select **Run** to compare the two panels.
5. Revoke your demo keys in the providers’ dashboards when you finish.

> [!CAUTION]
> This independent demo was built with Claude and is supplied as is for learning. Use it at your own risk. The author provides no warranties, technical support, or coverage for costs or losses.
>
> The app forwards the keys, text, and images you enter through its server to the selected providers. The app’s code neither stores nor logs the keys. Use fictional data and dedicated keys with spending limits, and revoke those keys after use. Provider API changes may affect the demo.

## Run locally

Use Node.js 24 (see `.nvmrc`) and Git.

```bash
git clone https://github.com/eXpresser-UXM/decisions-api-playground.git
cd decisions-api-playground
npm install
npm run dev
```

Open the [local Playground](http://localhost:3000). You can enter keys in Settings or copy `.env.sample` to `.env` and set `OPENAI_API_KEY` and `TYPESAFE_API_KEY` there. Server keys stay on the server, and keys entered in Settings take precedence. Keep `.env` out of version control and restart the dev server after changing it.

To deploy your own copy or set up temporary workshop keys, see the [Vercel deployment guide](docs/deploy-vercel.en.md).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production and check types |
| `npm run lint` | Run ESLint |
| `npm run licenses` | Generate the third-party license list |

## Repository layout

The React/MUI client calls Next.js route handlers. The route handlers connect to each provider using its official SDK.

| Path | Purpose |
| --- | --- |
| `app/` | App Router pages and API routes |
| `components/` | Playground and settings, sample library, question editors, and results |
| `lib/i18n.ts` | Japanese and English UI text |
| `lib/samplesJa.ts`, `lib/samplesEn.ts` | Sample catalogs |
| `lib/japaneseFoodSamples.ts` | Bilingual food quiz and root assignments |
| `lib/jev.ts`, `lib/decisions.ts` | Provider request and result formats, models, and price estimates |
| `lib/serverConfig.ts` | Server-side keys and endpoints |
| `docs/` | User guides, deployment guides, and screenshots |

Keep credentials out of commits and screenshots.

## References

- [OpenAI Decisions API guide](https://developers.openai.com/api/docs/guides/decisions)
- [TypeSafe documentation](https://docs.typesafe.ai/) · [API reference](https://docs.typesafe.ai/api)
- [G-Eval paper](https://arxiv.org/abs/2303.16634) · [G-Eval in DeepEval](https://deepeval.com/docs/metrics-llm-evals)

## License

[MIT](LICENSE). The Playground’s **Licenses** link lists third-party licenses. The list is generated automatically before development and production builds.
