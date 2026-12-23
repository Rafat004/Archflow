# Archflow

Archflow is a collaborative workspace for designing software systems. Sketch an architecture on a shared canvas, ask the AI Architect to generate or revise it, then export the design as a Markdown technical specification.

## What you can do

- Create projects and share them with collaborators by email.
- Edit nodes and connections together with live cursors and presence.
- Start from a microservices, CI/CD pipeline, or event-driven template.
- Generate canvas edits from a prompt and follow the run in the AI Architect chat.
- Click **Save** to persist a canvas snapshot. Live collaboration syncs edits as you work.
- Generate, preview, and download specifications from the **Specs** tab.

## How it works

| Layer | Responsibility |
| --- | --- |
| Next.js, TypeScript, Tailwind CSS, and shadcn/ui | Editor, workspace pages, and server APIs |
| Clerk | Sign-in and user identity |
| React Flow and Liveblocks | Diagram editing, shared canvas state, presence, and chat |
| PostgreSQL and Prisma | Project ownership, collaborators, task runs, and spec records |
| Trigger.dev and OpenRouter | Background design edits and Markdown generation |
| Private Vercel Blob | Saved canvas snapshots and generated Markdown files |

Both AI tasks use OpenRouter's free `nvidia/nemotron-3.5-super-vl:free` endpoint. The design task validates the model's edit plan before applying it to the shared canvas. The specification task uses the canvas and recent chat as input, then links the generated file to the project.

## Local development

Use Node.js 22.22 or newer with npm. You'll need a Clerk application, a PostgreSQL database, a Liveblocks project, a Trigger.dev project, an OpenRouter key, and a private Vercel Blob store. If using your own Trigger.dev project, set its project reference in [`trigger.config.ts`](trigger.config.ts).

### 1. Install dependencies

```bash
git clone https://github.com/Rafat004/Archflow.git
cd Archflow
npm ci
```

### 2. Configure environment variables

Add these variables to `.env.local` with your own values. Keep secret keys server-side.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key for the app |
| `CLERK_SECRET_KEY` | Clerk server key |
| `DATABASE_URL` | PostgreSQL connection for the app and spec worker |
| `LIVEBLOCKS_SECRET_KEY` | Private room access for the app and design worker |
| `TRIGGER_SECRET_KEY` | Trigger.dev Development API key for local AI requests |
| `OPENROUTER_API_KEY` | Model access for both worker tasks |
| `BLOB_READ_WRITE_TOKEN` | Private Blob access for canvas snapshots and specs |

Set the same development `DATABASE_URL` in `.env` for Prisma CLI commands. For direct hosted PostgreSQL connections, use `sslmode=verify-full`. The app defaults to `/sign-in` and `/sign-up` for Clerk routes.

### 3. Prepare the database

```bash
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

### 4. Start the app and worker

Run the app in one terminal.

```bash
npm run dev
```

Sign in to the Trigger.dev CLI once, then run the worker in a second terminal.

```bash
npx trigger.dev login
npm run dev:trigger
```

Open [localhost:3000](http://localhost:3000), sign in, and create a project. Open **AI** to send a design prompt or generate a specification.

## Production deployment

Deploy the Next.js app to Vercel and deploy the background worker separately to Trigger.dev. The Vercel app queues jobs using the `TRIGGER_SECRET_KEY` for the same Trigger.dev project's **Production** environment. [Trigger.dev deployment guide](https://trigger.dev/docs/deployment/overview#triggering-deployed-tasks)

1. Set Vercel's Production environment variables for Clerk, PostgreSQL, Liveblocks, Trigger.dev, and private Blob using the names above. Apply the Prisma migrations against the production database.
2. In Trigger.dev's Production environment, set `OPENROUTER_API_KEY` and `LIVEBLOCKS_SECRET_KEY` for design generation. For specification generation, set `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` to match the production database and private Blob store used by the Vercel app.
3. Generate the Prisma client and deploy the worker from the repository root.

   ```bash
   npx prisma generate --config prisma7.config.ts
   npx trigger.dev deploy --env prod --native-build --local-bundle
   ```

4. Confirm that Trigger.dev marks the deployment current and lists `design-agent` and `generate-spec`. Open a workspace in the deployed app and verify a design run and a spec download.

| Symptom | What to check |
| --- | --- |
| A run stays in `PENDING_VERSION` | Confirm that the API key targets the intended environment and that the environment has a current worker deployment. |
| The deployment asks for Free tier verification | Complete the account verification shown by Trigger.dev, then retry the worker deploy. |
| A design run starts and fails | Check the worker logs for the OpenRouter response and confirm the worker can access the Liveblocks room. |
| Canvas save or spec download fails | Confirm that the Blob token points to a private store and that the app can access the production database. |

## Repository structure

```text
app/            Next.js pages, editor workspaces, API routes, and global styles
components/     Editor UI and reusable shadcn/ui primitives
hooks/          Client logic for project actions and canvas behavior
lib/            Authentication, database, collaboration, and storage helpers
prisma/         PostgreSQL schema, models, and migrations
trigger/        Design and spec workers, model configuration, and health check
types/          Shared TypeScript contracts and validation schemas
public/         Static assets
context/        Product docs, technical guides, feature specs, and progress
```

## Development checks

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run build` | Generate the Prisma client and compile the Next.js production build |
| `npm start` | Serve the completed production build locally |

## Project documentation

- [Project overview](context/project-overview.md) and [architecture](context/architecture.md)
- [UI conventions](context/ui-context.md) and [code standards](context/code-standards.md)
- [Development workflow](context/ai-workflow-rules.md) and [agent instructions](AGENTS.md)
- [Feature specifications](context/feature-specs/) and [progress tracker](context/progress-tracker.md)
