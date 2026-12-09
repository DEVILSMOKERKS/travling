// Centralized site contact, social, and location configuration.
// TODO: Replace all placeholder values marked with TODO before production launch.

export const siteConfig = {
  siteName: 'Himalayan Trails',
  tagline: 'Small-group Himalayan treks, thoughtfully led and safety-first.',

  // TODO: Replace with your real business phone number (displayed & tel: link)
  phoneDisplay: '+91XXXXXXXXXX',
  phoneHref: '+91XXXXXXXXXX',

  // TODO: Replace with your real WhatsApp number (digits only with country code, e.g. 919876543210)
  whatsappNumber: '91XXXXXXXXXX',

  // TODO: Replace with your real contact email address
  email: 'info@example.com',

  // TODO: Replace with your real base office address
  address: 'TODO: Himalayan Trails Base Office, Tapovan, Rishikesh, Uttarakhand 249192',

  // TODO: Confirm or update your real customer support hours
  officeHours: 'Mon – Sun: 7:00 AM – 9:00 PM IST',

  // TODO: Replace with your real Google Maps embed iframe src URL
  mapEmbedUrl:
    'https://www.google.com/maps?q=Tapovan,Rishikesh,Uttarakhand&output=embed',

  // TODO: Replace with your real Google Maps share link
  mapDirectionsUrl: 'https://maps.google.com/?q=Tapovan,Rishikesh,Uttarakhand',

  // TODO: Replace with your real social media profile URLs
  social: {
    instagram: 'https://instagram.com/TODO_himalayan_trails',
    youtube: 'https://youtube.com/@TODO_himalayan_trails',
    facebook: 'https://facebook.com/TODO_himalayan_trails',
  },
}

function isRealValue(value) {
  return Boolean(value && String(value).trim() && !String(value).includes('undefined'))
}

export function getContactInfo(apiSettings = {}) {
  const cleanPhoneHref = siteConfig.phoneHref.replace(/[^\d+]/g, '') || '+91XXXXXXXXXX'
  const cleanWhatsapp = siteConfig.whatsappNumber.replace(/\D/g, '') || siteConfig.whatsappNumber

  return {
    siteName: isRealValue(apiSettings.site_name) ? apiSettings.site_name : siteConfig.siteName,
    phoneDisplay: siteConfig.phoneDisplay,
    phoneHref: cleanPhoneHref,
    whatsappDigits: cleanWhatsapp,
    email: siteConfig.email,
    address: siteConfig.address,
    officeHours: siteConfig.officeHours,
    mapEmbedUrl: siteConfig.mapEmbedUrl,
    mapDirectionsUrl: siteConfig.mapDirectionsUrl,
    social: siteConfig.social,
    heroTitle: isRealValue(apiSettings.hero_title) ? apiSettings.hero_title : 'Walk beyond the ordinary',
    heroSubtitle: isRealValue(apiSettings.hero_subtitle)
      ? apiSettings.hero_subtitle
      : 'Small-group Himalayan treks led by certified local mountain guides across Uttarakhand & Himachal Pradesh.',
  }
}

export function buildWhatsAppUrl(message) {
  const digits = String(siteConfig.whatsappNumber || '').replace(/\D/g, '') || '91XXXXXXXXXX'
  const text = encodeURIComponent(
    message || "Hi! I'd like to enquire about a Himalayan trek with Himalayan Trails."
  )
  return `https://wa.me/${digits}?text=${text}`
}

export function buildTrekWhatsAppMessage(trek) {
  if (!trek) return "Hi, I'm interested in booking a Himalayan trek. Please share upcoming dates and details."
  const duration = trek.days ? `${trek.days} days` : `${trek.nights || ''} nights`
  return `Hi, I'm interested in ${trek.name} (${duration}). Please share dates and details.`
}
