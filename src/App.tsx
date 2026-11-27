import { About } from './components/About/About';
import { Contact } from './components/Contact/Contact';
import { Experience } from './components/Experience/Experience';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { Hero } from './components/Hero/Hero';
import { Now } from './components/Now/Now';
import { Projects } from './components/Projects/Projects';
import { Skills } from './components/Skills/Skills';

export function App() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <span id="top" />
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Now />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
