import { createFileRoute, Link } from "@tanstack/react-router";
import { Container } from "@/components/shell";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    from: typeof search.from === "string" ? search.from : "",
  }),
  component: LoginPage,
});

function safeFrom(value: string) {
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

function LoginPage() {
  const { from } = Route.useSearch();
  const callbackURL = safeFrom(from);
  return (
    <Container className="grid min-h-[70vh] place-items-center py-12">
      <div className="w-full max-w-md rounded-xl border border-line bg-card p-6">
        <p className="text-sm font-medium text-navy">CompareX One</p>
        <h1 className="mt-2 text-2xl">Sign in</h1>
        <p className="mt-2 text-sm text-muted">
          Sign in to save a profile, a mobile draft and your packages. You will come back to the page you started
          from. This does not create a contract with a provider.
        </p>
        <div className="mt-6 grid gap-2">
          {authEnabled ? (
            GROK_PROVIDERS.map((provider) => (
              <button
                key={provider.providerId}
                type="button"
                onClick={() => signIn(provider.providerId, { callbackURL })}
                className="h-12 rounded-md border border-line bg-paper text-sm font-medium hover:bg-wash"
              >
                Continue with {provider.label}
              </button>
            ))
          ) : (
            <p className="text-sm text-muted">Sign-in is disabled.</p>
          )}
        </div>
        <Link to="/" className="mt-4 inline-block text-sm text-navy">
          Back to CompareX
        </Link>
      </div>
    </Container>
  );
}
