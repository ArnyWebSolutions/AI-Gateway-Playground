AI Gateway Playground for Vercel
This project is a simple playground for the Vercel AI Gateway, designed to be deployed directly to Vercel.

It has been structured with a serverless backend proxy to securely handle your API key and to resolve the DEPLOYMENT_NOT_FOUND error that occurs when calling the gateway from the client-side.

File Structure
Your project folder should look exactly like this:

.
├── api/
│   └── proxy.js
├── index.html
└── package.json

index.html: The main frontend application.

/api/proxy.js: A Vercel Serverless Function that acts as a secure backend. It receives requests from the frontend, adds your secret API key, and forwards them to the Vercel AI Gateway.

package.json: Basic project configuration for Vercel.

How to Deploy (3 Steps)
1. Set Up Your Project
Create a new folder on your computer.

Inside that folder, create the files index.html and package.json.

Create a folder named api.

Inside the api folder, create the file proxy.js.

Copy the code from each file block into the corresponding file you just created.

Upload this entire project folder to a GitHub repository (or use the Vercel CLI).

2. Deploy to Vercel
Go to your Vercel Dashboard and click "Add New..." -> "Project".

Import the GitHub repository you just created.

Vercel will automatically detect the project settings. You don't need to change any build commands. Click "Deploy".

3. Add Your API Key (Crucial Step!)
After the project is deployed, you need to add your Vercel AI Gateway API Key securely.

On your new Vercel project's dashboard, go to the "Settings" tab.

Click on "Environment Variables" in the left-hand menu.

Create a new variable:

Name: VERCEL_AI_GATEWAY_API_KEY

Value: Paste your actual API key here (it usually starts with va_).

Ensure the variable is available to all environments (Production, Preview, and Development).

Redeploy your project for the new environment variable to take effect. You can do this from the "Deployments" tab by clicking the three dots on the latest deployment and selecting "Redeploy".

That's it! Your playground is now live and securely configured.

Keeping Model Aliases in Sync
-----------------------------

Each model listed in `index.html` now includes a `deployment` field. This value must match the deployment alias you configure for that model inside the [Vercel AI Gateway dashboard](https://vercel.com/ai-gateway). By default, the provided values include the provider prefix—such as `openai/gpt-4o`, `anthropic/claude-3-opus-20240229`, or `stability-ai/stable-diffusion-xl-1024-v1-0`—which mirrors how aliases are created when you enable models in the dashboard. If you customize your aliases to remove the prefix (for example changing `openai/gpt-4o` to `gpt-4o`), update the corresponding `deployment` entries before deploying. To keep the UI and your gateway configuration aligned:

1. Create (or review) the deployment aliases you want to expose in the gateway. You can find them under **AI Gateway → [Your Gateway] → Deployments**.
2. Open `index.html` and locate the `const allModels = [...]` section.
3. Update the `deployment` value for each model so it exactly matches the alias from step 1. The `name`, `provider`, and `type` fields control what the UI displays, so you can keep their friendly values.
4. Redeploy the project. The playground will now call the correct gateway deployment IDs while continuing to show the human-friendly model names.

If you prefer to avoid editing the file for different environments, you can store your aliases in environment variables (for example `VERCEL_MODEL_ALIAS_GPT4O`) and inject them during your deployment process before shipping `index.html`.

Troubleshooting
---------------

- **`DEPLOYMENT_NOT_FOUND` errors:** This means the alias being requested (for example `openai/gpt-4o`) is missing from your [Vercel AI Gateway deployments](https://vercel.com/ai-gateway). Open the dashboard, create or rename a deployment so its alias matches the `deployment` value in `index.html` (removing the provider prefix there if you chose aliases like `gpt-4o`), and redeploy the project after saving your changes.

Preview verification

For a Vercel preview, set VERCEL_AI_GATEWAY_API_KEY in the Preview environment to a test gateway key. Open the deployed page and send one sample request. In browser developer tools, confirm that it calls the same-origin /api/proxy endpoint and sends no gateway credential. Keep the key in the server function environment.
