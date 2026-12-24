
# Talentora USA

Subscription-based professional job search platform.

## Requirements

- Node.js 20+
- npm
- Supabase account
- Jooble API key
- JSearch API key
- Stripe account
- OpenAI API key (optional until AI features are enabled)

## 1. Install dependencies

npm install

## 2. Configure environment

Copy .env.example to .env.local.

Add your API keys and Supabase credentials.

## 3. Configure Supabase

Create a Supabase project.

Open SQL Editor.

Execute these migrations in order:

supabase/migrations/001_initial.sql
supabase/migrations/002_table_privileges.sql

Enable email authentication.

Configure email confirmation and password reset URLs.

## 4. Configure Stripe

Create recurring USD products:

Professional: $9.99/month
Premium: $19.99/month

Copy their Price IDs into .env.local.

Configure the webhook endpoint:

/api/webhooks/stripe

Subscribe to:

checkout.session.completed
customer.subscription.updated
customer.subscription.deleted

## 5. Start the application

npm run dev

Open:

http://localhost:3000

## 6. Build for production

npm run typecheck
npm run build
npm start

## 7. Deploy

Push the project to a private GitHub repository.

Import the repository into Vercel.

Configure environment variables in Vercel.

Deploy and configure your production Stripe webhook.

Update Supabase authentication redirect URLs.

Test the job APIs and payments before opening registration.
