# Deploy on Vercel

[日本語版](deploy-vercel.md) · [Back to the English README](../README.en.md)

Run the app locally first. [Local setup](../README.en.md#run-locally)

## Deploy your copy

1. Fork or copy this repository to your GitHub account.
2. In Vercel, create a project and select the repository.
3. Use **Next.js** as the framework preset and **Node.js 24**. Keep the Next.js output directory default. The repository’s `vercel.json` sets the framework preset.
4. Deploy the app. For everyday use, have visitors enter their own keys in **Settings**.

## Temporary keys for a workshop

1. Create dedicated keys at TypeSafe and OpenAI and set provider spending limits.
2. In Vercel project settings, add `TYPESAFE_API_KEY` and `OPENAI_API_KEY` under **Environment Variables**. Select the environment that serves the link you will share, such as Preview or Production.
3. Deploy again, then open the workshop URL. In **Settings**, verify that both provider fields report that they are using environment keys. With both keys available, the app opens directly in the **Playground** tab.
4. Share the workshop URL and tell participants how to choose the display language and sample language. [Guess the Japanese Food instructions](usage.en.md#guess-the-japanese-food)
5. After the workshop, revoke both keys with the providers, remove the variables from Vercel, and deploy again.

Anyone who can access a deployment with server keys can make requests billed to those keys. Revoke them with the providers first, since Vercel applies environment variable changes only to new deployments. [Manage environment variables in Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)

## Endpoints and limits

The optional `OPENAI_BASE_URL` and `TYPESAFE_BASE_URL` set the provider endpoints on the server. The current values appear in **Settings** as read-only fields.

Vercel Functions accept request bodies up to 4.5 MB. The app sends attached images as base64, so images of 1 MB or less are recommended. [Vercel Functions limits](https://vercel.com/docs/functions/limitations)
