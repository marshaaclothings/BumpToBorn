import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, X } from 'lucide-react';
import { whatsappActions } from '@/lib/whatsapp';

export default function WhatsAppFloat() {
  const [isOpen, setIsOpen] = useState(false);

  const quickActions = [
    { label: 'General Inquiry', action: whatsappActions.general },
    { label: 'Maternity Session', action: whatsappActions.maternity },
    { label: 'Newborn Session', action: whatsappActions.newborn },
    { label: 'Bump to Baby Package', action: whatsappActions.combo },
    { label: 'Pricing Info', action: whatsappActions.pricing },
  ];

  const handleActionClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Quick actions menu */}
      {isOpen && (
        <Card className="mb-4 w-64 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-primary">Quick WhatsApp</h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setIsOpen(false)}
                data-testid="button-close-whatsapp-menu"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {quickActions.map((item, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full justify-start text-sm h-auto p-2 hover:bg-green-50 dark:hover:bg-green-900/20"
                  onClick={() => handleActionClick(item.action)}
                  data-testid={`whatsapp-quick-${index}`}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Choose an option to start chatting with us on WhatsApp
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main WhatsApp button */}
      <Button
        size="icon"
        className="h-14 w-14 rounded-full bg-green-500 hover:bg-green-600 shadow-lg text-white animate-pulse hover:animate-none"
        onClick={() => setIsOpen(!isOpen)}
        data-testid="whatsapp-float-button"
      >
        <MessageCircle className="w-6 h-6" />
      </Button>
    </div>
  );
}