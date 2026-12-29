import Nav from "./sections/Nav";
import Hero from "./sections/Hero";
import WorkSoFar from "./sections/WorkSoFar";
import Services from "./sections/Services";
import Calculator from "./sections/Calculator";
import Results from "./sections/Results";
import Process from "./sections/Process";
import Apps from "./sections/Apps";
import Tools from "./sections/Tools";
import People from "./sections/People";
import Where from "./sections/Where";
import Faq from "./sections/Faq";
import Audit from "./sections/Audit";
import Footer from "./sections/Footer";
import { LeadProvider } from "./lib/lead";

export default function App() {
  return (
    <LeadProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <WorkSoFar />
        <Services />
        <Calculator />
        <Results />
        <Process />
        <Apps />
        <Tools />
        <People />
        <Where />
        <Faq />
        <Audit />
      </main>
      <Footer />
    </LeadProvider>
  );
}
