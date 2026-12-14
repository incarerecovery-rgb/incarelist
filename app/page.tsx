import Hero from "@/components/Hero";
import LatestPosts from "@/components/LatestPosts";
import CategoryGrid from "@/components/CategoryGrid";
import FeaturedProviders from "@/components/FeaturedProviders";
import ForProvidersTeaser from "@/components/ForProvidersTeaser";
import WhyInCareList from "@/components/WhyInCareList";
import { getFeaturedProviders } from "@/lib/data/providers";
import { getActiveListings } from "@/lib/data/listings";

export const revalidate = 300;

export default async function HomePage() {
  const [featured, latest] = await Promise.all([
    getFeaturedProviders(),
    getActiveListings({ types: ["job", "service", "sale", "lease"], limit: 6 }),
  ]);

  return (
    <>
      <Hero />
      <LatestPosts listings={latest} />
      <ForProvidersTeaser />
      <CategoryGrid />
      <FeaturedProviders providers={featured} />
      <WhyInCareList />
    </>
  );
}
