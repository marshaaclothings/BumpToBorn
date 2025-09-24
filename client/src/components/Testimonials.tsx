import { Card, CardContent } from '@/components/ui/card';
import { Star, Quote } from 'lucide-react';

// TODO: Remove mock data - replace with real testimonials
const testimonials = [
  {
    id: 1,
    name: 'Priya & Arjun',
    text: 'The photos are magical! The maternity shoot made me feel beautiful, and the newborn session captured every tiny detail of my baby. Thank you for these priceless memories!',
    rating: 5,
    session: 'Bump to Baby Package'
  },
  {
    id: 2,
    name: 'Sarah M.',
    text: 'Professional, patient, and incredibly talented. Our newborn was fussy but the photographer worked miracles. The photos exceeded our expectations completely.',
    rating: 5,
    session: 'Newborn Photography'
  },
  {
    id: 3,
    name: 'Jessica & Mark',
    text: 'From booking to final delivery, everything was seamless. The maternity photos captured the joy and anticipation we felt during pregnancy perfectly.',
    rating: 5,
    session: 'Maternity Photography'
  }
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-6">
            Words from Happy Families
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            See what our clients say about their photography experience with us
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <Card 
              key={testimonial.id} 
              className="hover-elevate transition-all duration-300 relative"
              data-testid={`card-testimonial-${testimonial.id}`}
            >
              <CardContent className="p-8">
                {/* Quote Icon */}
                <div className="absolute -top-4 left-8">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                    <Quote className="w-4 h-4" />
                  </div>
                </div>

                {/* Stars */}
                <div className="flex items-center space-x-1 mb-6 mt-4">
                  {[...Array(testimonial.rating)].map((_, index) => (
                    <Star 
                      key={index} 
                      className="w-5 h-5 fill-primary text-primary"
                    />
                  ))}
                </div>

                {/* Testimonial Text */}
                <blockquote className="text-foreground mb-6 leading-relaxed">
                  "{testimonial.text}"
                </blockquote>

                {/* Author */}
                <div className="border-t border-border pt-6">
                  <div className="font-semibold text-primary text-lg">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.session}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid sm:grid-cols-3 gap-8 text-center">
          <div className="space-y-2">
            <div className="text-4xl font-bold text-primary font-serif">200+</div>
            <div className="text-muted-foreground">Happy Families</div>
          </div>
          <div className="space-y-2">
            <div className="text-4xl font-bold text-primary font-serif">5★</div>
            <div className="text-muted-foreground">Average Rating</div>
          </div>
          <div className="space-y-2">
            <div className="text-4xl font-bold text-primary font-serif">3+</div>
            <div className="text-muted-foreground">Years Experience</div>
          </div>
        </div>
      </div>
    </section>
  );
}