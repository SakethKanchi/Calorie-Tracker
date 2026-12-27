<img src="docs/banner.webp" alt="Calorie Tracker banner">

# Calorie Tracker

A React meal journal that records daily calories against a personal goal. It supports quick meal estimates and custom recipes.

![Daily calorie goal and meal log](screenshots/Tuesday_May_2025.png)

## Features

- Sign up and sign in with Supabase Auth.
- Estimate a meal from a short description, or add a recipe with manual or estimated calories.
- Review meals by day and log saved meals or recipes again.
- Change the calorie goal and switch between light and dark themes.

## How it works

Supabase stores meals, recipes, and settings. The browser sends meal or recipe descriptions directly to OpenAI to estimate calories. The OpenAI key entered in Settings is stored as text in `user_settings.openai_key` and cached in browser `localStorage` under `openai_key`. Masking it in Settings does not encrypt either copy.

## Run it

```sh
npm ci
npm run dev
```

Open the URL Vite prints, sign up, and enter your OpenAI key in Settings to enable estimates. The app connects to the Supabase project configured in `src/supabaseClient.js`. To use your own project, update the URL and public client key there and provision the schema. The SQL files in `supabase/migrations/` describe it; their duplicate version and the cleanup statements before table creation need attention before running on a fresh project.

## Project structure

- `src/pages/` and `src/components/`: daily log, settings, and saved items.
- `src/services/meals.js`: Supabase queries used by the daily log and meal forms.
- `src/utils/estimateCalories.js`: OpenAI calorie estimates.
- `supabase/migrations/`: tables and owner-scoped row policies.

## Limits

Estimates are approximate and can be wrong. The app only logs new meals for today. The OpenAI key is accessible to scripts running on the same origin, and the app does not clear the cached key on sign-out. Use a restricted key and avoid shared browsers.
