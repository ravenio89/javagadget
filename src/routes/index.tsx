import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { siteConfig } from "@/config/site.config";
import { categoriesQuery, postsQuery, productsQuery } from "@/lib/queries";
import { storefrontSettingsQuery, useStorefrontSettings } from "@/lib/storefront-settings";
import { HeroSlider } from "@/components/store/HeroSlider";
import { CategoryShowcase } from "@/components/store/CategoryShowcase";
import { carouselToProductQuery, ProductCarousel } from "@/components/store/ProductCarousel";
import { PostCard, StatusBlock } from "@/components/store/PostCard";

const posts = postsQuery({ page: 1, perPage: 3 });

export const Route = createFileRoute("/")({
  loader: async ({ context: { queryClient } }) => {
    const settings = await queryClient.ensureQueryData(storefrontSettingsQuery());
    const carouselSlots = [
      settings.carousels.latest,
      settings.carousels.trending,
      settings.carousels.bestSeller,
    ].filter((c) => c.enabled);

    await Promise.all([
      queryClient.ensureQueryData(categoriesQuery()),
      queryClient.ensureQueryData(posts),
      ...carouselSlots.map((c) => queryClient.ensureQueryData(productsQuery(carouselToProductQuery(c)))),
    ]);
  },
  head: () => ({
    meta: [
      { title: `${siteConfig.name} | ${siteConfig.tagline}` },
      { name: "description", content: siteConfig.description },
      { property: "og:title", content: `${siteConfig.name} | ${siteConfig.tagline}` },
      { property: "og:description", content: siteConfig.description },
    ],
  }),
  component: Home,
  errorComponent: () => (
    <StatusBlock title="Toko sedang tidak dapat dimuat">Silakan coba lagi sebentar.</StatusBlock>
  ),
});

function Home() {
  const settings = useStorefrontSettings();
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: blog } = useSuspenseQuery(posts);

  return (
    <>
      <HeroSlider />

      <CategoryShowcase categories={cats} maxItems={16} />

      <ProductCarousel config={settings.carousels.latest} priorityFirst />
      <ProductCarousel config={settings.carousels.trending} />
      <ProductCarousel config={settings.carousels.bestSeller} />

      {blog.items.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold md:text-3xl">Dari blog</h2>
            <Link to="/blog" className="text-sm font-semibold underline underline-offset-4">
              Semua artikel
            </Link>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {blog.items.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
