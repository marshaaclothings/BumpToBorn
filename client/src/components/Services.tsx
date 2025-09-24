import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Baby, Heart, Package, Star, Clock, Users } from 'lucide-react';

const services = [
  {
    id: 'maternity',
    title: 'Maternity Photography',
    description: 'Celebrate your glow and motherhood journey with elegant, timeless portraits.',
    icon: Heart,
    features: ['1-2 hour session', 'Multiple outfit changes', 'Partner & family shots', '30+ edited photos'],
    popular: false
  },
  {
    id: 'newborn',
    title: 'Newborn Photography',
    description: 'Safe, cozy, and heartwarming captures of your little one\'s earliest days.',
    icon: Baby,
    features: ['2-3 hour session', 'Props & styling included', 'Parent & sibling photos', '40+ edited photos'],
    popular: true
  },
  {
    id: 'combo',
    title: 'Bump to Baby Package',
    description: 'Combine maternity + newborn sessions for a complete story.',
    icon: Package,
    features: ['Both sessions included', 'Storytelling approach', 'Discounted rate', '60+ edited photos'],
    popular: false
  }
];

const addOns = [
  { name: 'Premium Albums', icon: Package },
  { name: 'Framed Wall Portraits', icon: Star },
  { name: 'Digital Collections', icon: Users },
  { name: 'Rush Processing', icon: Clock }
];

export default function Services() {
  const handleRequestDetails = (serviceId: string) => {
    const serviceMessages = {
      maternity: 'Hi! I\'d like to learn more about your maternity photography packages. Could you share the details, pricing, and what\'s included? Thank you!',
      newborn: 'Hello! I\'m interested in your newborn photography session. Can you tell me about the packages, what\'s included, and when I should book? Thank you!',
      combo: 'Hi! I\'m very interested in your Bump to Baby package. Could you share the details about what\'s included and the pricing for both maternity and newborn sessions? Thank you!'
    };
    
    const message = serviceMessages[serviceId as keyof typeof serviceMessages] || 
                   'Hi! I\'d like to learn more about your photography packages and pricing. Could you share more details? Thank you!';
    
    import('@/lib/whatsapp').then(({ openWhatsApp }) => {
      openWhatsApp({ customMessage: message });
    });
  };

  const handleBookSession = () => {
    const contactElement = document.getElementById('contact');
    if (contactElement) {
      contactElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="services" className="py-20 bg-card">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-6">
            Our Sessions
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Professional photography sessions designed to capture your most precious moments
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {services.map((service) => {
            const IconComponent = service.icon;
            return (
              <Card 
                key={service.id} 
                className={`relative hover-elevate transition-all duration-300 ${
                  service.popular ? 'border-primary shadow-lg' : ''
                }`}
                data-testid={`card-service-${service.id}`}
              >
                {service.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl font-serif text-primary">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  <p className="text-muted-foreground text-center">
                    {service.description}
                  </p>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">What's Included:</h4>
                    <ul className="space-y-2">
                      {service.features.map((feature, index) => (
                        <li key={index} className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleRequestDetails(service.id)}
                    data-testid={`button-request-details-${service.id}`}
                  >
                    Request Package Details
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Add-ons Section */}
        <div className="text-center mb-12">
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-primary mb-8">
            Available Add-ons
          </h3>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {addOns.map((addOn, index) => {
              const IconComponent = addOn.icon;
              return (
                <div key={index} className="flex items-center space-x-3 p-4 bg-background rounded-lg hover-elevate">
                  <IconComponent className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground font-medium">{addOn.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button
            size="lg"
            onClick={handleBookSession}
            className="px-8 py-3"
            data-testid="button-book-session-services"
          >
            Book Your Session Today
          </Button>
        </div>
      </div>
    </section>
  );
}