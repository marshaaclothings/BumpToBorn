import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExternalLink } from 'lucide-react';
import maternityImage from '@assets/generated_images/maternity_hero_portrait_ff451e67.png';
import newbornImage from '@assets/generated_images/newborn_baby_portrait_64555a95.png';
import bondImage from '@assets/generated_images/mother_baby_bond_2dd4ce1c.png';

const portfolioCategories = [
  {
    id: 'all',
    name: 'All Work',
    description: 'View all our beautiful photography'
  },
  {
    id: 'maternity',
    name: 'Maternity Moments',
    description: 'Elegant portraits highlighting the beauty of motherhood'
  },
  {
    id: 'newborn',
    name: 'Newborn Bliss',
    description: 'Soft, cozy images capturing newborn innocence'
  },
  {
    id: 'bond',
    name: 'Mother & Baby Bond',
    description: 'Tender emotional connections'
  }
];

// TODO: Remove mock data - replace with real portfolio images
const portfolioImages = [
  {
    id: 1,
    category: 'maternity',
    image: maternityImage,
    title: 'Expecting Miracle',
    description: 'Beautiful maternity portrait celebrating motherhood'
  },
  {
    id: 2,
    category: 'newborn',
    image: newbornImage,
    title: 'Sweet Dreams',
    description: 'Peaceful newborn sleeping portrait'
  },
  {
    id: 3,
    category: 'bond',
    image: bondImage,
    title: 'Pure Love',
    description: 'Tender moment between mother and baby'
  },
  {
    id: 4,
    category: 'maternity',
    image: maternityImage,
    title: 'Glowing Beauty',
    description: 'Radiant expectant mother portrait'
  },
  {
    id: 5,
    category: 'newborn',
    image: newbornImage,
    title: 'Tiny Wonder',
    description: 'Adorable newborn detail shots'
  },
  {
    id: 6,
    category: 'bond',
    image: bondImage,
    title: 'First Embrace',
    description: 'Emotional connection captured beautifully'
  }
];

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredImages = activeCategory === 'all' 
    ? portfolioImages 
    : portfolioImages.filter(img => img.category === activeCategory);

  const handleViewGallery = () => {
    console.log('View Full Gallery clicked');
    // TODO: Implement full gallery view or external link
  };

  return (
    <section id="portfolio" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-6">
            Our Portfolio
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover the beauty and emotion in every frame we capture
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {portfolioCategories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? "default" : "outline"}
              onClick={() => setActiveCategory(category.id)}
              className="px-6 py-2"
              data-testid={`button-category-${category.id}`}
            >
              {category.name}
            </Button>
          ))}
        </div>

        {/* Category Description */}
        <div className="text-center mb-12">
          <p className="text-lg text-muted-foreground">
            {portfolioCategories.find(cat => cat.id === activeCategory)?.description}
          </p>
        </div>

        {/* Portfolio Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {filteredImages.map((item) => (
            <Card 
              key={item.id} 
              className="group overflow-hidden hover-elevate transition-all duration-300"
              data-testid={`card-portfolio-${item.id}`}
            >
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                    data-testid={`button-view-${item.id}`}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View
                  </Button>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* View Full Gallery Button */}
        <div className="text-center">
          <Button
            size="lg"
            onClick={handleViewGallery}
            className="px-8 py-3"
            data-testid="button-view-full-gallery"
          >
            View Full Gallery
          </Button>
        </div>
      </div>
    </section>
  );
}