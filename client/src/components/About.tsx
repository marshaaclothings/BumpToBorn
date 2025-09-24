import { Card } from '@/components/ui/card';
import { Heart, Shield, Camera } from 'lucide-react';
import photographerImage from '@assets/generated_images/photographer_professional_headshot_81792dfa.png';

export default function About() {
  return (
    <section id="about" className="py-20 bg-card">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <div className="order-2 lg:order-1">
            <div className="relative">
              <img
                src={photographerImage}
                alt="Professional photographer"
                className="w-full max-w-md mx-auto rounded-lg shadow-lg object-cover aspect-square"
              />
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary/10 rounded-full -z-10" />
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-accent/20 rounded-full -z-10" />
            </div>
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2 space-y-8">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-6">
                A Story of Love, Light & Little Miracles
              </h2>
              <div className="space-y-6 text-lg leading-relaxed text-foreground">
                <p>
                  At Bumptoborn Photography, we believe every journey into motherhood and every tiny 
                  newborn moment is a treasure worth preserving. Our passion is capturing the glow of 
                  expectant mothers and the innocence of little ones in timeless photographs.
                </p>
                <p>
                  With a warm, natural style and safe, comforting settings, we ensure both moms and 
                  babies feel relaxed throughout the session. Because these aren't just photos — 
                  they're memories you'll cherish forever.
                </p>
              </div>
            </div>

            {/* Features */}
            <div className="grid sm:grid-cols-3 gap-6">
              <Card className="p-6 text-center hover-elevate">
                <Heart className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-2">Heartfelt Approach</h3>
                <p className="text-sm text-muted-foreground">Every session is filled with love and care</p>
              </Card>
              
              <Card className="p-6 text-center hover-elevate">
                <Shield className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-2">Safe & Comfortable</h3>
                <p className="text-sm text-muted-foreground">Your safety and comfort are our priority</p>
              </Card>
              
              <Card className="p-6 text-center hover-elevate">
                <Camera className="w-8 h-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-foreground mb-2">Professional Quality</h3>
                <p className="text-sm text-muted-foreground">Beautiful, timeless photographs to treasure</p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}