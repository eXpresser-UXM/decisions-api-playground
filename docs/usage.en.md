# Jev + OpenAI Decisions API Playground

Use the [Playground](https://decisions-api-playground.vercel.app/) to evaluate the same input with Jev and the OpenAI Decisions API. The two result panels show answers, probabilities, latency, token usage, and estimated cost.

## Get started

1. Choose **English** in the display language menu.
2. Open **Settings** and enter a key from [TypeSafe](https://console.typesafe.ai/keys), [OpenAI](https://platform.openai.com/api-keys), or both. The public Playground provides no keys.
3. Select **Go to playground**, then **Browse samples**. Choose **English** under **Sample language** and a **Use case**. Picking a sample fills both **State** and **Questions**.
4. Select **Run** to see the results. Use **View JSON** to inspect the request or response body without credentials.

## Write your own questions

Enter the text to evaluate in **State**. In **Questions**, select **Add** to create a Choice, Score, or Noul / predicate question. Select an existing question to edit it, or **JSON** to edit the whole list. Attach a product photo to include image questions in the Decisions API evaluation.

Use fictional inputs and dedicated demo keys with spending limits. The app forwards your inputs and keys through its server to each provider. Keys entered in Settings are cleared on reload. Revoke your demo keys when you finish.

[日本語の使い方](usage.md)
