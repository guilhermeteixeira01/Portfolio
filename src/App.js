import "./styles.css";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Marquee from "./components/Marquee";
import CursorDust from "./components/CursorDust";
import { useReveal } from "./hooks/useReveal";
import { useSpotlight } from "./hooks/useSpotlight";

export default function App() {
  useReveal();
  useSpotlight();

  return (
    <>
      <CursorDust />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Projects />
        <Education />
        <Contact />
      </main>
    </>
  );
}
