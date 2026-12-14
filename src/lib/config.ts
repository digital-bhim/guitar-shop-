export const siteConfig = {
  name: "Nepal Guitar House",
  tagline: "Find Your Sound. Play Your Story.",
  whatsapp: "9779800000000",
  email: "digitaltamang51@gmail.com",
};

export const whatsappUrl = (message: string) =>
  `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;
