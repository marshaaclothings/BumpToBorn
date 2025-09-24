import { Camera, Heart, Instagram, Facebook, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleSocialClick = (platform: string) => {
    console.log(`${platform} clicked`);
    // TODO: Replace with actual social media links
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-primary text-primary-foreground py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Camera className="w-8 h-8" />
              <span className="font-serif text-2xl font-bold">
                Bumptoborn Photography
              </span>
            </div>
            <p className="text-primary-foreground/80 leading-relaxed">
              Capturing the precious journey from bump to baby with love, 
              warmth, and professional artistry. Every moment is a treasure.
            </p>
            <div className="flex items-center space-x-2 text-sm">
              <span>Made with</span>
              <Heart className="w-4 h-4 fill-current text-red-400" />
              <span>for growing families</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-semibold">Quick Links</h3>
            <div className="space-y-3">
              {[
                { name: 'About', href: '#about' },
                { name: 'Portfolio', href: '#portfolio' },
                { name: 'Services', href: '#services' },
                { name: 'Testimonials', href: '#testimonials' },
                { name: 'Contact', href: '#contact' }
              ].map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="block text-primary-foreground/80 hover:text-primary-foreground transition-colors duration-200"
                  data-testid={`link-footer-${link.name.toLowerCase()}`}
                >
                  {link.name}
                </a>
              ))}
            </div>
          </div>

          {/* Connect */}
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-semibold">Stay Connected</h3>
            <p className="text-primary-foreground/80">
              Follow us for the latest sessions and behind-the-scenes moments.
            </p>
            
            <div className="flex space-x-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleSocialClick('Instagram')}
                className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                data-testid="button-instagram"
              >
                <Instagram className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleSocialClick('Facebook')}
                className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                data-testid="button-facebook"
              >
                <Facebook className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleSocialClick('Email')}
                className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                data-testid="button-email"
              >
                <Mail className="w-4 h-4" />
              </Button>
            </div>

            <div className="pt-4">
              <Button
                variant="outline"
                onClick={scrollToTop}
                className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                data-testid="button-back-to-top"
              >
                Back to Top
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary-foreground/20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-primary-foreground/60">
              © {currentYear} Bumptoborn Photography. All rights reserved.
            </div>
            
            <div className="flex space-x-6 text-sm text-primary-foreground/60">
              <button 
                onClick={() => console.log('Privacy Policy clicked')}
                className="hover:text-primary-foreground transition-colors"
                data-testid="button-privacy"
              >
                Privacy Policy
              </button>
              <button 
                onClick={() => console.log('Terms clicked')}
                className="hover:text-primary-foreground transition-colors"
                data-testid="button-terms"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}