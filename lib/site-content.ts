export interface ProjectItem {
  id: string
  title: string
  description: string
  image: string
  tags: string[]
  liveUrl: string
  githubUrl: string
  isGame?: boolean
  embedUrl?: string
}

export interface HeroStat {
  value: string
  label: string
}

export interface HeroContent {
  roles: string[]
  founderPrefix: string
  founderHighlight: string
  bioText: string
  availabilityText: string
  stats: HeroStat[]
}

export interface ServicePackage {
  id: string
  title: string
  price: string
  timeline: string
  description: string
  highlights: string[]
  iconKey: 'code' | 'cpu' | 'gamepad'
}

export interface DigitalProductItem {
  id: string
  name: string
  price: string
  image: string
  description: string
  badge: string
  iconKey: 'code' | 'book' | 'ai' | 'mentor'
}

export interface SiteSettings {
  calendlyUrl: string
  contactEmail: string
  phoneNumber: string
}

export interface SiteContent {
  hero: HeroContent
  projects: ProjectItem[]
  services: ServicePackage[]
  digitalProducts: DigitalProductItem[]
  settings: SiteSettings
  updatedAt?: string
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    roles: ['Visionary Entrepreneur', 'Game Developer', 'AI Engineer'],
    founderPrefix: 'Founder of',
    founderHighlight: 'DailyEdge AI',
    bioText:
      'crafting digital experiences through game development, AI solutions, and coaching platforms for the next generation.',
    availabilityText: 'Available for hire & freelance work.',
    stats: [
      { value: '3000+', label: 'Beta Users' },
      { value: '$800/m', label: 'Income Stream' },
      { value: '56%', label: 'User Engagement' },
    ],
  },
  projects: [
    {
      id: 'dailyedge-ai',
      title: 'DailyEdge AI',
      description:
        'AI-powered coaching platform for Gen Z and millennials using SpeechSynthesis technology. Freemium model with 50+ beta users and 60% daily engagement.',
      image: '/dailyedge.png',
      tags: ['AI', 'SaaS', 'React Native', 'Firebase'],
      liveUrl: 'https://play.google.com/store/apps/details?id=com.wiseking.dailyedge&pcampaignid=web_share',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'dino-trip',
      title: 'Dino Trip',
      description:
        'An immersive mobile game featuring prehistoric adventures with stunning 2D graphics and engaging gameplay mechanics.',
      image: '/dino trip.jpg',
      tags: ['Mobile Game', 'Gdevelop', '2D Graphics'],
      liveUrl: 'https://wk-dev.itch.io/ultimate-dinosaur',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'candy-rush',
      title: 'Candy Rush: Brick Breaker',
      description:
        'A colorful action game that combines classic block-smashing mechanics with modern mobile gaming features.',
      image: '/block candy.png',
      tags: ['Action Game', 'Mobile', 'Casual'],
      liveUrl: 'https://play.google.com/store/apps/details?id=com.wiseking.cr&pcampaignid=web_share',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'space-gem',
      title: 'Space Gem',
      description:
        'Made with a smartphone no computer needed no code need over 400+ students has learn how to do thesame.',
      image: '/space gem.jpg',
      tags: ['Action', '2D Modeling', 'Endless'],
      liveUrl: 'https://wk-dev.itch.io/space-gem',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'mid-night-ball',
      title: 'Mid Night Ball',
      description: 'M.N.B game was the first real project I ever built in the world of game development',
      image: '/mnb.png',
      tags: ['Action', '2D Modeling', 'Adventure', 'Story'],
      liveUrl: 'https://wk-dev.itch.io/mid-night-ball',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'mini-world-of-tanks',
      title: 'Mini world of Tanks',
      description:
        'A mini world of tanks is a game where you get to play with tanks and destroy the enemy tanks of bugs. It is a fun and exciting game that is perfect for all ages.',
      image: '/Mini tank.png',
      tags: ['Action', 'Hot', 'Endless', 'Survival', '2D Modeling', 'Shooter'],
      liveUrl: 'https://wk-dev.itch.io/tower-defense-the-red-bug',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'udemy-course',
      title: 'Udemy Course',
      description: 'Space Gem online course with hundreds of students learning mobile game development from scratch.',
      image: '/udemy.png',
      tags: ['Education', 'Course', 'Mobile Dev'],
      liveUrl:
        'https://www.udemy.com/course/learn-how-to-make-games-with-your-smartphone/#:~:text=From%20understanding%20the%20basics%20of,games%20using%20just%20their%20phone.',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'brief-url',
      title: 'Brief.url',
      description: 'Innovative URL shortener with QR code generation, analytics, and custom branding features.',
      image: '/briefurl.png',
      tags: ['Web App', 'SaaS', 'Tools'],
      liveUrl: 'https://b-url.onrender.com/',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'questohive',
      title: 'Questohive.com',
      description:
        'Empowering Global students with AI-powered learning tools, verified past questions, resources and 24/7 academic support to excel and lead. Study Smart. Achieve better grades.',
      image: '/questohive bg.png',
      tags: ['Web App', 'SaaS', 'AI', 'Education'],
      liveUrl: 'https://questohive.com/',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'houseofina',
      title: 'HouseofInaofficial.com',
      description:
        'An E-commerce platform for fashion and clothing. Discover ready-to-wear luxury pieces or create a bespoke designed exclusively around your style, presence, and story.',
      image: '/houseofina bg.png',
      tags: ['Web App', 'E-commerce', 'Fashion', 'Clothing'],
      liveUrl: 'https://www.houseofinaofficial.com/',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'flowienote',
      title: 'FlowieNote: AI Note taker and task manager',
      description:
        'A productivity and note-taking app available on Google Play designed for fast capture and friction-free note-writing.',
      image: '/flowie note bg.png',
      tags: ['Productivity', 'Note-taking', 'Mobile'],
      liveUrl: 'https://play.google.com/store/apps/details?id=com.flowie.app&pcampaignid=web_share',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'slog',
      title: 'Slog: Time is Life',
      description: 'A game made from a game jam compition held while i was in school with the theme Time',
      image: '/slog bg.png',
      tags: ['Game', 'Game Jam', 'Survival', 'Web'],
      liveUrl: 'https://wk-dev.itch.io/slog',
      embedUrl: 'https://itch.io/embed-upload/7780314?color=333333',
      githubUrl: 'https://github.com/wk-developer',
      isGame: true,
    },
    {
      id: 'to-the-top',
      title: 'TO THE TOP: Fire Figher ',
      description: 'A game made from a game jam compition,  the theme UP',
      image: '/firefigher.png',
      tags: ['Action', 'Game Jam', 'Survival', 'Web, Endless'],
      liveUrl: 'https://wk-dev.itch.io/tothetop',
      embedUrl: 'https://itch.io/embed-upload/17666370?color=333333',
      githubUrl: 'https://github.com/wk-developer',
      isGame: true,
    },
    {
      id: 'shalom-medical',
      title: 'Shalom Medical',
      description:
        'A comprehensive hospital administration and patient management system for Shalom Medical Resources and Specialist Centre Ltd, featuring patient care records, admissions, billing, and analytics.',
      image: '/shalommedical.png',
      tags: ['Web App', 'Healthcare', 'SaaS', 'Dashboard'],
      liveUrl: 'https://www.shalommedicalresources.com/',
      githubUrl: 'https://github.com/wk-developer',
    },
    {
      id: 'kebino-studio',
      title: 'Kebino Studio',
      description:
        'A creative brand and design studio website crafting strategic visuals and digital systems for ambitious brands that want to stand out and grow with purpose.',
      image: '/kebino-studio.jpg',
      tags: ['Web App', 'Agency', 'Branding', 'UI/UX'],
      liveUrl: '#contact',
      githubUrl: 'https://github.com/wk-developer',
    },
  ],
  services: [
    {
      id: 'mvp-web-app',
      title: 'MVP Web App & Admin Systems',
      price: 'From $500',
      timeline: '2–4 weeks',
      description:
        'Full-stack Next.js & Firebase web apps, patient/client portals, and business dashboards built like Shalom Medical and Questohive.',
      highlights: ['Auth & Role-Based Admin', 'Database & Analytics', 'Payment Integration'],
      iconKey: 'code',
    },
    {
      id: 'ai-automation',
      title: 'AI & Automation Integration',
      price: 'From $350',
      timeline: '1–2 weeks',
      description:
        'Custom AI assistants, voice/speech workflows, and smart coaching features inspired by DailyEdge AI to automate your business.',
      highlights: ['Custom AI Workflows', 'API & Prompt Setup', 'Web / Mobile Ready'],
      iconKey: 'cpu',
    },
    {
      id: 'game-dev',
      title: 'Mobile & Web Game Dev',
      price: 'From $300',
      timeline: '1–3 weeks',
      description:
        'Engaging 2D mobile, Android, or browser-playable promotional games built for brands, creators, and indie launches.',
      highlights: ['Android & HTML5 Web', 'AdMob / Monetization', 'Play Store / Itch Ready'],
      iconKey: 'gamepad',
    },
  ],
  digitalProducts: [
    {
      id: 'digital-hospital-admin-starter',
      name: 'Clinic & Admin Dashboard Starter',
      price: '$49.00',
      image: '/shalommedical.png',
      description:
        'Production-ready Next.js + Firebase admin architecture with patient/client records, admissions, billing, and analytics.',
      badge: 'Template',
      iconKey: 'code',
    },
    {
      id: 'digital-smartphone-gamedev-pack',
      name: 'Smartphone Game Dev Bootcamp & Templates',
      price: '$29.00',
      image: '/space gem.jpg',
      description:
        'Direct access to my mobile game-dev lessons plus reusable GDevelop project templates so you can build and publish fast.',
      badge: 'Course + Files',
      iconKey: 'book',
    },
    {
      id: 'digital-ai-saas-blueprint',
      name: 'AI SaaS & Coaching App Blueprint',
      price: '$39.00',
      image: '/dailyedge.png',
      description:
        'Complete architecture guide, Firebase setup, AI prompt templates, and launch checklist used to ship DailyEdge AI.',
      badge: 'Blueprint',
      iconKey: 'ai',
    },
    {
      id: 'digital-1on1-mentorship',
      name: '1-on-1 Mentorship & Code Review (60 Min)',
      price: '$25.00',
      image: '/Wiseking brand logo 1_1.jpeg',
      description:
        'Live debugging, architecture review, or career & freelancing roadmap. Complete payment then lock in your time on Calendly.',
      badge: 'Coaching',
      iconKey: 'mentor',
    },
  ],
  settings: {
    calendlyUrl: 'https://calendly.com/mrwiseking/30min',
    contactEmail: 'w.kdevs@gmail.com',
    phoneNumber: '+234 814 000 1892',
  },
}

export function mergeSiteContent(partial: Partial<SiteContent> | null | undefined): SiteContent {
  if (!partial) return DEFAULT_SITE_CONTENT
  return {
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      ...(partial.hero || {}),
      roles:
        Array.isArray(partial.hero?.roles) && partial.hero!.roles.length > 0
          ? partial.hero!.roles
          : DEFAULT_SITE_CONTENT.hero.roles,
      stats:
        Array.isArray(partial.hero?.stats) && partial.hero!.stats.length > 0
          ? partial.hero!.stats
          : DEFAULT_SITE_CONTENT.hero.stats,
    },
    projects: Array.isArray(partial.projects) ? partial.projects : DEFAULT_SITE_CONTENT.projects,
    services:
      Array.isArray(partial.services) && partial.services.length > 0
        ? partial.services
        : DEFAULT_SITE_CONTENT.services,
    digitalProducts:
      Array.isArray(partial.digitalProducts) && partial.digitalProducts.length > 0
        ? partial.digitalProducts
        : DEFAULT_SITE_CONTENT.digitalProducts,
    settings: {
      ...DEFAULT_SITE_CONTENT.settings,
      ...(partial.settings || {}),
    },
    updatedAt: partial.updatedAt,
  }
}
