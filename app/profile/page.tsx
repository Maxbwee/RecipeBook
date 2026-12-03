import { Suspense } from "react";
import { AccountCard } from "../components/AccountCard";
import { SignOutButton } from "../components/SignOutButton";

export default function Profile() {
    return (
        <div className="flex flex-1 flex-col gap-6 p-4">
            <h1 className="text-2xl font-bold">Profile</h1>
            <Suspense fallback={<div className="h-20 rounded-lg bg-surface opacity-50" />}>
                <AccountCard />
            </Suspense>
            <div className="mt-auto flex flex-col gap-2">
                <SignOutButton />
            </div>
        </div>
    );
}
