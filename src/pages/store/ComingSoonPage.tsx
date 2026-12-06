import ButtonLink from "../../components/ui/ButtonLink";
import { PATHS } from "../../routes/paths";

// Temporary page for storefront routes we haven't built yet
// (products list, product details, category page).
// When you build a real page, swap it in AppRoutes.tsx and delete the line here.
export default function ComingSoonPage({ title }: { title: string }) {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-text-primary">{title}</h1>
      <p className="mt-2 text-sm text-text-secondary">
        This page is coming soon.
      </p>

      <ButtonLink to={PATHS.home} variant="secondary" className="mt-6">
        Back to home
      </ButtonLink>
    </section>
  );
}
