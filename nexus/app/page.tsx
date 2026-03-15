import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Primitives from "@/components/Primitives";
import HowItWorks from "@/components/HowItWorks";
import ApiDemo from "@/components/ApiDemo";
import Ecosystem from "@/components/Ecosystem";
import Pricing from "@/components/Pricing";
import Roadmap from "@/components/Roadmap";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main style={{ background: "var(--bg)", minHeight: "100vh", position: "relative" }}>
      <div style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)",
        backgroundSize: "60px 60px"
      }} />
      <div style={{
        position: "fixed", width: 700, height: 700, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)",
        top: -200, right: -150, zIndex: 0, pointerEvents: "none"
      }} />
      <div style={{
        position: "fixed", width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(123,47,255,0.08) 0%, transparent 70%)",
        bottom: -100, left: -150, zIndex: 0, pointerEvents: "none"
      }} />
      <Nav />
      <Hero />
      <Stats />
      <Primitives />
      <HowItWorks />
      <ApiDemo />
      <Ecosystem />
      <Pricing />
      <Roadmap />
      <CTA />
      <Footer />
    </main>
  );
}
