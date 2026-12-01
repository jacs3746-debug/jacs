import Image from "next/image";
import Hero from "./components/hero";
import Navbar from "./components/nav";
import ServicePillars from "./components/servicePillars";
import BrowsePreview from "./components/browse-preview";
import HowItWorks from "./components/how-it-work"
import DualOnboarding from "./components/dual-onboarding"
import TrustSafety from "./components/trust-safety";
import Faq from "./components/faq";
import FinalCta from "./components/final-cta";
import SiteFooter from "./components/site-footer";
import SmoothScroll from "./components/smooth-scroll";
export default function Home() {
  return (
    <main>
      <SmoothScroll />
      <Navbar />
      <Hero />
      <ServicePillars />
      <BrowsePreview />
      <HowItWorks />
      <DualOnboarding />
      <TrustSafety />
      <Faq/>
      <FinalCta />
      <SiteFooter/>
    </main>
  );
}
