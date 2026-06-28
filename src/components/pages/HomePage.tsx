import AnnouncementBar from "../storefront/AnnouncementBar";
import Navbar from "../storefront/Navbar";
import HeroBanner from "../storefront/HeroBanner";
import FlashSaleSection from "../storefront/FlashSaleSection";
import CategorySection from "../storefront/CategorySection";
import TopChartsSection from "../storefront/TopChartsSection";
import FeaturedSection from "../storefront/FeaturedSection";
import TrustSection from "../storefront/TrustSection";
import SMSBanner from "../storefront/SMSBanner";
import Footer from "../storefront/Footer";
import CheckoutModal from "../storefront/CheckoutModal";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#F8F9FA" }}>
      <AnnouncementBar />
      <Navbar />

      <main className="flex-1">
        <HeroBanner />
        <FlashSaleSection />
        <CategorySection />
        <TopChartsSection />
        <FeaturedSection />
        <TrustSection />
        <SMSBanner />
      </main>

      <Footer />
      <CheckoutModal />
    </div>
  );
}
