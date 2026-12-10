import AboutPreview from "@/components/AboutPreview";
import ContactPreview from "@/components/ContactPreview";
import Hero from "@/components/Hero";
import InteractiveStudios from "@/components/InteractiveStudios";
import ServicesPreview from "@/components/ServicesPreview";
import WhyVisit from "@/components/WhyVisit";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyVisit />
      <InteractiveStudios />
      <ServicesPreview />
      <AboutPreview />
      <ContactPreview />
    </>
  );
}
