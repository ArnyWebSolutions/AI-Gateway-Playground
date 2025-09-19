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