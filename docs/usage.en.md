# Playground user guide

On your first visit, choose one to four models in the setup wizard, then configure the API keys for the selected connections. If the required settings are available in the environment, select **Open playground**. You can switch between Japanese and English in the wizard or the playground.

- **Copilot demo** selects Microsoft-Decision-1, Microsoft-Decision-1.1, Gemini Decision 2, and GPT-6 Luna. The sample library includes a fictional Microsoft 365 support request.
- To configure Foundry through the environment, set the resource root and API key, then provide each selected model’s deployment name using `FOUNDRY_DECISION_1_DEPLOYMENT` or `FOUNDRY_DECISION_1_1_DEPLOYMENT`.
- For a recorded demo, choose **Save comparison** after the run. **Open saved comparison** in the wizard can replay the file without credentials. The saved file includes the input and response.


[日本語の使い方](usage.md) · [Back to the English README](../README.en.md)

[Open the Playground](https://decisions-api-playground.vercel.app/) to evaluate the same text with Jev and the OpenAI Decisions API.

## Get started

1. Select **English** in the **Display language** menu in the header. Your browser remembers the selection when you reload.
2. In **Settings**, enter a dedicated key from [TypeSafe](https://console.typesafe.ai/keys), [OpenAI](https://platform.openai.com/api-keys), or both. One key is enough to use its provider.
3. Select **Go to playground**. If the workshop host has already configured both server keys, the page opens directly in the **Playground** tab.

The app sends your keys, text, and images through its server to the providers you use. Enter fictional data, set spending limits on demo keys, and revoke those keys after use. Reloading clears keys that you entered in Settings. [Key handling and workshop setup](deploy-vercel.en.md#temporary-keys-for-a-workshop)

## Choose a sample

1. Select **Browse samples**.
2. Choose a **Sample language** and a **Use case**. The library starts with samples in your display language. Japanese and English offer the same scenarios in the same order. **All languages** and **All use cases** broaden the list.
3. Pick an example to fill **State** (the text to evaluate) and **Questions**. You can then edit the text or replace it with your own.

Use cases include routing and classification, review and answer evaluation, guardrails, commands and automation, and stress testing.

## Guess the Japanese Food

1. Open **Browse samples** and select **Stress testing** under **Use case**. Select **English** or **日本語** under **Sample language**.
2. Find **Guess the Japanese Food**. Select a clue in **All dishes** or **Root → Dish**. Each language has 16 clues.
3. Describe the ingredients, shape, cooking method, or how people eat the dish in **State**. Leave out the dish and country names so the APIs can infer them from your clue.
4. Select **Run**. The left panel shows Jev and the right panel shows the Decisions API.

![English sample library filtered to stress testing, showing both food quiz modes](images/07-food-samples-en.png)

| Mode | What happens |
| --- | --- |
| All dishes | Each API picks one of 100 dishes and separately picks a root from 15 countries or regions |
| Root → Dish | Each API evaluates the roots and their dish lists in one request. Its result panel shows the dish from the root it picked. **View JSON** → **Response** shows the answers for all roots |

Both modes estimate **sweet, salty, sour, bitter, and umami** independently. The five choices for each taste are **1 (not at all), 2 (a little), 3 (medium), 4 (strong), and 5 (very strong)**. The results show the APIs’ estimates and probabilities for your text.

## Read the results

- **Choice** shows the selected answer, its confidence, and the probability of each option. For long lists, select **Show … more** to see the remaining choices.
- **Score** shows the probability-weighted score across ordered levels. **Noul / predicate** shows the probability of Yes.
- Each panel reports API and browser round-trip times, the model, token usage, and an estimated cost.
- **View JSON** opens the request and response bodies. The display and copy buffer contain the body only, so API keys and authorization headers are excluded.

## Write your own questions

Enter text in **State**. In **Questions**, select **Add** to create a Choice, Score, or Noul / predicate question. Select an existing question to edit it, or use **JSON** to edit the full list. The question editor accepts names starting with a letter and containing ASCII letters, numbers, or underscores.

For samples that allow images, select **Attach image** or paste an image into the Playground. Decisions API evaluates questions marked **Image** when an image is attached. Images of 1 MB or less are recommended. Guess the Japanese Food uses text input.
