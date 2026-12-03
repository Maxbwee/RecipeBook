// proxy.ts redirects to /login before this page renders if no one is logged in.

import { Suspense } from "react";
import { Greeting, GreetingHeading } from "./components/Greeting";
import { GrocerySummary } from "./components/GrocerySummary";
import { RecentRecipes } from "./components/RecentRecipes";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-4">
      {/* The name comes from the logged-in user, so it loads inside Suspense */}
      <Suspense fallback={<GreetingHeading />}>
        <Greeting />
      </Suspense>

      {/* Each section loads its own data, so each gets its own Suspense */}
      <Suspense fallback={<div className="h-20 rounded-lg bg-surface opacity-50" />}>
        <GrocerySummary />
      </Suspense>

      {/* Also renders the "+ New recipe" button, since it knows whether
          there are any recipes yet */}
      <Suspense fallback={<p>Loading recipes…</p>}>
        <RecentRecipes />
      </Suspense>
    </div>
  );
}
