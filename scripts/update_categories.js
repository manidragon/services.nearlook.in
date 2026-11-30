const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, '../src/lib/marketplaceCategories.ts');

const content = `export interface MarketplaceSubcategory {
  id: string;
  name: string;
  icon?: string;
  keywords: string[];
}

export interface MarketplaceCategory {
  id: string;
  name: string;
  icon: string;
  domain: 'SERVICES' | 'SHOPS_PRODUCTS';
  badge?: string;
  description: string;
  subcategories: MarketplaceSubcategory[];
}

export const MARKETPLACE_ZONES = [
  { id: 'ALL', name: 'All Zones', icon: '📍' },
  { id: 'Theni', name: 'Theni', icon: '🏙️' },
  { id: 'Periyakulam', name: 'Periyakulam', icon: '🌿' },
  { id: 'Aundipatty', name: 'Aundipatty', icon: '🏘️' },
  { id: 'Bodi', name: 'Bodi (Bodinayakanur)', icon: '⛰️' },
  { id: 'Chinnamanur', name: 'Chinnamanur', icon: '🏪' },
  { id: 'Palayam', name: 'Palayam', icon: '🏛️' },
  { id: 'Cumbum', name: 'Cumbum', icon: '🍇' },
  { id: 'Bengaluru', name: 'Bengaluru', icon: '🏢' },
  { id: 'Chennai', name: 'Chennai', icon: '🌊' },
  { id: 'Mumbai', name: 'Mumbai', icon: '🌆' }
];

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  // 1. IT, Software & Digital Services (Dedicated Global Tech Category)
  {
    id: 'IT_DIGITAL_SERVICES',
    name: 'IT, Software & Digital Services',
    icon: '💻',
    domain: 'SERVICES',
    badge: 'Global Tech',
    description: 'Custom web apps, mobile apps, SaaS development, AI automation, cloud hosting, cybersecurity & digital marketing',
    subcategories: [
      { 
        id: 'software_web_dev', 
        name: 'Software & Web Development', 
        icon: '🌐', 
        keywords: ['web development', 'website', 'mobile app', 'saas', 'full stack', 'next.js', 'react', 'api integration', 'node.js'] 
      },
      { 
        id: 'ai_cloud_infrastructure', 
        name: 'AI, Cloud & IT Infrastructure', 
        icon: '🤖', 
        keywords: ['ai automation', 'artificial intelligence', 'chatbots', 'cloud hosting', 'aws', 'gcp', 'cybersecurity audit', 'it support', 'networking'] 
      },
      { 
        id: 'digital_marketing_creative', 
        name: 'Digital Marketing & Creative', 
        icon: '📈', 
        keywords: ['seo', 'performance marketing', 'social media', 'ui ux', 'design system', 'video production', 'brand identity', 'meta ads'] 
      }
    ]
  },

  // 2. Home & Appliance Repair
  {
    id: 'ELECTRONICS_APPLIANCE',
    name: 'Home & Appliance Repair',
    icon: '🔧',
    domain: 'SERVICES',
    badge: 'Instant Slot',
    description: 'Smart TV, refrigerator, washing machine, AC jet cleaning, microwave, laptop & home gadgets',
    subcategories: [
      { id: 'ac_service', name: 'Air Conditioner Jet Service & Gas', icon: '❄️', keywords: ['ac', 'ac service', 'ac gas', 'split ac', 'window ac', 'jet foam cleaning'] },
      { id: 'fridge_service', name: 'Refrigerator Diagnostics & Gas', icon: '🧊', keywords: ['refrigerator', 'fridge', 'gas refill', 'cooling issue', 'single door', 'double door'] },
      { id: 'washing_machine', name: 'Washing Machine Drum & Motor', icon: '🧺', keywords: ['washing machine', 'drum issue', 'front load', 'top load', 'motor repair'] },
      { id: 'tv_repair', name: 'Smart TV Screen & Wall Mount', icon: '📺', keywords: ['tv', 'smart tv', 'tv wall mount', 'tv display', 'led tv repair', 'sound issue'] },
      { id: 'pc_mobile_repair', name: 'Laptop, PC & Mobile Hardware', icon: '💻', keywords: ['laptop', 'computer', 'screen replacement', 'mobile repair', 'battery change'] }
    ]
  },

  // 3. Salon, Spa & Wellness
  {
    id: 'SALON_SPA',
    name: 'Salon, Spa & Wellness',
    icon: '💇',
    domain: 'SERVICES',
    badge: 'Popular',
    description: 'Hair cuts, beard grooming, hydra facials, bridal packages, hair spa & ayurvedic therapy',
    subcategories: [
      { id: 'haircut_men', name: 'Men Hair Cut & Styling', icon: '✂️', keywords: ['hair cut', 'haircut', 'men haircut', 'fade cut', 'trim', 'buzz cut'] },
      { id: 'haircut_women', name: 'Women Haircut & Styling', icon: '💇‍♀️', keywords: ['women haircut', 'hair cut', 'layer cut', 'bob cut', 'blow dry', 'hair style'] },
      { id: 'beard_grooming', name: 'Beard Trim & Hot Shave', icon: '🧔', keywords: ['beard', 'shave', 'beard styling', 'mustache', 'hot towel'] },
      { id: 'facials_skincare', name: 'Facials & D-Tan Glow', icon: '✨', keywords: ['facial', 'd-tan', 'bleach', 'skin glow', 'hydra facial', 'fruit facial'] },
      { id: 'hair_spa_keratin', name: 'Hair Spa & Keratin Therapy', icon: '💆', keywords: ['hair spa', 'keratin', 'protein treatment', 'anti-dandruff', 'hair smoothing'] },
      { id: 'bridal_makeup', name: 'Bridal & Groom Makeup', icon: '💄', keywords: ['bridal', 'groom makeup', 'party makeup', 'saree draping', 'hd makeup'] },
      { id: 'pedi_mani', name: 'Pedicure & Manicure', icon: '💅', keywords: ['pedicure', 'manicure', 'nail art', 'hand spa', 'foot massage'] },
      { id: 'massage_therapy', name: 'Ayurvedic Massage & Spa', icon: '🌿', keywords: ['massage', 'spa', 'aromatherapy', 'oil massage', 'body polish'] }
    ]
  },

  // 4. Health, Fitness & Yoga
  {
    id: 'HEALTH_FITNESS',
    name: 'Health, Fitness & Yoga',
    icon: '🏋️',
    domain: 'SERVICES',
    description: 'Personal 1-on-1 gym trainers, yoga therapy, sports conditioning & certified clinical dietitians',
    subcategories: [
      { id: 'personal_fitness', name: 'Personal Fitness & Weight Loss', icon: '💪', keywords: ['gym', 'personal trainer', 'weight loss', 'fat loss', 'muscle gain', 'workout'] },
      { id: 'yoga_meditation', name: 'Traditional Yoga & Meditation', icon: '🧘', keywords: ['yoga', 'pranayama', 'meditation', 'stress relief', 'hatha yoga'] },
      { id: 'diet_nutrition', name: 'Certified Diet & Nutrition Plan', icon: '🥗', keywords: ['diet', 'nutritionist', 'meal plan', 'calorie tracking', 'keto', 'diabetic nutrition'] },
      { id: 'sports_conditioning', name: 'Athletic Strength & Conditioning', icon: '🏃', keywords: ['sports training', 'endurance', 'cardio', 'athletic coaching'] }
    ]
  },

  // 5. Business, Legal & Finance
  {
    id: 'BUSINESS_LEGAL_FINANCE',
    name: 'Business, Legal & Finance',
    icon: '⚖️',
    domain: 'SERVICES',
    badge: 'Enterprise',
    description: 'GST filing, company registration, trademark, contract drafting & Chartered Accountant audit',
    subcategories: [
      { id: 'gst_taxation', name: 'GST & Statutory Tax Filing', icon: '📊', keywords: ['gst', 'tax filing', 'income tax', 'itr', 'tds', 'accounting'] },
      { id: 'company_registration', name: 'Company & Trademark Registration', icon: '🏢', keywords: ['pvt ltd', 'llp', 'trademark', 'incorporation', 'mca', 'ip'] },
      { id: 'legal_drafting', name: 'Corporate Legal & Contract Drafting', icon: '📜', keywords: ['contracts', 'nda', 'sow', 'agreement', 'legal notice', 'terms of service'] },
      { id: 'audit_reconciliation', name: 'CA Audit & Financial Advisory', icon: '💼', keywords: ['ca', 'chartered accountant', 'audit', 'balance sheet', 'financial planning'] }
    ]
  },

  // 6. Automotive & Transport
  {
    id: 'AUTOMOBILE',
    name: 'Automotive & Transport Care',
    icon: '🚗',
    domain: 'SERVICES',
    description: 'Two-wheeler general service, car wash, engine oil, brakes & puncture',
    subcategories: [
      { id: 'bike_general_service', name: 'Bike General Service & Oil', icon: '🏍️', keywords: ['bike service', 'scooter service', 'engine oil', 'chain lube', 'two wheeler'] },
      { id: 'car_wash_detailing', name: 'Car Foam Wash & Polish', icon: '🚙', keywords: ['car wash', 'foam wash', 'interior vacuum', 'teflon polish', 'car spa'] },
      { id: 'tyre_puncture_alignment', name: 'Tyre Puncture & Alignment', icon: '🛞', keywords: ['puncture', 'tubeless puncture', 'wheel alignment', 'wheel balancing', 'tyre change'] },
      { id: 'engine_brake_overhaul', name: 'Engine & Brake Overhaul', icon: '🛠️', keywords: ['brake pad', 'engine overhaul', 'clutch plate', 'battery jumpstart'] }
    ]
  },

  // 7. Electricals & Solar Panels
  {
    id: 'ELECTRICALS',
    name: 'Electricals & Solar Panels',
    icon: '⚡',
    domain: 'SERVICES',
    description: 'House wiring, fans, inverters, switchboards, short circuits & solar setup',
    subcategories: [
      { id: 'fan_light_fitting', name: 'Fan & Light Installation', icon: '💡', keywords: ['fan', 'light', 'chandelier', 'tube light', 'bulb', 'led installation'] },
      { id: 'short_circuit_repair', name: 'Short Circuit & MCB Fix', icon: '🔌', keywords: ['short circuit', 'mcb', 'fuse', 'tripping', 'power loss', 'wiring burn'] },
      { id: 'inverter_battery', name: 'Inverter & Battery Setup', icon: '🔋', keywords: ['inverter', 'battery', 'ups', 'power backup', 'dual battery'] },
      { id: 'house_rewiring', name: 'House Rewiring & Sockets', icon: '🏠', keywords: ['rewiring', 'new house wiring', 'socket', 'switchboard', 'earthing'] },
      { id: 'solar_panel', name: 'Solar Panel Setup & AMC', icon: '☀️', keywords: ['solar', 'solar panel', 'rooftop solar', 'solar inverter', 'green power'] }
    ]
  },

  // 8. Plumbing & Water Care
  {
    id: 'PLUMBING',
    name: 'Plumbing & Water Care',
    icon: '🚰',
    domain: 'SERVICES',
    description: 'Pipe leakage, tap replacement, drainage clog cleaning & tank service',
    subcategories: [
      { id: 'pipe_leakage', name: 'Pipe Leakage & Crack Fix', icon: '🚿', keywords: ['leakage', 'pipe leak', 'pvc pipe', 'cpvc', 'water leakage'] },
      { id: 'tap_shower_fitting', name: 'Tap, Valve & Shower Fitting', icon: '🚰', keywords: ['tap', 'faucet', 'shower', 'valve', 'mixer', 'health faucet'] },
      { id: 'drain_clog_cleaning', name: 'Blocked Drain & Basin Clean', icon: '🧼', keywords: ['drain', 'clog', 'blockage', 'sink clog', 'toilet block'] },
      { id: 'water_tank_cleaning', name: 'Water Tank Sanitization', icon: '💧', keywords: ['tank cleaning', 'water tank', 'sintex tank', 'sump cleaning'] },
      { id: 'motor_pump_service', name: 'Motor Pump Installation', icon: '⚙️', keywords: ['motor', 'submersible pump', 'water pump', 'pressure pump'] }
    ]
  },

  // 9. Deep Cleaning & House Care
  {
    id: 'CLEANING_HOUSECARE',
    name: 'Deep Cleaning & House Care',
    icon: '🧹',
    domain: 'SERVICES',
    description: 'Full home deep cleaning, sofa shampoo, pest control & waterproofing',
    subcategories: [
      { id: 'full_home_cleaning', name: 'Full Home Deep Cleaning', icon: '🏡', keywords: ['deep cleaning', 'home cleaning', 'house cleaning', 'villa cleaning'] },
      { id: 'sofa_carpet_shampoo', name: 'Sofa & Carpet Shampooing', icon: '🛋️', keywords: ['sofa cleaning', 'carpet cleaning', 'mattress shampoo', 'stain removal'] },
      { id: 'kitchen_bathroom_clean', name: 'Kitchen & Bathroom Scrub', icon: '🚽', keywords: ['bathroom cleaning', 'kitchen degrease', 'tile scrub', 'chimney clean'] },
      { id: 'pest_control', name: 'Termite & Cockroach Pest Control', icon: '🐜', keywords: ['pest control', 'termite', 'cockroach', 'bedbug', 'mosquito fogging'] },
      { id: 'waterproofing_housecare', name: 'Wall Seepage & Waterproofing', icon: '🛡️', keywords: ['waterproofing', 'wall seepage', 'roof leakage', 'crack seal'] }
    ]
  },

  // 10. Wood Works & Carpentry
  {
    id: 'WOODWORKS_CARPENTRY',
    name: 'Wood Works & Carpentry',
    icon: '🪚',
    domain: 'SERVICES',
    description: 'Custom wardrobes, door repair, modular kitchen & furniture polish',
    subcategories: [
      { id: 'wardrobe_cupboard', name: 'Custom Wardrobes & Lofts', icon: '🚪', keywords: ['wardrobe', 'cupboard', 'loft', 'plywood wardrobe', 'teak work'] },
      { id: 'door_lock_repair', name: 'Door Lock & Hinge Fitting', icon: '🔑', keywords: ['door lock', 'hinge', 'latch', 'window repair', 'handle fix'] },
      { id: 'modular_kitchen', name: 'Modular Kitchen Assembly', icon: '🍳', keywords: ['modular kitchen', 'trolleys', 'kitchen cabinets', 'chimney box'] },
      { id: 'furniture_polishing', name: 'Furniture Wood Polishing', icon: '🪑', keywords: ['wood polish', 'varnish', 'dining table polish', 'cot polish'] }
    ]
  },

  // 11. Catering & Cloud Kitchen
  {
    id: 'CATERING_FOOD',
    name: 'Catering & Cloud Kitchen',
    icon: '🍲',
    domain: 'SERVICES',
    description: 'Wedding feasts, birthday party catering, daily lunch boxes & biryani',
    subcategories: [
      { id: 'wedding_catering', name: 'Wedding Banana Leaf Feast', icon: '🍃', keywords: ['wedding catering', 'banana leaf', 'traditional lunch', 'veg feast', 'non veg catering'] },
      { id: 'party_buffet', name: 'Party Buffet & Box Meals', icon: '🍱', keywords: ['party food', 'buffet', 'snack box', 'birthday catering', 'dinner buffet'] },
      { id: 'daily_tiffin', name: 'Daily Homestyle Meal Tiffin', icon: '🍲', keywords: ['tiffin', 'meals', 'daily thali', 'lunch box', 'homestyle cooking'] }
    ]
  },

  // 12. Healthcare, Dental & Clinical Care
  {
    id: 'HEALTHCARE_CLINIC',
    name: 'Healthcare, Dental & Clinical Care',
    icon: '🩺',
    domain: 'SERVICES',
    description: 'Dental care, teeth cleaning, joint pain physiotherapy & doctor consultation',
    subcategories: [
      { id: 'teeth_scaling_cleaning', name: 'Dental Cleaning & Scaling', icon: '🦷', keywords: ['teeth cleaning', 'scaling', 'stain removal', 'tartar', 'dental checkup'] },
      { id: 'root_canal_braces', name: 'Root Canal & Teeth Aligners', icon: '😁', keywords: ['root canal', 'braces', 'invisible aligners', 'cavity fill', 'toothache'] },
      { id: 'physiotherapy_pain', name: 'Back & Joint Physiotherapy', icon: '🏃', keywords: ['physiotherapy', 'back pain', 'knee pain', 'stroke rehab', 'mobility therapy'] },
      { id: 'doctor_consultation', name: 'General Physician Consultation', icon: '🩺', keywords: ['doctor', 'clinic', 'fever check', 'blood pressure', 'prescription'] }
    ]
  },

  // 13. Events & Photography
  {
    id: 'PHOTOGRAPHY_EVENTS',
    name: 'Events & Photography',
    icon: '📸',
    domain: 'SERVICES',
    description: 'Wedding cinematography, event stage decor, custom blouse & suit stitching',
    subcategories: [
      { id: 'wedding_photography', name: 'Wedding 4K Photography & Video', icon: '📷', keywords: ['photography', 'wedding photo', 'candid photoshoot', 'pre-wedding', 'cinematography'] },
      { id: 'event_stage_decor', name: 'Stage Decoration & Lighting', icon: '🎉', keywords: ['event planner', 'stage decoration', 'flower decor', 'birthday theme', 'lighting dj'] },
      { id: 'custom_tailoring', name: 'Designer Blouse & Suit Tailoring', icon: '🧵', keywords: ['tailor', 'blouse stitching', 'suit tailoring', 'alteration', 'uniform stitching'] }
    ]
  },

  // 14. Education & Coaching
  {
    id: 'EDUCATION_TUITION',
    name: 'Education & Coaching',
    icon: '📚',
    domain: 'SERVICES',
    description: 'Class 10/12 Board maths & science, NEET coaching, spoken English & coding',
    subcategories: [
      { id: 'board_tuition', name: 'Class 10/12 Board Coaching', icon: '📖', keywords: ['tuition', 'maths tuition', 'physics', 'chemistry', 'cbse coaching', 'state board'] },
      { id: 'competitive_exams', name: 'NEET & JEE Foundation', icon: '🎯', keywords: ['neet', 'jee', 'entrance exam', 'medical coaching', 'foundation classes'] },
      { id: 'computer_english', name: 'Spoken English & Computer Course', icon: '💻', keywords: ['spoken english', 'computer training', 'coding', 'tally gst', 'typing institute'] }
    ]
  },

  // 15. Local Product Shops & Showrooms
  {
    id: 'SHOPS_SHOWROOMS',
    name: 'Shops & Showrooms',
    icon: '🛍️',
    domain: 'SHOPS_PRODUCTS',
    badge: 'Storefronts',
    description: 'Men garments, boutiques, footwear, mobiles, furniture, hardware, paints & tiles',
    subcategories: [
      { id: 'men_garments', name: 'Men Garments & Casuals', icon: '👔', keywords: ['men garments', 'shirts', 'trousers', 'dhoti', 'jeans', 't-shirts'] },
      { id: 'women_boutique', name: 'Boutique & Designer Sarees', icon: '👗', keywords: ['boutique', 'sarees', 'salwar', 'lehengas', 'silks', 'women dress'] },
      { id: 'footwear_watches', name: 'Footwear & Watch Stores', icon: '👞', keywords: ['footwear', 'shoes', 'sandals', 'slippers', 'watches', 'smartwatch'] },
      { id: 'mobile_computers', name: 'Mobiles & Computer Stores', icon: '📱', keywords: ['mobile shop', 'smartphones', 'accessories', 'chargers', 'laptops', 'desktops'] },
      { id: 'home_appliances_furniture', name: 'Furniture & Home Appliances', icon: '🛋️', keywords: ['furniture', 'cots', 'sofas', 'tv showroom', 'refrigerators', 'wardrobes'] },
      { id: 'hardware_paint_tiles', name: 'Hardware, Paints & Marbles', icon: '🧱', keywords: ['hardware', 'paints', 'asian paints', 'tiles', 'marbles', 'sanitaries'] },
      { id: 'farming_essentials', name: 'Farming Materials & Seeds', icon: '🌱', keywords: ['farming materials', 'seeds', 'fertilizers', 'pesticides', 'drip pipes', 'sprayers'] },
      { id: 'supermarket_groceries', name: 'Supermarkets & Groceries', icon: '🛒', keywords: ['supermarket', 'groceries', 'provisions', 'spices', 'dry fruits'] }
    ]
  }
];

// ============================================================================
// MASTER PRE-BUILT SERVICES DATABASE (STRICTLY SCOPED BY CATEGORY & SUBCATEGORY)
// ============================================================================

import { PrebuiltServiceDefinition } from './types';

export const MASTER_PREBUILT_SERVICES: PrebuiltServiceDefinition[] = [
  // --------------------------------------------------------------------------
  // 1. IT, SOFTWARE & DIGITAL SERVICES (IT_DIGITAL_SERVICES)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-it-01',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'software_web_dev',
    subcategoryName: 'Software & Web Development',
    name: 'Custom Web App Development (Next.js, React, Node.js)',
    description: 'High performance full-stack web application with responsive UI, secure auth, PostgreSQL/Prisma database & microservices.',
    suggestedStartingPrice: 24999,
    durationMinutes: 120,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-02',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'software_web_dev',
    subcategoryName: 'Software & Web Development',
    name: 'Mobile App Development (iOS & Android Flutter / React Native)',
    description: 'Cross-platform native mobile application with push notifications, offline cache, geolocation & App Store deployment.',
    suggestedStartingPrice: 39999,
    durationMinutes: 180,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-03',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'software_web_dev',
    subcategoryName: 'Software & Web Development',
    name: 'SaaS Product Architecture & Scalable MVP Development',
    description: 'Multi-tenant software architecture, recurring Stripe/Razorpay billing, role-based access control (RBAC) & tenant isolation.',
    suggestedStartingPrice: 49999,
    durationMinutes: 180,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-04',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'software_web_dev',
    subcategoryName: 'Software & Web Development',
    name: 'Website Redesign, Speed Optimization & UI Overhaul',
    description: 'Modern design facelift, 95+ Google PageSpeed score, mobile responsiveness, Core Web Vitals optimization & SEO indexing.',
    suggestedStartingPrice: 12999,
    durationMinutes: 90,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-05',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'software_web_dev',
    subcategoryName: 'Software & Web Development',
    name: 'REST & GraphQL API Integration & Microservices',
    description: 'Third-party API integrations (Payment gateways, ERP, CRM, WhatsApp Cloud API, Shipping) with robust retry handling.',
    suggestedStartingPrice: 14999,
    durationMinutes: 90,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-06',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'ai_cloud_infrastructure',
    subcategoryName: 'AI, Cloud & IT Infrastructure',
    name: 'AI Automation, LLM Integration & Smart Chatbots',
    description: 'Enterprise AI assistants, vector embeddings, custom LLM knowledge bots, and automated business operations workflows.',
    suggestedStartingPrice: 19999,
    durationMinutes: 90,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-07',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'ai_cloud_infrastructure',
    subcategoryName: 'AI, Cloud & IT Infrastructure',
    name: 'Cloud Hosting Setup, DevOps & AWS/GCP Migration',
    description: 'Cloud server setup on AWS, GCP or DigitalOcean with Docker containers, CI/CD automated deployment pipelines & SSL certs.',
    suggestedStartingPrice: 9999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-08',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'ai_cloud_infrastructure',
    subcategoryName: 'AI, Cloud & IT Infrastructure',
    name: 'Enterprise Cybersecurity Audit & Penetration Testing',
    description: 'Comprehensive vulnerability assessment, SQLi/XSS mitigation, OWASP compliance review, API security & penetration audit.',
    suggestedStartingPrice: 29999,
    durationMinutes: 120,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-09',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'ai_cloud_infrastructure',
    subcategoryName: 'AI, Cloud & IT Infrastructure',
    name: 'Office IT Support, Networking & Secure VPN Setup',
    description: 'Business network cabling, high-speed Wi-Fi access points, router firewall configuration & remote employee VPN tunnel.',
    suggestedStartingPrice: 4999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-it-10',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'digital_marketing_creative',
    subcategoryName: 'Digital Marketing & Creative',
    name: 'SEO & Performance Growth Marketing (Google & Meta Ads)',
    description: 'Data-driven PPC campaigns, keyword targeting, conversion rate optimization (CRO) & monthly performance ROI analytics.',
    suggestedStartingPrice: 14999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-11',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'digital_marketing_creative',
    subcategoryName: 'Digital Marketing & Creative',
    name: 'Social Media Strategy & Organic Content Management',
    description: 'Monthly content calendar, 15 branded posts & reels, caption copywriting, hashtag strategy & engagement growth.',
    suggestedStartingPrice: 9999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-12',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'digital_marketing_creative',
    subcategoryName: 'Digital Marketing & Creative',
    name: 'UI/UX Design System, Wireframes & Interactive Prototypes',
    description: 'Figma visual design system, mobile-first design, high-fidelity clickable wireframes & developer handoff components.',
    suggestedStartingPrice: 18999,
    durationMinutes: 90,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-it-13',
    categoryId: 'IT_DIGITAL_SERVICES',
    categoryName: 'IT, Software & Digital Services',
    subcategoryId: 'digital_marketing_creative',
    subcategoryName: 'Digital Marketing & Creative',
    name: 'Corporate Video Production, Reels & Brand Identity',
    description: 'Cinematic 4K corporate video shoot, brand style guidelines, logo kit, typography & marketing collateral pack.',
    suggestedStartingPrice: 12499,
    durationMinutes: 120,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },

  // --------------------------------------------------------------------------
  // 2. BUSINESS, LEGAL & FINANCE (BUSINESS_LEGAL_FINANCE)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-biz-01',
    categoryId: 'BUSINESS_LEGAL_FINANCE',
    categoryName: 'Business, Legal & Finance',
    subcategoryId: 'gst_taxation',
    subcategoryName: 'GST & Statutory Tax Filing',
    name: 'GST Registration & Monthly Return Filing (GSTR-1 & 3B)',
    description: 'New GST portal registration, monthly ITC reconciliation, input tax credit optimization and statutory filing.',
    suggestedStartingPrice: 1499,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-biz-02',
    categoryId: 'BUSINESS_LEGAL_FINANCE',
    categoryName: 'Business, Legal & Finance',
    subcategoryId: 'company_registration',
    subcategoryName: 'Company & Trademark Registration',
    name: 'Private Limited / LLP Company Incorporation (MCA Package)',
    description: 'Name approval, digital signatures (DSC), DIN, MOA/AOA drafting, Certificate of Incorporation & PAN/TAN allotment.',
    suggestedStartingPrice: 7999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-biz-03',
    categoryId: 'BUSINESS_LEGAL_FINANCE',
    categoryName: 'Business, Legal & Finance',
    subcategoryId: 'company_registration',
    subcategoryName: 'Company & Trademark Registration',
    name: 'Trademark & Intellectual Property Brand Protection Filing',
    description: 'Brand name search, trademark class selection, government application filing & objection response support.',
    suggestedStartingPrice: 4499,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-biz-04',
    categoryId: 'BUSINESS_LEGAL_FINANCE',
    categoryName: 'Business, Legal & Finance',
    subcategoryId: 'legal_drafting',
    subcategoryName: 'Corporate Legal & Contract Drafting',
    name: 'Corporate Legal Agreement, NDA & SOW Contract Drafting',
    description: 'Lawyer-drafted non-disclosure agreements, master service agreements, employee contracts & commercial leases.',
    suggestedStartingPrice: 2999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-biz-05',
    categoryId: 'BUSINESS_LEGAL_FINANCE',
    categoryName: 'Business, Legal & Finance',
    subcategoryId: 'audit_reconciliation',
    subcategoryName: 'CA Audit & Financial Advisory',
    name: 'Chartered Accountant Annual Tax Audit & P&L Reconciliation',
    description: 'Comprehensive ledger audit, bank statement reconciliation, depreciation calculation & CA sign-off certification.',
    suggestedStartingPrice: 9999,
    durationMinutes: 90,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },

  // --------------------------------------------------------------------------
  // 3. HEALTH, FITNESS & YOGA (HEALTH_FITNESS)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-fit-01',
    categoryId: 'HEALTH_FITNESS',
    categoryName: 'Health, Fitness & Yoga',
    subcategoryId: 'personal_fitness',
    subcategoryName: 'Personal Fitness & Weight Loss',
    name: 'Personal 1-on-1 Fitness Training & Body Transformation',
    description: 'Personalized strength routines, body composition scan, fat-loss workouts & progressive weekly overload coaching.',
    suggestedStartingPrice: 2499,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-fit-02',
    categoryId: 'HEALTH_FITNESS',
    categoryName: 'Health, Fitness & Yoga',
    subcategoryId: 'yoga_meditation',
    subcategoryName: 'Traditional Yoga & Meditation',
    name: 'Traditional Hatha Yoga & Mindful Breathing Pranayama',
    description: 'Posture alignment, spinal flexibility, stress-reducing meditation and morning vitality breathing cycles.',
    suggestedStartingPrice: 1199,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-fit-03',
    categoryId: 'HEALTH_FITNESS',
    categoryName: 'Health, Fitness & Yoga',
    subcategoryId: 'diet_nutrition',
    subcategoryName: 'Certified Diet & Nutrition Plan',
    name: 'Certified Clinical Dietitian & Customized Nutrition Plan',
    description: 'Medical blood report review, macro-nutrient calculation, regional meal recipes & weekly WhatsApp weight check-ins.',
    suggestedStartingPrice: 1499,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-fit-04',
    categoryId: 'HEALTH_FITNESS',
    categoryName: 'Health, Fitness & Yoga',
    subcategoryId: 'sports_conditioning',
    subcategoryName: 'Athletic Strength & Conditioning',
    name: 'Athletic Strength & Conditioning Performance Coaching',
    description: 'Explosive agility drills, VO2 max endurance workouts, sports recovery protocols and injury prevention coaching.',
    suggestedStartingPrice: 2999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },

  // --------------------------------------------------------------------------
  // 4. SALON, SPA & WELLNESS (SALON_SPA)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-spa-01',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'haircut_men',
    subcategoryName: 'Men Hair Cut & Styling',
    name: 'Men Executive Hair Cut & Beard Styling',
    description: 'Precision scissor and trimmer haircut, neck shave, head wash & grooming tonic finish.',
    suggestedStartingPrice: 249,
    durationMinutes: 30,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-spa-02',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'haircut_men',
    subcategoryName: 'Men Hair Cut & Styling',
    name: 'Skin Fade Haircut & Anti-Dandruff Scalp Scrub',
    description: 'Modern fade haircut with deep scalp exfoliation and cooling tea tree wash.',
    suggestedStartingPrice: 399,
    durationMinutes: 40,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-spa-03',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'haircut_women',
    subcategoryName: 'Women Haircut & Styling',
    name: 'Women Layered / Feather Hair Cut & Blow Dry',
    description: 'Personalized face-contouring haircut, serum infusion & bouncy blow-dry styling.',
    suggestedStartingPrice: 599,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-spa-04',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'beard_grooming',
    subcategoryName: 'Beard Trim & Hot Shave',
    name: 'Royal Hot Towel Shave & Aloe Vera Massage',
    description: 'Traditional hot towel steam prep, razor-sharp clean shave and soothing aloe gel massage.',
    suggestedStartingPrice: 199,
    durationMinutes: 20,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-spa-05',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'facials_skincare',
    subcategoryName: 'Facials & D-Tan Glow',
    name: 'Hydra-Glow Deep Cleansing Facial & Extraction',
    description: 'Deep pore vacuum suction, blackhead extraction, vitamin C infusion and peel-off algae mask.',
    suggestedStartingPrice: 999,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-spa-06',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'hair_spa_keratin',
    subcategoryName: 'Hair Spa & Keratin Therapy',
    name: 'Intensive Moroccan Argan Oil Hair Spa',
    description: 'Deep conditioning scalp cream massage, ozone steam treatment & cold water cuticle seal.',
    suggestedStartingPrice: 799,
    durationMinutes: 50,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-spa-07',
    categoryId: 'SALON_SPA',
    categoryName: 'Salon, Spa & Wellness',
    subcategoryId: 'massage_therapy',
    subcategoryName: 'Ayurvedic Massage & Spa',
    name: 'Authentic Kerala Ayurvedic Head, Neck & Shoulder Therapy',
    description: 'Warm herbal medicated oil massage relieving chronic tension, headache & insomnia.',
    suggestedStartingPrice: 649,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },

  // --------------------------------------------------------------------------
  // 5. HOME & APPLIANCE REPAIR (ELECTRONICS_APPLIANCE)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-app-01',
    categoryId: 'ELECTRONICS_APPLIANCE',
    categoryName: 'Home & Appliance Repair',
    subcategoryId: 'ac_service',
    subcategoryName: 'Air Conditioner Jet Service & Gas',
    name: 'Split AC Deep Foam Jet Service & Disinfection',
    description: 'Pressure jet wash of indoor cooling coils, outdoor condenser fin cleaning & drain tray unclog.',
    suggestedStartingPrice: 499,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-app-02',
    categoryId: 'ELECTRONICS_APPLIANCE',
    categoryName: 'Home & Appliance Repair',
    subcategoryId: 'ac_service',
    subcategoryName: 'Air Conditioner Jet Service & Gas',
    name: 'AC Refrigerant Gas Leakage Repair & Refill (R32 / R410A)',
    description: 'Nitrogen pressure testing, copper brazing for pinhole leaks, vacuum pump purge and 100% gas top-up.',
    suggestedStartingPrice: 1899,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-app-03',
    categoryId: 'ELECTRONICS_APPLIANCE',
    categoryName: 'Home & Appliance Repair',
    subcategoryId: 'tv_repair',
    subcategoryName: 'Smart TV Screen & Wall Mount',
    name: 'Smart TV Wall Mount Installation & HDMI Setup',
    description: 'Heavy duty swivel or fixed wall bracket installation, leveling check and audio-video cable management.',
    suggestedStartingPrice: 349,
    durationMinutes: 30,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-app-04',
    categoryId: 'ELECTRONICS_APPLIANCE',
    categoryName: 'Home & Appliance Repair',
    subcategoryId: 'fridge_service',
    subcategoryName: 'Refrigerator Diagnostics & Gas',
    name: 'Refrigerator Cooling & Compressor Diagnostics',
    description: 'Thermostat testing, defrost timer verification, condenser fan inspection & relay replacement.',
    suggestedStartingPrice: 399,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-app-05',
    categoryId: 'ELECTRONICS_APPLIANCE',
    categoryName: 'Home & Appliance Repair',
    subcategoryId: 'washing_machine',
    subcategoryName: 'Washing Machine Drum & Motor',
    name: 'Washing Machine Drum Vibration & Drain Pump Repair',
    description: 'Suspension rod replacement, drum balance tuning, coin-trap lint unclogging and inlet valve repair.',
    suggestedStartingPrice: 449,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },

  // --------------------------------------------------------------------------
  // 6. ELECTRICALS & SOLAR PANELS (ELECTRICALS)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-elec-01',
    categoryId: 'ELECTRICALS',
    categoryName: 'Electricals & Solar Panels',
    subcategoryId: 'fan_light_fitting',
    subcategoryName: 'Fan & Light Installation',
    name: 'Ceiling Fan & Decorative Chandelier Fitting',
    description: 'Anchor bolt ceiling fixing, downrod assembly, blade balancing and noise-free regulator wiring.',
    suggestedStartingPrice: 199,
    durationMinutes: 30,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-elec-02',
    categoryId: 'ELECTRICALS',
    categoryName: 'Electricals & Solar Panels',
    subcategoryId: 'short_circuit_repair',
    subcategoryName: 'Short Circuit & MCB Fix',
    name: 'Emergency Short Circuit Diagnostics & MCB Replacement',
    description: 'Multimeter insulation resistance test, burnt wire bypass and Schneider/Legrand MCB trip fix.',
    suggestedStartingPrice: 299,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-elec-03',
    categoryId: 'ELECTRICALS',
    categoryName: 'Electricals & Solar Panels',
    subcategoryId: 'solar_panel',
    subcategoryName: 'Solar Panel Setup & AMC',
    name: 'Rooftop Solar Panel Efficiency Cleaning & Electrical Audit',
    description: 'Deionized dust washing, inverter voltage output logging, DC cable inspection and earthing check.',
    suggestedStartingPrice: 899,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },

  // --------------------------------------------------------------------------
  // 7. PLUMBING & WATER CARE (PLUMBING)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-plumb-01',
    categoryId: 'PLUMBING',
    categoryName: 'Plumbing & Water Care',
    subcategoryId: 'pipe_leakage',
    subcategoryName: 'Pipe Leakage & Crack Fix',
    name: 'Concealed Wall Pipe Leakage Detection & Solvent Joint Fix',
    description: 'Acoustic leakage tracing, tile cutting, CPVC/PVC coupler replacement and pressure testing.',
    suggestedStartingPrice: 349,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-plumb-02',
    categoryId: 'PLUMBING',
    categoryName: 'Plumbing & Water Care',
    subcategoryId: 'water_tank_cleaning',
    subcategoryName: 'Water Tank Sanitization',
    name: 'Overhead Sintex / Sump Tank Mechanized Sludge Cleaning',
    description: 'Submersible sludge de-watering, high-pressure rotary scrub, anti-bacterial UV & chlorine treatment.',
    suggestedStartingPrice: 699,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },

  // --------------------------------------------------------------------------
  // 8. AUTOMOBILE & TRANSPORT (AUTOMOBILE)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-auto-01',
    categoryId: 'AUTOMOBILE',
    categoryName: 'Automotive & Transport Care',
    subcategoryId: 'bike_general_service',
    subcategoryName: 'Bike General Service & Oil',
    name: 'Motorcycle & Scooter Doorstep Service + Castrol Engine Oil',
    description: 'Engine oil replacement, carburetor/fuel-injector clean, chain lubrication and drum brake tuning.',
    suggestedStartingPrice: 499,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-auto-02',
    categoryId: 'AUTOMOBILE',
    categoryName: 'Automotive & Transport Care',
    subcategoryId: 'car_wash_detailing',
    subcategoryName: 'Car Foam Wash & Polish',
    name: 'Car Pressure Foam Wash & Deep Interior Vacuuming',
    description: 'PH-neutral snow foam exterior wash, underbody wheel arch spray, 3M dashboard polish & glass buff.',
    suggestedStartingPrice: 599,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },

  // --------------------------------------------------------------------------
  // 9. DEEP CLEANING & HOUSE CARE (CLEANING_HOUSECARE)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-clean-01',
    categoryId: 'CLEANING_HOUSECARE',
    categoryName: 'Deep Cleaning & House Care',
    subcategoryId: 'full_home_cleaning',
    subcategoryName: 'Full Home Deep Cleaning',
    name: 'Full Home / Apartment Intensive Deep Sanitization',
    description: 'Single-disc floor scrubbing, window track vacuuming, cobweb elimination and door sanitization.',
    suggestedStartingPrice: 2499,
    durationMinutes: 180,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },
  {
    id: 'pbs-clean-02',
    categoryId: 'CLEANING_HOUSECARE',
    categoryName: 'Deep Cleaning & House Care',
    subcategoryId: 'sofa_carpet_shampoo',
    subcategoryName: 'Sofa & Carpet Shampooing',
    name: '5-Seater Fabric Sofa Deep Foam Shampoo & Extraction',
    description: 'Dry vacuum, enzymatic fabric foam shampooing, stain brushing and high-power moisture extraction.',
    suggestedStartingPrice: 799,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'DOORSTEP'
  },

  // --------------------------------------------------------------------------
  // 10. HEALTHCARE, DENTAL & CLINICAL CARE (HEALTHCARE_CLINIC)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-health-01',
    categoryId: 'HEALTHCARE_CLINIC',
    categoryName: 'Healthcare, Dental & Clinical Care',
    subcategoryId: 'teeth_scaling_cleaning',
    subcategoryName: 'Dental Cleaning & Scaling',
    name: 'Ultrasonic Dental Scaling & Plaque Polishing',
    description: 'Gentle ultrasonic tartar removal, tea/coffee stain buffing & tooth enamel fluoride protection.',
    suggestedStartingPrice: 699,
    durationMinutes: 30,
    requiresAppointmentSlot: true,
    serviceMode: 'IN_STORE'
  },
  {
    id: 'pbs-health-02',
    categoryId: 'HEALTHCARE_CLINIC',
    categoryName: 'Healthcare, Dental & Clinical Care',
    subcategoryId: 'physiotherapy_pain',
    subcategoryName: 'Back & Joint Physiotherapy',
    name: 'Spinal Decompression & Knee Pain Physiotherapy Session',
    description: 'IFT electrotherapy, therapeutic ultrasound, manual joint mobilization and posture rehab.',
    suggestedStartingPrice: 499,
    durationMinutes: 45,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },

  // --------------------------------------------------------------------------
  // 11. EVENTS & PHOTOGRAPHY (PHOTOGRAPHY_EVENTS)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-photo-01',
    categoryId: 'PHOTOGRAPHY_EVENTS',
    categoryName: 'Events & Photography',
    subcategoryId: 'wedding_photography',
    subcategoryName: 'Wedding 4K Photography & Video',
    name: 'Full-Day 4K Cinematic Wedding Video & Candid Suite',
    description: 'Dual camera 4K footage, gimbal stabilization, candid portrait album & teaser reel.',
    suggestedStartingPrice: 14999,
    durationMinutes: 360,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },
  {
    id: 'pbs-photo-02',
    categoryId: 'PHOTOGRAPHY_EVENTS',
    categoryName: 'Events & Photography',
    subcategoryId: 'custom_tailoring',
    subcategoryName: 'Designer Blouse & Suit Tailoring',
    name: 'Designer Bridal Aari Work Blouse Stitching',
    description: 'Custom measurements, lining stitching, intricate stone & thread embroidery.',
    suggestedStartingPrice: 1199,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  },

  // --------------------------------------------------------------------------
  // 12. EDUCATION & COACHING (EDUCATION_TUITION)
  // --------------------------------------------------------------------------
  {
    id: 'pbs-edu-01',
    categoryId: 'EDUCATION_TUITION',
    categoryName: 'Education & Coaching',
    subcategoryId: 'board_tuition',
    subcategoryName: 'Class 10/12 Board Coaching',
    name: 'Class 10 / 12 CBSE & State Board Maths Monthly Coaching',
    description: 'Small batch interactive problem solving, previous 10-year question bank analysis & tests.',
    suggestedStartingPrice: 1499,
    durationMinutes: 60,
    requiresAppointmentSlot: true,
    serviceMode: 'BOTH'
  }
];

/**
 * Universal Category Aliases ensuring backward compatibility across all legacy,
 * custom, and industry variants.
 */
export const CATEGORY_ALIASES: Record<string, string> = {
  'IT_SOFTWARE': 'IT_DIGITAL_SERVICES',
  'IT_SERVICES': 'IT_DIGITAL_SERVICES',
  'IT_DIGITAL': 'IT_DIGITAL_SERVICES',
  'SALONSPA': 'SALON_SPA',
  'SALON': 'SALON_SPA',
  'SPA': 'SALON_SPA',
  'WELLNESS': 'SALON_SPA',
  'ELECTRONICS': 'ELECTRONICS_APPLIANCE',
  'APPLIANCE': 'ELECTRONICS_APPLIANCE',
  'HOME_APPLIANCE': 'ELECTRONICS_APPLIANCE',
  'FITNESS': 'HEALTH_FITNESS',
  'YOGA': 'HEALTH_FITNESS',
  'FINANCE_LEGAL': 'BUSINESS_LEGAL_FINANCE',
  'LEGAL_FINANCE': 'BUSINESS_LEGAL_FINANCE',
  'BUSINESS_CONSULTING': 'BUSINESS_LEGAL_FINANCE',
  'CLINIC': 'HEALTHCARE_CLINIC',
  'DENTAL': 'HEALTHCARE_CLINIC',
  'HEALTHCARE_DENTAL': 'HEALTHCARE_CLINIC'
};

/**
 * Filter pre-built service suggestions strictly by category and optionally subcategory.
 * Dynamically resolves aliases so all providers get their relevant catalog suggestions.
 */
export function getPrebuiltServicesForCategory(categoryId: string, subcategoryId?: string): PrebuiltServiceDefinition[] {
  if (!categoryId) return [];
  const rawCat = categoryId.trim().toUpperCase();
  const normalizedCat = CATEGORY_ALIASES[rawCat] || rawCat;
  
  let matches = MASTER_PREBUILT_SERVICES.filter(s => {
    const sCat = s.categoryId.toUpperCase();
    return sCat === normalizedCat || sCat === rawCat;
  });

  if (subcategoryId && subcategoryId !== 'ALL') {
    const normalizedSub = subcategoryId.trim().toLowerCase();
    matches = matches.filter(s => s.subcategoryId.toLowerCase() === normalizedSub);
  }
  return matches;
}
`;

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated marketplaceCategories.ts!');
