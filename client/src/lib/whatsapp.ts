// WhatsApp integration utilities
// Business WhatsApp number - can be configured via environment variable
const BUSINESS_WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '15551234567';

export interface WhatsAppMessageOptions {
  sessionType?: string;
  name?: string;
  preferredDate?: string;
  customMessage?: string;
}

export function createWhatsAppMessage(options: WhatsAppMessageOptions = {}): string {
  const { sessionType, name, preferredDate, customMessage } = options;
  
  if (customMessage) {
    return customMessage;
  }

  let message = `Hello! I'm interested in booking a photography session with Bumptoborn Photography.`;
  
  if (name) {
    message = `Hello! My name is ${name} and I'm interested in booking a photography session with Bumptoborn Photography.`;
  }
  
  if (sessionType) {
    const sessionName = sessionType.toLowerCase().includes('maternity') ? 'maternity photography' :
                       sessionType.toLowerCase().includes('newborn') ? 'newborn photography' :
                       sessionType.toLowerCase().includes('combo') ? 'bump to baby package' :
                       sessionType.toLowerCase();
    message += `\n\nI'm specifically interested in: ${sessionName}`;
  }
  
  if (preferredDate) {
    message += `\n\nPreferred session date: ${preferredDate}`;
  }
  
  message += `\n\nI'd love to learn more about your packages and availability. Thank you!`;
  
  return message;
}

export function openWhatsApp(options: WhatsAppMessageOptions = {}): void {
  const message = createWhatsAppMessage(options);
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodedMessage}`;
  
  // Open in new tab/window
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
}

export function getWhatsAppUrl(options: WhatsAppMessageOptions = {}): string {
  const message = createWhatsAppMessage(options);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

// Quick action buttons for different scenarios
export const whatsappActions = {
  general: () => openWhatsApp(),
  
  maternity: () => openWhatsApp({ 
    sessionType: 'maternity',
    customMessage: 'Hi! I\'m interested in booking a maternity photography session. I\'d love to learn about your packages and availability. Could you please share more details? Thank you!'
  }),
  
  newborn: () => openWhatsApp({ 
    sessionType: 'newborn',
    customMessage: 'Hello! I\'m expecting and would like to book a newborn photography session. Can you tell me about your newborn packages and when I should book? Thank you!'
  }),
  
  combo: () => openWhatsApp({ 
    sessionType: 'combo',
    customMessage: 'Hi! I\'m interested in your Bump to Baby package that includes both maternity and newborn sessions. Could you share the details and pricing? Thank you!'
  }),
  
  urgent: () => openWhatsApp({ 
    customMessage: 'Hi! I have an urgent inquiry about booking a photography session. Could you please contact me as soon as possible? Thank you!'
  }),
  
  pricing: () => openWhatsApp({ 
    customMessage: 'Hello! I\'d like to learn more about your photography packages and pricing. Could you please share your current rates and what\'s included? Thank you!'
  })
};