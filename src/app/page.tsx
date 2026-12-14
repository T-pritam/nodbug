import Experience from "@/components/Experience";
import Nav from "@/components/Nav";
import Intro from "@/components/Intro";
import Hero from "@/components/sections/Hero";
import Problem from "@/components/sections/Problem";
import HowItWorks from "@/components/sections/HowItWorks";
import SampleReport from "@/components/sections/SampleReport";
import PersonSigns from "@/components/sections/PersonSigns";
import Badge from "@/components/sections/Badge";
import Audiences from "@/components/sections/Audiences";
import Pricing from "@/components/sections/Pricing";
import Faq from "@/components/sections/Faq";
import FinalCall from "@/components/sections/FinalCall";

export default function Home() {
  return (
    <>
      <Intro />
      <Experience />
      <Nav />
      <main id="main">
        <Hero />
        <Problem />
        <HowItWorks />
        <SampleReport />
        <PersonSigns />
        <Badge />
        <Audiences />
        <Pricing />
        <Faq />
        <FinalCall />
      </main>
    </>
  );
}
