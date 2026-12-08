import HomeProductShowcase from "@/components/home/HomeProductShowcase";
import MidasHomeEditorial from "@/components/home/MidasHomeEditorial";

/**
 * Live Midas storefront homepage.
 * The editorial design is implemented as native Next.js components; the
 * existing catalogue showcase remains connected to the store's real product
 * data and product routes.
 */
export default function Home() {
  return (
    <>
      <MidasHomeEditorial />
      <HomeProductShowcase />
    </>
  );
}
