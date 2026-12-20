import { DaytakeLandingPage } from "@/components/ui/daytake-photo-landing";

const images: Record<string, string> = {
  "assets/images/hero-cake.jpg": "assets/images/hero-cake.jpg",
  "assets/images/about-kitchen.jpg": "assets/images/about-kitchen.jpg",
  "assets/images/promo-hampers.jpg": "assets/images/promo-hampers.jpg",
  "assets/images/prod-strawberry-shortcake.jpg": "assets/images/prod-strawberry-shortcake.jpg",
  "assets/images/prod-belgian-cocoa-cake.jpg": "assets/images/prod-belgian-cocoa-cake.jpg",
  "assets/images/prod-red-velvet-slice.jpg": "assets/images/prod-red-velvet-slice.jpg",
  "assets/images/prod-matcha-slice.jpg": "assets/images/prod-matcha-slice.jpg",
  "assets/images/prod-berry-cupcakes.jpg": "assets/images/prod-berry-cupcakes.jpg",
  "assets/images/prod-tiramisu-box.jpg": "assets/images/prod-tiramisu-box.jpg",
  "assets/images/prod-cheesecake-box.jpg": "assets/images/prod-cheesecake-box.jpg",
  "assets/images/prod-croissant-cookies.jpg": "assets/images/prod-croissant-cookies.jpg",
};

export default function App() {
  return (
    <DaytakeLandingPage
      images={images}
      loadFilm={() => import("@/data/film").then((m) => m.STUDIO_FILM)}
    />
  );
}
