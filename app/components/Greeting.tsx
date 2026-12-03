import { getAccount } from "../lib/server/profile";

// "What's cooking, Sam?" when a display name is set, otherwise "What's cooking?"
export async function Greeting() {
    const account = await getAccount();
    return <GreetingHeading name={account?.displayName} />;
}

// Also used as the loading fallback, so the heading doesn't jump while the name loads
export function GreetingHeading({ name }: { name?: string | null }) {
    return (
        <h1 className="text-2xl font-bold">
            What&apos;s cooking{name ? `, ${name}` : ""}?
        </h1>
    );
}
