import { Button } from '@/components/ui/button';
import { ArrowDown } from 'lucide-react';
import heroImage from '@assets/generated_images/maternity_hero_portrait_ff451e67.png';

export default function Hero() {
  const scrollToContact = () => {
    try {
      const contactElement = document.getElementById('contact');
      if (contactElement) {
        contactElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    } catch {}
    // Fallback: use hash navigation so the browser scrolls to the anchor
    if (location.hash !== '#contact') {
      location.hash = '#contact';
    } else {
      // Force a re-scroll if already at the same hash
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToAbout = () => {
    const aboutElement = document.getElementById('about');
    if (aboutElement) {
      aboutElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Hero Image Background */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Beautiful maternity portrait"
          className="w-full h-full object-cover"
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
        <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
          Bumptoborn Photography
        </h1>
        <p className="text-xl md:text-2xl lg:text-3xl mb-8 font-light leading-relaxed">
          From Bump to Baby, We Capture Your Precious Journey
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            asChild
            size="lg"
            className="text-lg px-8 py-3 bg-primary border-primary"
            data-testid="button-book-session-hero"
          >
            <a href="#contact" onClick={(e) => { e.preventDefault(); scrollToContact(); }}>{"Book Your Session"}</a>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="text-lg px-8 py-3 bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
            onClick={scrollToAbout}
            data-testid="button-learn-more"
          >
            Learn More
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="text-lg px-8 py-3 bg-green-600/20 backdrop-blur-sm border-green-400/30 text-white hover:bg-green-600/30"
            onClick={() => {
              import('@/lib/whatsapp').then(({ whatsappActions }) => {
                whatsappActions.general();
              });
            }}
            data-testid="button-whatsapp-hero"
          >
            WhatsApp Us
          </Button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <button
          onClick={scrollToAbout}
          className="text-white/70 hover:text-white transition-colors animate-bounce"
          data-testid="button-scroll-down"
        >
          <ArrowDown className="w-6 h-6" />
        </button>
      </div>
    </section>
  );
}