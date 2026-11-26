import { createFileRoute } from "@tanstack/react-router";
import { Container } from "@/components/shell";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <h1 className="text-3xl">Privacy and role</h1>
      <div className="mt-4 grid gap-4 text-sm leading-relaxed text-muted">
        <p>
          CompareX stores the profile, consents, shortlists and mobile drafts you save, so you can return to them.
          That data is tied to your account. It is not sent to spusu, yesss! or any other provider from this product,
          because no provider API is connected.
        </p>
        <p>
          A handoff records that you chose to open a provider website. It is an attribution note inside CompareX, not
          proof that the provider accepted you as a customer.
        </p>
        <p>
          CompareX is not the mobile operator, landlord, transport company, gym or streaming service. Do not treat a
          draft as a contract. Commission is not calculated until a provider agreement says when a customer counts as
          acquired.
        </p>
        <p>
          The operating structure under consideration is an Austrian sole proprietorship. That still needs legal and
          trade-licence verification and is not stated here as completed.
        </p>
      </div>
    </Container>
  );
}
