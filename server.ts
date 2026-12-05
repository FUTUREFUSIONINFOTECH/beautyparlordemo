import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import type {
  AppNotification,
  AuditLog,
  Banner,
  Category,
  Coupon,
  Customer,
  DeliveryPartner,
  DeliveryPayoutRequest,
  EcosystemState,
  InventoryTransaction,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PortalRole,
  Product,
  ReturnRequest,
  Seller,
  SupportTicket,
} from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORS compares origins only (scheme + host + port).
// Do not include the GitHub Pages repository path /beautyparlordemo/.
const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://futurefusioninfotech.github.io',
];

const allowedOrigins = (process.env.CORS_ORIGIN || defaultAllowedOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim().replace(/\\/$/, ''))
  .filter(Boolean);

const corsOptions: cors.CorsOptions = {
  origin(origin, callback) {
    // Allow server-to-server, curl, Postman and same-origin requests with no Origin.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

const IMG_HERO = '/src/assets/images/hero_beauty_editorial_1796449600984.jpg';
const IMG_SERUM = '/src/assets/images/prod_serum_vitamin_c_1796449600766.jpg';
const IMG_BRIDAL = '/src/assets/images/prod_bridal_palette_1796449601753.jpg';
const IMG_ARGAN = '/src/assets/images/prod_argan_hair_elixir_1796449601411.jpg';
const IMG_CREAM = '/src/assets/images/prod_hydrating_cream_1796449601982.jpg';
const IMG_ROLLER = '/src/assets/images/prod_facial_roller_1796449602781.jpg';

function nowIso(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

function createInitialState(): EcosystemState {
  const categories: Category[] = [
    {id: 'cat-1', name: 'Skin Care', subcategories: ['Serums', 'Moisturizers', 'Cleansers'], enabled: true},
    {id: 'cat-2', name: 'Hair Care', subcategories: ['Elixirs', 'Hair Masks', 'Scalp Oils'], enabled: true},
    {id: 'cat-3', name: 'Face Care', subcategories: ['Sheet Masks', 'Eye Creams', 'Sunscreens'], enabled: true},
    {id: 'cat-4', name: 'Body Care', subcategories: ['Body Butters', 'Scrubs', 'Bath Oils'], enabled: true},
    {id: 'cat-5', name: 'Makeup Products', subcategories: ['Lipsticks', 'Foundations', 'Eyeshadows'], enabled: true},
    {id: 'cat-6', name: 'Beauty Accessories', subcategories: ['Brushes', 'Sponges', 'Organizers'], enabled: true},
    {id: 'cat-7', name: 'Hair Styling Products', subcategories: ['Heat Protectants', 'Styling Mousses'], enabled: true},
    {id: 'cat-8', name: 'Bridal Makeup Products', subcategories: ['Bridal Palettes', 'HD Primers'], enabled: true},
    {id: 'cat-9', name: 'Salon Professional Products', subcategories: ['Keratin Kits', 'Facial Ampoules'], enabled: true},
    {id: 'cat-10', name: 'Beauty Tools', subcategories: ['Gua Sha', 'Facial Rollers'], enabled: true},
  ];

  const sellers: Seller[] = [
    {
      id: 'sel-1',
      parlourName: 'Lumière Atelier Salon & Spa',
      ownerName: 'Meera Krishnan',
      mobile: '+91 98401 22410',
      email: 'meera@lumiereatelier.in',
      address: '42 Cathedral Road, Gopalapuram',
      city: 'Chennai',
      gstNumber: '33AABCL8841M1Z2',
      registrationCode: 'TN-SAL-2024-019',
      commissionRate: 12,
      status: 'approved',
      joinedAt: '2026-01-15T10:00:00Z',
      rating: 4.9,
      logoUrl: IMG_SERUM,
    },
    {
      id: 'sel-2',
      parlourName: 'Kaveri Bridal Studio & Beauty Bar',
      ownerName: 'Divya Narayanan',
      mobile: '+91 98409 77832',
      email: 'divya@kaveribridal.in',
      address: '18 Khader Nawaz Khan Road, Nungambakkam',
      city: 'Chennai',
      gstNumber: '33AAACK3192P1Z8',
      registrationCode: 'TN-SAL-2024-042',
      commissionRate: 10,
      status: 'approved',
      joinedAt: '2026-02-04T09:30:00Z',
      rating: 4.8,
      logoUrl: IMG_BRIDAL,
    },
    {
      id: 'sel-3',
      parlourName: 'Botanica Crown Parlour',
      ownerName: 'Ananya Sundaram',
      mobile: '+91 97901 66504',
      email: 'ananya@botanicacrown.in',
      address: '71 Besant Avenue, Adyar',
      city: 'Chennai',
      gstNumber: '33AAECB1108K1Z5',
      registrationCode: 'TN-SAL-2026-108',
      commissionRate: 12,
      status: 'pending',
      joinedAt: '2026-11-28T14:15:00Z',
      rating: 4.7,
      logoUrl: IMG_CREAM,
    },
  ];

  const products: Product[] = [
    {
      id: 'prd-101',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Aurora 15% Vitamin C Brightening Serum',
      brand: 'Aurora Botanicals',
      category: 'Skin Care',
      subcategory: 'Serums',
      sku: 'LUM-SER-101',
      price: 1850,
      discountPrice: 1490,
      stock: 28,
      lowStockThreshold: 6,
      description:
        'Cold-pressed L-Ascorbic acid and Kakadu plum facial serum formulated in small salon batches for radiant clarity and pigment evening.',
      specifications: {Volume: '30 ml', 'Skin Type': 'All Skin Types', 'Key Actives': '15% Vit C + Ferulic', Shelf: '18 Months'},
      variants: ['30 ml Dropper', '50 ml Salon Refill'],
      imageUrl: IMG_SERUM,
      featured: true,
      trending: true,
      popular: true,
      latest: false,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [
        {id: 'rev-1', customerName: 'Keerthana S.', rating: 5, comment: 'Visible glow within ten days without stickiness.', date: '2026-11-18'},
        {id: 'rev-2', customerName: 'Priya R.', rating: 5, comment: 'Salon-grade bottle and lovely citrus botanical finish.', date: '2026-11-24'},
      ],
      createdAt: '2026-10-02T08:00:00Z',
    },
    {
      id: 'prd-102',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Velvet Rosewood Bridal Palette & Matte Lip Set',
      brand: 'Kaveri Couture',
      category: 'Bridal Makeup Products',
      subcategory: 'Bridal Palettes',
      sku: 'KAV-BRD-204',
      price: 3400,
      discountPrice: 2890,
      stock: 14,
      lowStockThreshold: 5,
      description:
        'High-pigment 10-pan champagne, rose quartz, and espresso eyeshadow wardrobe paired with a transfer-proof bridal matte lipstick.',
      specifications: {Finishes: 'Matte & Foil Shimmer', Longevity: '16 Hours', Parabens: 'Free', Weight: '24 g'},
      variants: ['Rosewood Edition', 'Royal Champagne'],
      imageUrl: IMG_BRIDAL,
      featured: true,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [
        {id: 'rev-3', customerName: 'Lakshmi V.', rating: 5, comment: 'Used for my engagement ceremony, stayed crease-free all evening.', date: '2026-11-12'},
      ],
      createdAt: '2026-10-12T10:30:00Z',
    },
    {
      id: 'prd-103',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Salon Botanics Keratin & Argan Repair Elixir',
      brand: 'Salon Botanics',
      category: 'Hair Care',
      subcategory: 'Elixirs',
      sku: 'LUM-HAR-309',
      price: 1600,
      discountPrice: 1280,
      stock: 19,
      lowStockThreshold: 5,
      description:
        'Moroccan argan oil and plant-derived ceramide hair serum that seals split ends and shields strands from heat styling up to 230°C.',
      specifications: {Volume: '100 ml', Texture: 'Weightless Oil', Protection: 'Thermal + UV', Origin: 'Salon Formula'},
      variants: ['100 ml Pump', '200 ml Backbar'],
      imageUrl: IMG_ARGAN,
      featured: true,
      trending: false,
      popular: true,
      latest: false,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [
        {id: 'rev-4', customerName: 'Nandini M.', rating: 5, comment: 'Tamed humidity frizz instantly after salon blowout.', date: '2026-11-29'},
      ],
      createdAt: '2026-10-19T12:00:00Z',
    },
    {
      id: 'prd-104',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Lumin Walnut & Botanical Barrier Moisturizer',
      brand: 'Lumin Apothecary',
      category: 'Face Care',
      subcategory: 'Moisturizers',
      sku: 'LUM-FAC-402',
      price: 2150,
      discountPrice: 1790,
      stock: 5,
      lowStockThreshold: 6,
      description:
        'Whipped ceramide and walnut lipid barrier cream packaged in frosted glass with a hand-finished ceramic application spatula.',
      specifications: {Weight: '50 g', 'pH Level': '5.4 Balanced', Fragrance: 'Essential Oil Free', Packaging: 'Refillable Glass'},
      variants: ['50 g Glass Jar', '100 g Salon Jar'],
      imageUrl: IMG_CREAM,
      featured: true,
      trending: true,
      popular: false,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [
        {id: 'rev-5', customerName: 'Shruti K.', rating: 5, comment: 'My winter dry patches vanished in three nights.', date: '2026-12-01'},
      ],
      createdAt: '2026-10-25T15:00:00Z',
    },
    {
      id: 'prd-105',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Rose Quartz Sculpting Roller & Gua Sha Duo',
      brand: 'Atelier Tools',
      category: 'Beauty Tools',
      subcategory: 'Facial Rollers',
      sku: 'KAV-TOL-512',
      price: 1950,
      discountPrice: 1590,
      stock: 22,
      lowStockThreshold: 5,
      description:
        'Hand-carved natural rose quartz lymphatic drainage gua sha paired with a silent brushed-brass dual facial roller.',
      specifications: {Material: 'Grade-A Rose Quartz', Hardware: 'Brushed Brass', Case: 'Linen Pouch Included'},
      variants: ['Rose Quartz', 'Green Jade'],
      imageUrl: IMG_ROLLER,
      featured: true,
      trending: true,
      popular: true,
      latest: false,
      approvalStatus: 'approved',
      active: true,
      rating: 4.7,
      reviews: [],
      createdAt: '2026-11-01T11:00:00Z',
    },
    {
      id: 'prd-106',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Silk Peptide Overnight Keratin Mask',
      brand: 'Salon Botanics',
      category: 'Salon Professional Products',
      subcategory: 'Keratin Kits',
      sku: 'LUM-PRO-610',
      price: 2600,
      discountPrice: 2190,
      stock: 11,
      lowStockThreshold: 4,
      description:
        'Intensive salon treatment mask infused with hydrolyzed silk amino acids for post-color restoration and mirror-like shine.',
      specifications: {Volume: '250 ml', Treatment: 'Post-Color & Keratin', Frequency: 'Weekly Ritual'},
      variants: ['250 ml Tub', '500 ml Pro Tub'],
      imageUrl: '',
      featured: false,
      trending: false,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-11-10T09:15:00Z',
    },
    {
      id: 'prd-107',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Saffron & Shea Whipped Body Soufflé',
      brand: 'Kaveri Couture',
      category: 'Body Care',
      subcategory: 'Body Butters',
      sku: 'KAV-BDY-705',
      price: 1450,
      discountPrice: 1190,
      stock: 16,
      lowStockThreshold: 5,
      description:
        'Rich Kashmiri saffron and raw unrefined shea body butter crafted for pre-bridal skin conditioning.',
      specifications: {Weight: '200 g', Absorption: 'Satin Matte', Vegan: 'Yes'},
      variants: ['200 g Jar'],
      imageUrl: '',
      featured: false,
      trending: false,
      popular: true,
      latest: false,
      approvalStatus: 'approved',
      active: true,
      rating: 4.6,
      reviews: [],
      createdAt: '2026-11-14T16:00:00Z',
    },
    {
      id: 'prd-108',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Artisan Taklon 12-Piece Bridal Brush Roll',
      brand: 'Kaveri Couture',
      category: 'Beauty Accessories',
      subcategory: 'Brushes',
      sku: 'KAV-ACC-801',
      price: 2990,
      discountPrice: 2450,
      stock: 9,
      lowStockThreshold: 4,
      description:
        'Cruelty-free ultra-soft micro-taklon complexion and eye blending brush suite in a vegan suede travel wrap.',
      specifications: {'Brush Count': '12 Pieces', Ferrule: 'Anodized Champagne', 'Cruelty Free': '100%'},
      variants: ['Champagne Suede Wrap', 'Obsidian Wrap'],
      imageUrl: '',
      featured: false,
      trending: true,
      popular: false,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [],
      createdAt: '2026-12-02T11:30:00Z',
    },
    {
      id: 'prd-109',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Silk Satin Serum Foundation & Setting Tint',
      brand: 'Kaveri Couture',
      category: 'Makeup Products',
      subcategory: 'Foundations',
      sku: 'KAV-MAK-901',
      price: 2250,
      discountPrice: 1850,
      stock: 18,
      lowStockThreshold: 5,
      description:
        'Breathable skin-first medium-buildable coverage foundation infused with niacinamide and squalane for humid Indian climates.',
      specifications: {Finish: 'Natural Satin', SPF: 'SPF 25', Volume: '30 ml'},
      variants: ['Warm Sand 02', 'Golden Honey 04', 'Rich Caramel 06'],
      imageUrl: IMG_BRIDAL,
      featured: true,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [],
      createdAt: '2026-12-01T14:00:00Z',
    },
    {
      id: 'prd-110',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Thermal Shield & Volume Root Lift Spray',
      brand: 'Salon Botanics',
      category: 'Hair Styling Products',
      subcategory: 'Heat Protectants',
      sku: 'LUM-STY-950',
      price: 1350,
      discountPrice: 1090,
      stock: 21,
      lowStockThreshold: 5,
      description:
        'Weightless salon blowout mist protecting hair up to 230°C while adding humidity-resistant root bounce.',
      specifications: {Volume: '150 ml', Hold: 'Flexible Bounce', Finish: 'Non-Sticky'},
      variants: ['150 ml Mist'],
      imageUrl: IMG_ARGAN,
      featured: false,
      trending: true,
      popular: false,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.7,
      reviews: [],
      createdAt: '2026-12-03T10:00:00Z',
    },
    {
      id: 'prd-111',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Niacinamide 10% + Zinc Pore Refining Essence',
      brand: 'Aurora Botanicals',
      category: 'Skin Care',
      subcategory: 'Cleansers',
      sku: 'LUM-SKN-988',
      price: 1290,
      discountPrice: 990,
      stock: 30,
      lowStockThreshold: 6,
      description:
        'Balancing daily clarity essence formulated to calm redness, regulate excess sebum, and refine skin texture.',
      specifications: {Volume: '50 ml', Fragrance: 'Unscented', 'Skin Type': 'Oily & Combination'},
      variants: ['50 ml Bottle'],
      imageUrl: IMG_SERUM,
      featured: false,
      trending: false,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T08:00:00Z',
    },
    {
      id: 'prd-112',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Damask Rose & Hyaluronic Hydrogel Eye Patches',
      brand: 'Lumin Apothecary',
      category: 'Face Care',
      subcategory: 'Eye Creams',
      sku: 'LUM-FAC-992',
      price: 1650,
      discountPrice: 1320,
      stock: 15,
      lowStockThreshold: 5,
      description:
        'Cooling 60-piece botanical under-eye treatment pads that depuff tired eyes and smooth fine lines in 10 minutes.',
      specifications: {Count: '30 Pairs (60 Patches)', 'Key Actives': 'Rose Water + Peptides'},
      variants: ['60 Patches Jar'],
      imageUrl: IMG_CREAM,
      featured: false,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T09:00:00Z',
    },
    {
      id: 'prd-113',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Ceramide Invisible Broad-Spectrum Sunscreen SPF 50',
      brand: 'Aurora Botanicals',
      category: 'Face Care',
      subcategory: 'Sunscreens',
      sku: 'LUM-FAC-995',
      price: 1190,
      discountPrice: 950,
      stock: 34,
      lowStockThreshold: 6,
      description:
        'Zero white-cast gel-cream UVA/UVB sunscreen enriched with rice ceramides and centella for daily Indian humidity.',
      specifications: {SPF: 'SPF 50 PA++++', Volume: '50 g', Finish: 'Dewy Matte'},
      variants: ['50 g Tube', '100 g Duo Pack'],
      imageUrl: IMG_CREAM,
      featured: true,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [
        {id: 'rev-6', customerName: 'Deepika R.', rating: 5, comment: 'Zero pilling under makeup and blends in seconds.', date: '2026-12-03'},
      ],
      createdAt: '2026-12-04T09:15:00Z',
    },
    {
      id: 'prd-114',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Bhringraj & Rosemary Cold-Pressed Scalp Elixir',
      brand: 'Salon Botanics',
      category: 'Hair Care',
      subcategory: 'Scalp Oils',
      sku: 'LUM-HAR-314',
      price: 1250,
      discountPrice: 980,
      stock: 26,
      lowStockThreshold: 5,
      description:
        'Ayurvedic root-strengthening scalp treatment infused with wild rosemary oil, bhringraj extract, and redensyl.',
      specifications: {Volume: '100 ml', Applicator: 'Root Comb Tip', Parabens: 'None'},
      variants: ['100 ml Comb Bottle'],
      imageUrl: IMG_ARGAN,
      featured: false,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T09:30:00Z',
    },
    {
      id: 'prd-115',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Velvet Matte Crimson & Spice Lipstick Duo',
      brand: 'Kaveri Couture',
      category: 'Makeup Products',
      subcategory: 'Lipsticks',
      sku: 'KAV-MAK-915',
      price: 1750,
      discountPrice: 1390,
      stock: 24,
      lowStockThreshold: 5,
      description:
        'Vitamin-E enriched plush matte lipsticks in Sindoor Red and Spiced Cocoa delivering one-stroke opaque pigment.',
      specifications: {Finish: 'Soft Velvet Matte', Longevity: '12 Hours', Weight: '2 x 4.2 g'},
      variants: ['Sindoor & Cocoa Set', 'Rose Nude & Berry Set'],
      imageUrl: IMG_BRIDAL,
      featured: true,
      trending: true,
      popular: true,
      latest: false,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [],
      createdAt: '2026-12-04T09:40:00Z',
    },
    {
      id: 'prd-116',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'HD Poreless Silk Bridal Illuminating Primer',
      brand: 'Kaveri Couture',
      category: 'Bridal Makeup Products',
      subcategory: 'HD Primers',
      sku: 'KAV-BRD-219',
      price: 2100,
      discountPrice: 1690,
      stock: 17,
      lowStockThreshold: 5,
      description:
        'Grip-lock blurring bridal base gel infused with pearl peptides to keep flash photography foundation crease-free.',
      specifications: {Volume: '30 ml', Finish: 'Soft Focus Pearl', Waterproof: 'Yes'},
      variants: ['30 ml Airless Pump'],
      imageUrl: IMG_SERUM,
      featured: false,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T09:50:00Z',
    },
    {
      id: 'prd-117',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Himalayan Coffee & Almond Body Polish Scrub',
      brand: 'Lumin Apothecary',
      category: 'Body Care',
      subcategory: 'Scrubs',
      sku: 'LUM-BDY-718',
      price: 1150,
      discountPrice: 890,
      stock: 23,
      lowStockThreshold: 5,
      description:
        'Micro-milled Arabica coffee, sweet almond oil, and raw cane sugar exfoliator for silky spa-smooth skin.',
      specifications: {Weight: '250 g', Texture: 'Fine Polish', Microplastics: '0%'},
      variants: ['250 g Tub'],
      imageUrl: IMG_CREAM,
      featured: false,
      trending: false,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.7,
      reviews: [],
      createdAt: '2026-12-04T10:00:00Z',
    },
    {
      id: 'prd-118',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Teardrop Latex-Free Pro Blending Sponge Trio',
      brand: 'Atelier Tools',
      category: 'Beauty Accessories',
      subcategory: 'Sponges',
      sku: 'KAV-ACC-820',
      price: 890,
      discountPrice: 690,
      stock: 32,
      lowStockThreshold: 8,
      description:
        'Ultra-plush hydrophilic memory foam makeup blenders engineered to expand softly without absorbing liquid foundation.',
      specifications: {Count: '3 Sponges + Stand', Material: 'Hydrophilic PU', Latex: 'Free'},
      variants: ['Blush Trio + Stand'],
      imageUrl: IMG_ROLLER,
      featured: false,
      trending: true,
      popular: true,
      latest: false,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T10:10:00Z',
    },
    {
      id: 'prd-119',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Sea Salt & Bamboo Texturizing Curl Mousse',
      brand: 'Salon Botanics',
      category: 'Hair Styling Products',
      subcategory: 'Styling Mousses',
      sku: 'LUM-STY-962',
      price: 1450,
      discountPrice: 1160,
      stock: 14,
      lowStockThreshold: 4,
      description:
        'Alcohol-free airy curl defining foam enriched with bamboo silica for crunch-free bridal waves and bouncy coils.',
      specifications: {Volume: '200 ml', Hold: 'Medium Touch-Soft', Alcohol: 'Free'},
      variants: ['200 ml Foam Pump'],
      imageUrl: IMG_ARGAN,
      featured: false,
      trending: false,
      popular: false,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.6,
      reviews: [],
      createdAt: '2026-12-04T10:20:00Z',
    },
    {
      id: 'prd-120',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: '24K Gold & Collagen Salon Facial Ampoule Kit',
      brand: 'Lumin Apothecary',
      category: 'Salon Professional Products',
      subcategory: 'Facial Ampoules',
      sku: 'LUM-PRO-635',
      price: 3800,
      discountPrice: 3150,
      stock: 10,
      lowStockThreshold: 3,
      description:
        'Ten single-dose sterile salon facial ampoules combining marine collagen peptides and 24K gold leaf extract for bridal facials.',
      specifications: {Count: '10 x 5 ml Vials', Usage: 'Professional / Home Facial', Sterile: 'Sealed Ampoules'},
      variants: ['10 Vial Salon Box'],
      imageUrl: IMG_SERUM,
      featured: true,
      trending: true,
      popular: false,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.9,
      reviews: [],
      createdAt: '2026-12-04T10:30:00Z',
    },
    {
      id: 'prd-121',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Cryo-Chill Stainless Steel Facial Ice Globes',
      brand: 'Atelier Tools',
      category: 'Beauty Tools',
      subcategory: 'Facial Rollers',
      sku: 'KAV-TOL-540',
      price: 2200,
      discountPrice: 1790,
      stock: 16,
      lowStockThreshold: 4,
      description:
        'Unbreakable surgical-grade stainless cryo globes that retain chill for 30 minutes to calm redness and contour cheekbones.',
      specifications: {Material: '304 Stainless Steel', Care: 'Freezer Safe', Handles: 'Non-Slip Silicone'},
      variants: ['Champagne Steel Pair'],
      imageUrl: IMG_ROLLER,
      featured: false,
      trending: true,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T10:40:00Z',
    },
    {
      id: 'prd-122',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Bakuchiol + Squalane Overnight Renewal Cream',
      brand: 'Aurora Botanicals',
      category: 'Skin Care',
      subcategory: 'Moisturizers',
      sku: 'LUM-SKN-998',
      price: 1990,
      discountPrice: 1590,
      stock: 20,
      lowStockThreshold: 5,
      description:
        'Gentle plant-based retinol alternative cream with 1% bakuchiol and olive squalane for firm, luminous morning skin.',
      specifications: {Weight: '50 ml', Active: '1% Pure Bakuchiol', PregnancySafe: 'Gentle Formula'},
      variants: ['50 ml Jar'],
      imageUrl: IMG_CREAM,
      featured: false,
      trending: false,
      popular: true,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: '2026-12-04T10:50:00Z',
    },
    {
      id: 'prd-123',
      sellerId: 'sel-2',
      sellerName: 'Kaveri Bridal Studio & Beauty Bar',
      name: 'Velvet Acrylic 3-Tier Vanity Brush & Palette Organizer',
      brand: 'Atelier Tools',
      category: 'Beauty Accessories',
      subcategory: 'Organizers',
      sku: 'KAV-ACC-845',
      price: 2450,
      discountPrice: 1950,
      stock: 12,
      lowStockThreshold: 4,
      description:
        'Dust-proof crystal-clear dressing table organizer with velvet-lined drawers and vertical brush slots.',
      specifications: {Dimensions: '26 x 18 x 22 cm', Lining: 'Champagne Velvet', Lid: 'Flip Dust Cover'},
      variants: ['Champagne Trim'],
      imageUrl: IMG_HERO,
      featured: false,
      trending: false,
      popular: false,
      latest: true,
      approvalStatus: 'approved',
      active: true,
      rating: 4.7,
      reviews: [],
      createdAt: '2026-12-04T11:00:00Z',
    },
    {
      id: 'prd-124',
      sellerId: 'sel-1',
      sellerName: 'Lumière Atelier Salon & Spa',
      name: 'Jasmine & Sweet Almond Calming Bath Oil',
      brand: 'Lumin Apothecary',
      category: 'Body Care',
      subcategory: 'Bath Oils',
      sku: 'LUM-BDY-732',
      price: 1550,
      discountPrice: 1240,
      stock: 0,
      lowStockThreshold: 4,
      description:
        'Aromatic Madurai jasmine and cold-pressed sweet almond bath & massage oil crafted for evening relaxation.',
      specifications: {Volume: '150 ml', Bottle: 'Amber Glass', Aroma: 'Madurai Jasmine'},
      variants: ['150 ml Bottle'],
      imageUrl: IMG_ARGAN,
      featured: false,
      trending: false,
      popular: false,
      latest: true,
      approvalStatus: 'pending',
      active: true,
      rating: 4.7,
      reviews: [],
      createdAt: '2026-12-04T11:10:00Z',
    },
  ];

  const customers: Customer[] = [
    {
      id: 'cus-1',
      name: 'Keerthana Subramanian',
      mobile: '+91 98405 11209',
      email: 'keerthana@example.in',
      verifiedOtp: true,
      status: 'active',
      joinedAt: '2026-08-19T11:00:00Z',
      addresses: [
        {
          id: 'addr-1',
          label: 'Home',
          recipientName: 'Keerthana Subramanian',
          phone: '+91 98405 11209',
          line1: '14 Boat Club Road, RA Puram',
          city: 'Chennai',
          postalCode: '600028',
          isDefault: true,
        },
        {
          id: 'addr-2',
          label: 'Studio',
          recipientName: 'Keerthana Subramanian',
          phone: '+91 98405 11209',
          line1: '88TTK Road, Alwarpet',
          city: 'Chennai',
          postalCode: '600018',
          isDefault: false,
        },
      ],
    },
    {
      id: 'cus-2',
      name: 'Harini Venkatesh',
      mobile: '+91 94441 55890',
      email: 'harini.v@example.in',
      verifiedOtp: true,
      status: 'active',
      joinedAt: '2026-09-12T15:20:00Z',
      addresses: [
        {
          id: 'addr-3',
          label: 'Home',
          recipientName: 'Harini Venkatesh',
          phone: '+91 94441 55890',
          line1: '29 Anna Nagar East, 2nd Main',
          city: 'Chennai',
          postalCode: '600102',
          isDefault: true,
        },
      ],
    },
  ];

  const deliveryPartners: DeliveryPartner[] = [
    {
      id: 'del-1',
      fullName: 'Karthik Rajendran',
      mobile: '+91 99402 44120',
      email: 'karthik.fleet@velvetbloom.in',
      address: 'T. Nagar Hub, Chennai',
      serviceName: 'Velvet Express Local Fleet',
      partnerType: 'Local Delivery Partner',
      vehicleDetails: 'EV Scooter · TN-09-CD-4821',
      idProofRef: 'DL-TN09-2023-8841',
      status: 'approved',
      available: true,
      completedDeliveries: 142,
      totalEarnings: 14200,
      availableBalance: 2450,
      withdrawnAmount: 11750,
      payoutAccount: 'karthik.fleet@okaxis',
      rating: 4.9,
    },
    {
      id: 'del-2',
      fullName: 'Suresh Babu',
      mobile: '+91 98845 31900',
      email: 'suresh.partner@swiggyfleet.in',
      address: 'Adyar Dispatch Zone, Chennai',
      serviceName: 'Swiggy Genie Beauty Priority',
      partnerType: 'Swiggy Delivery Partner',
      vehicleDetails: 'Honda Activa · TN-07-BF-1904',
      idProofRef: 'AAD-9921-4410',
      status: 'approved',
      available: true,
      completedDeliveries: 98,
      totalEarnings: 9800,
      availableBalance: 1650,
      withdrawnAmount: 8150,
      payoutAccount: 'suresh.babu@okicici',
      rating: 4.8,
    },
    {
      id: 'del-3',
      fullName: 'Prakash Courier Hub',
      mobile: '+91 90031 77420',
      email: 'dispatch@procourier.in',
      address: 'Guindy Industrial Estate, Chennai',
      serviceName: 'BlueDart / Professional Courier',
      partnerType: 'Professional Courier Service',
      vehicleDetails: 'Cargo Van · TN-10-AA-7731',
      idProofRef: 'CORP-REG-4421',
      status: 'pending',
      available: false,
      completedDeliveries: 0,
      totalEarnings: 0,
      availableBalance: 0,
      withdrawnAmount: 0,
      payoutAccount: '',
      rating: 4.7,
    },
  ];

  const deliveryPayouts: DeliveryPayoutRequest[] = [
    {
      id: 'PAY-401',
      partnerId: 'del-1',
      partnerName: 'Karthik Rajendran',
      amount: 3500,
      method: 'UPI',
      accountDetails: 'karthik.fleet@okaxis',
      status: 'Paid',
      referenceId: 'UTR994812031',
      requestedAt: '2026-11-28T10:15:00Z',
      processedAt: '2026-11-28T14:30:00Z',
    },
  ];

  const orders: Order[] = [
    {
      id: 'ORD-2026-841',
      customerId: 'cus-1',
      customerName: 'Keerthana Subramanian',
      customerPhone: '+91 98405 11209',
      deliveryAddress: customers[0].addresses[0],
      items: [
        {
          productId: 'prd-101',
          productName: 'Aurora 15% Vitamin C Brightening Serum',
          brand: 'Aurora Botanicals',
          sellerId: 'sel-1',
          sellerName: 'Lumière Atelier Salon & Spa',
          imageUrl: IMG_SERUM,
          quantity: 1,
          unitPrice: 1490,
          lineTotal: 1490,
        },
        {
          productId: 'prd-104',
          productName: 'Lumin Walnut & Botanical Barrier Moisturizer',
          brand: 'Lumin Apothecary',
          sellerId: 'sel-1',
          sellerName: 'Lumière Atelier Salon & Spa',
          imageUrl: IMG_CREAM,
          quantity: 1,
          unitPrice: 1790,
          lineTotal: 1790,
        },
      ],
      subtotal: 3280,
      discountAmount: 492,
      couponCode: 'GLOW15',
      deliveryCharge: 0,
      totalAmount: 2788,
      platformCommission: 335,
      sellerEarnings: 2453,
      deliveryFee: 85,
      paymentMethod: 'Google Pay',
      paymentStatus: 'Paid',
      transactionId: 'RZP_GPAY_9981240',
      status: 'Delivered',
      deliveryPartnerId: 'del-1',
      deliveryPartnerName: 'Karthik Rajendran',
      deliveryPartnerPhone: '+91 99402 44120',
      deliveryPartnerType: 'Local Delivery Partner',
      deliveryOtp: '4829',
      proofOfDeliveryNote: 'Handed over at security desk & verified with OTP 4829',
      createdAt: '2026-12-01T09:20:00Z',
      updatedAt: '2026-12-01T16:40:00Z',
      timeline: [
        {status: 'Order Placed', timestamp: '2026-12-01T09:20:00Z', actor: 'Customer'},
        {status: 'Order Confirmed', timestamp: '2026-12-01T09:32:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Processing', timestamp: '2026-12-01T10:15:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Packed', timestamp: '2026-12-01T11:00:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Ready for Pickup', timestamp: '2026-12-01T11:15:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Delivery Partner Assigned', timestamp: '2026-12-01T11:40:00Z', actor: 'Super Admin'},
        {status: 'Picked Up', timestamp: '2026-12-01T12:25:00Z', actor: 'Karthik Rajendran'},
        {status: 'Out for Delivery', timestamp: '2026-12-01T15:10:00Z', actor: 'Karthik Rajendran'},
        {status: 'Delivered', timestamp: '2026-12-01T16:40:00Z', actor: 'Karthik Rajendran', note: 'OTP Verified'},
      ],
    },
    {
      id: 'ORD-2026-842',
      customerId: 'cus-1',
      customerName: 'Keerthana Subramanian',
      customerPhone: '+91 98405 11209',
      deliveryAddress: customers[0].addresses[0],
      items: [
        {
          productId: 'prd-102',
          productName: 'Velvet Rosewood Bridal Palette & Matte Lip Set',
          brand: 'Kaveri Couture',
          sellerId: 'sel-2',
          sellerName: 'Kaveri Bridal Studio & Beauty Bar',
          imageUrl: IMG_BRIDAL,
          quantity: 1,
          unitPrice: 2890,
          lineTotal: 2890,
        },
      ],
      subtotal: 2890,
      discountAmount: 0,
      deliveryCharge: 0,
      totalAmount: 2890,
      platformCommission: 289,
      sellerEarnings: 2601,
      deliveryFee: 90,
      paymentMethod: 'UPI',
      paymentStatus: 'Paid',
      transactionId: 'RZP_UPI_7741299',
      status: 'Ready for Pickup',
      deliveryOtp: '7314',
      createdAt: '2026-12-04T13:10:00Z',
      updatedAt: '2026-12-04T15:05:00Z',
      timeline: [
        {status: 'Order Placed', timestamp: '2026-12-04T13:10:00Z', actor: 'Customer'},
        {status: 'Order Confirmed', timestamp: '2026-12-04T13:20:00Z', actor: 'Kaveri Bridal Studio'},
        {status: 'Processing', timestamp: '2026-12-04T13:45:00Z', actor: 'Kaveri Bridal Studio'},
        {status: 'Packed', timestamp: '2026-12-04T14:30:00Z', actor: 'Kaveri Bridal Studio'},
        {status: 'Ready for Pickup', timestamp: '2026-12-04T15:05:00Z', actor: 'Kaveri Bridal Studio'},
      ],
    },
    {
      id: 'ORD-2026-843',
      customerId: 'cus-2',
      customerName: 'Harini Venkatesh',
      customerPhone: '+91 94441 55890',
      deliveryAddress: customers[1].addresses[0],
      items: [
        {
          productId: 'prd-103',
          productName: 'Salon Botanics Keratin & Argan Repair Elixir',
          brand: 'Salon Botanics',
          sellerId: 'sel-1',
          sellerName: 'Lumière Atelier Salon & Spa',
          imageUrl: IMG_ARGAN,
          quantity: 1,
          unitPrice: 1280,
          lineTotal: 1280,
        },
      ],
      subtotal: 1280,
      discountAmount: 0,
      deliveryCharge: 60,
      totalAmount: 1340,
      platformCommission: 154,
      sellerEarnings: 1126,
      deliveryFee: 75,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Pending COD',
      transactionId: 'COD_REF_843',
      status: 'Delivery Partner Assigned',
      deliveryPartnerId: 'del-1',
      deliveryPartnerName: 'Karthik Rajendran',
      deliveryPartnerPhone: '+91 99402 44120',
      deliveryPartnerType: 'Local Delivery Partner',
      deliveryOtp: '6192',
      createdAt: '2026-12-04T16:15:00Z',
      updatedAt: '2026-12-04T18:00:00Z',
      timeline: [
        {status: 'Order Placed', timestamp: '2026-12-04T16:15:00Z', actor: 'Customer'},
        {status: 'Order Confirmed', timestamp: '2026-12-04T16:25:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Processing', timestamp: '2026-12-04T16:40:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Packed', timestamp: '2026-12-04T17:10:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Ready for Pickup', timestamp: '2026-12-04T17:20:00Z', actor: 'Lumière Atelier Salon & Spa'},
        {status: 'Delivery Partner Assigned', timestamp: '2026-12-04T18:00:00Z', actor: 'Super Admin'},
      ],
    },
  ];

  const inventoryTransactions: InventoryTransaction[] = [
    {
      id: 'inv-1',
      productId: 'prd-101',
      productName: 'Aurora 15% Vitamin C Brightening Serum',
      sellerId: 'sel-1',
      type: 'order_deduction',
      quantityChange: -1,
      previousStock: 29,
      newStock: 28,
      note: 'Reserved on confirmation of ORD-2026-841',
      timestamp: '2026-12-01T09:32:00Z',
    },
    {
      id: 'inv-2',
      productId: 'prd-104',
      productName: 'Lumin Walnut & Botanical Barrier Moisturizer',
      sellerId: 'sel-1',
      type: 'order_deduction',
      quantityChange: -1,
      previousStock: 6,
      newStock: 5,
      note: 'Low-stock threshold triggered after ORD-2026-841',
      timestamp: '2026-12-01T09:32:00Z',
    },
  ];

  const returns: ReturnRequest[] = [
    {
      id: 'RET-301',
      orderId: 'ORD-2026-841',
      customerId: 'cus-1',
      customerName: 'Keerthana Subramanian',
      sellerId: 'sel-1',
      productId: 'prd-104',
      productName: 'Lumin Walnut & Botanical Barrier Moisturizer',
      requestType: 'Exchange',
      reason: 'Ceramic spatula arrived with minor chip on rim',
      proofImageUrl: IMG_CREAM,
      status: 'Pending Review',
      refundAmount: 1790,
      refundStatus: 'Not Initiated',
      createdAt: '2026-12-03T11:00:00Z',
    },
  ];

  const coupons: Coupon[] = [
    {
      id: 'cpn-1',
      code: 'GLOW15',
      type: 'percentage',
      value: 15,
      minOrderValue: 999,
      expiryDate: '2027-03-31',
      usageLimit: 500,
      usedCount: 42,
      active: true,
    },
    {
      id: 'cpn-2',
      code: 'BRIDAL500',
      type: 'fixed',
      value: 500,
      minOrderValue: 2499,
      expiryDate: '2027-02-28',
      usageLimit: 200,
      usedCount: 19,
      active: true,
    },
  ];

  const banners: Banner[] = [
    {
      id: 'ban-1',
      title: 'Atelier Botanical Edit',
      subtitle: 'Curated salon formulations & bridal essentials delivered direct from verified beauty parlours.',
      ctaLabel: 'Explore Collection',
      imageUrl: IMG_HERO,
      active: true,
      displayPeriod: 'Dec 2026 – Jan 2027',
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'ntf-1',
      recipientRole: 'customer',
      title: 'Order ORD-2026-842 Ready for Pickup',
      message: 'Kaveri Bridal Studio has packed your bridal palette. Delivery partner assignment is underway.',
      type: 'order',
      read: false,
      createdAt: '2026-12-04T15:05:00Z',
    },
    {
      id: 'ntf-2',
      recipientRole: 'seller',
      title: 'Low Stock Alert: Lumin Barrier Moisturizer',
      message: 'Only 5 units remaining (threshold: 6). Consider restocking soon.',
      type: 'order',
      read: false,
      createdAt: '2026-12-04T10:00:00Z',
    },
    {
      id: 'ntf-3',
      recipientRole: 'delivery',
      title: 'New Assignment: ORD-2026-843',
      message: 'Pickup from Lumière Atelier Salon & Spa to Anna Nagar East (COD ₹1,340).',
      type: 'delivery',
      read: false,
      createdAt: '2026-12-04T18:00:00Z',
    },
    {
      id: 'ntf-4',
      recipientRole: 'admin',
      title: '1 Seller & 1 Product Awaiting Approval',
      message: 'Botanica Crown Parlour and 1 new product submission require Super Admin verification.',
      type: 'account',
      read: false,
      createdAt: '2026-12-04T14:00:00Z',
    },
  ];

  const supportTickets: SupportTicket[] = [
    {
      id: 'TKT-109',
      customerId: 'cus-1',
      customerName: 'Keerthana Subramanian',
      subject: 'Exchange inquiry for chipped ceramic spatula',
      message: 'Submitted exchange request RET-301 with photo proof. Requesting courier pickup.',
      orderId: 'ORD-2026-841',
      status: 'In Review',
      createdAt: '2026-12-03T11:15:00Z',
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'aud-1',
      actor: 'Super Admin',
      role: 'admin',
      action: 'ASSIGN_DELIVERY_PARTNER',
      details: 'Assigned Karthik Rajendran (Local Fleet) to ORD-2026-843',
      timestamp: '2026-12-04T18:00:00Z',
    },
    {
      id: 'aud-2',
      actor: 'Kaveri Bridal Studio',
      role: 'seller',
      action: 'ORDER_READY_FOR_PICKUP',
      details: 'Marked ORD-2026-842 packed and ready for pickup',
      timestamp: '2026-12-04T15:05:00Z',
    },
  ];

  return {
    categories,
    sellers,
    products,
    inventoryTransactions,
    customers,
    deliveryPartners,
    deliveryPayouts,
    orders,
    returns,
    coupons,
    banners,
    notifications,
    supportTickets,
    auditLogs,
    settings: {
      siteName: 'Velvet & Bloom',
      supportEmail: 'concierge@velvetbloom.in',
      supportPhone: '+91 44 2815 9900',
      defaultCommissionRate: 12,
      freeDeliveryThreshold: 1499,
      standardDeliveryFee: 60,
      taxPercent: 18,
      paymentGatewayName: 'Razorpay Unified Checkout',
      codEnabled: true,
    },
  };
}

let db: EcosystemState = createInitialState();

function addAudit(actor: string, role: PortalRole, action: string, details: string) {
  db.auditLogs.unshift({
    id: makeId('AUD'),
    actor,
    role,
    action,
    details,
    timestamp: nowIso(),
  });
}

function addNotification(
  recipientRole: PortalRole,
  title: string,
  message: string,
  type: AppNotification['type'] = 'order',
) {
  db.notifications.unshift({
    id: makeId('NTF'),
    recipientRole,
    title,
    message,
    type,
    read: false,
    createdAt: nowIso(),
  });
}

async function startServer() {
  const app = express();

  // Must be registered before API routes so browser preflight requests work.
  app.use(cors(corsOptions));
  app.use(express.json({limit: '10mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'Velvet & Bloom API',
      timestamp: nowIso(),
    });
  });

  // Full state snapshot
  app.get('/api/state', (_req, res) => {
    res.json(db);
  });

  // Reset demo data
  app.post('/api/reset', (_req, res) => {
    db = createInitialState();
    res.json(db);
  });

  // Customer registration / profile
  app.post('/api/customers/register', (req, res) => {
    const {name, mobile, email} = req.body;
    if (!name || !mobile || !email) {
      return res.status(400).json({error: 'Name, mobile, and email are required.'});
    }
    const newCustomer: Customer = {
      id: makeId('cus'),
      name,
      mobile,
      email,
      verifiedOtp: true,
      status: 'active',
      joinedAt: nowIso(),
      addresses: [
        {
          id: makeId('addr'),
          label: 'Home',
          recipientName: name,
          phone: mobile,
          line1: '12 Park Avenue, Mylapore',
          city: 'Chennai',
          postalCode: '600004',
          isDefault: true,
        },
      ],
    };
    db.customers.unshift(newCustomer);
    addNotification('customer', 'Welcome to Velvet & Bloom', `Account verified via OTP for ${name}.`, 'account');
    addAudit(name, 'customer', 'CUSTOMER_REGISTERED', `Registered customer ${email}`);
    res.json({customer: newCustomer, state: db});
  });

  app.post('/api/customers/:id/addresses', (req, res) => {
    const customer = db.customers.find((c) => c.id === req.params.id);
    if (!customer) return res.status(404).json({error: 'Customer not found'});
    const {label, recipientName, phone, line1, city, postalCode} = req.body;
    const addr = {
      id: makeId('addr'),
      label: label || 'Other',
      recipientName: recipientName || customer.name,
      phone: phone || customer.mobile,
      line1,
      city,
      postalCode,
      isDefault: customer.addresses.length === 0,
    };
    customer.addresses.push(addr);
    res.json({address: addr, state: db});
  });

  app.patch('/api/customers/:id/profile', (req, res) => {
    const customer = db.customers.find((c) => c.id === req.params.id);
    if (!customer) return res.status(404).json({error: 'Customer not found'});
    const {name, mobile, email} = req.body;
    if (name) customer.name = name;
    if (mobile) customer.mobile = mobile;
    if (email) customer.email = email;
    res.json({customer, state: db});
  });

  app.patch('/api/customers/:id/addresses/:addrId', (req, res) => {
    const customer = db.customers.find((c) => c.id === req.params.id);
    if (!customer) return res.status(404).json({error: 'Customer not found'});
    const addr = customer.addresses.find((a) => a.id === req.params.addrId);
    if (!addr) return res.status(404).json({error: 'Address not found'});
    const {label, line1, city, postalCode, isDefault} = req.body;
    if (label) addr.label = label;
    if (line1) addr.line1 = line1;
    if (city) addr.city = city;
    if (postalCode) addr.postalCode = postalCode;
    if (isDefault) {
      customer.addresses.forEach((a) => {
        a.isDefault = a.id === addr.id;
      });
    }
    res.json({address: addr, state: db});
  });

  app.post('/api/products/:id/reviews', (req, res) => {
    const prod = db.products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({error: 'Product not found'});
    const {customerName, rating, comment} = req.body;
    if (!comment) return res.status(400).json({error: 'Review comment required'});
    const review = {
      id: makeId('rev'),
      customerName: customerName || 'Verified Shopper',
      rating: Number(rating) || 5,
      comment,
      date: new Date().toISOString().slice(0, 10),
    };
    prod.reviews.unshift(review);
    const total = prod.reviews.reduce((s, r) => s + r.rating, 0);
    prod.rating = Number((total / prod.reviews.length).toFixed(1));
    res.json({product: prod, state: db});
  });

  // Customer places order
  app.post('/api/orders', (req, res) => {
    const {customerId, addressId, items, paymentMethod, couponCode} = req.body as {
      customerId: string;
      addressId: string;
      items: Array<{productId: string; quantity: number}>;
      paymentMethod: PaymentMethod;
      couponCode?: string;
    };

    const customer = db.customers.find((c) => c.id === customerId) || db.customers[0];
    if (!customer || customer.status === 'blocked') {
      return res.status(403).json({error: 'Customer account is blocked or invalid.'});
    }
    const address = customer.addresses.find((a) => a.id === addressId) || customer.addresses[0];
    if (!address) return res.status(400).json({error: 'Delivery address required.'});

    if (!items || items.length === 0) {
      return res.status(400).json({error: 'Cart cannot be empty.'});
    }

    const orderItems: OrderItem[] = [];
    let subtotal = 0;
    for (const item of items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product || !product.active || product.approvalStatus !== 'approved') {
        return res.status(400).json({error: `Product unavailable: ${item.productId}`});
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({error: `Insufficient stock for ${product.name}`});
      }
      const lineTotal = product.discountPrice * item.quantity;
      subtotal += lineTotal;
      orderItems.push({
        productId: product.id,
        productName: product.name,
        brand: product.brand,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        imageUrl: product.imageUrl,
        quantity: item.quantity,
        unitPrice: product.discountPrice,
        lineTotal,
      });
    }

    let discountAmount = 0;
    let appliedCode: string | undefined;
    if (couponCode) {
      const coupon = db.coupons.find(
        (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active,
      );
      if (coupon && subtotal >= coupon.minOrderValue && coupon.usedCount < coupon.usageLimit) {
        discountAmount =
          coupon.type === 'percentage' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
        coupon.usedCount += 1;
        appliedCode = coupon.code;
      }
    }

    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const deliveryCharge = afterDiscount >= db.settings.freeDeliveryThreshold ? 0 : db.settings.standardDeliveryFee;
    const totalAmount = afterDiscount + deliveryCharge;
    const primarySeller = db.sellers.find((s) => s.id === orderItems[0].sellerId);
    const commRate = primarySeller ? primarySeller.commissionRate : db.settings.defaultCommissionRate;
    const platformCommission = Math.round((afterDiscount * commRate) / 100);
    const sellerEarnings = afterDiscount - platformCommission;
    const isCod = paymentMethod === 'Cash on Delivery';

    const newOrder: Order = {
      id: `ORD-2026-${Math.floor(850 + Math.random() * 149)}`,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.mobile,
      deliveryAddress: address,
      items: orderItems,
      subtotal,
      discountAmount,
      couponCode: appliedCode,
      deliveryCharge,
      totalAmount,
      platformCommission,
      sellerEarnings,
      deliveryFee: 85,
      paymentMethod,
      paymentStatus: isCod ? 'Pending COD' : 'Paid',
      transactionId: isCod
        ? `COD_REF_${Math.floor(1000 + Math.random() * 8999)}`
        : `RZP_${paymentMethod.replace(/\s+/g, '').toUpperCase().slice(0, 4)}_${Math.floor(1000000 + Math.random() * 8999999)}`,
      status: 'Order Placed',
      deliveryOtp: String(Math.floor(1000 + Math.random() * 8999)),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      timeline: [{status: 'Order Placed', timestamp: nowIso(), actor: customer.name}],
    };

    db.orders.unshift(newOrder);
    addNotification(
      'customer',
      `Order ${newOrder.id} Placed`,
      `${newOrder.paymentStatus} · ₹${newOrder.totalAmount.toLocaleString('en-IN')} via ${paymentMethod}`,
      isCod ? 'order' : 'payment',
    );
    addNotification(
      'seller',
      `New Order ${newOrder.id}`,
      `${customer.name} placed an order for ₹${newOrder.totalAmount.toLocaleString('en-IN')}.`,
      'order',
    );
    addNotification('admin', `New Order ${newOrder.id}`, `Order placed for ₹${newOrder.totalAmount.toLocaleString('en-IN')}`, 'order');
    addAudit(customer.name, 'customer', 'PLACE_ORDER', `Created ${newOrder.id} (₹${newOrder.totalAmount})`);

    res.json({order: newOrder, state: db});
  });

  // Update order status (Seller / Admin / Delivery Partner)
  app.patch('/api/orders/:id/status', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({error: 'Order not found'});

    const {status, actor, role, otp, proofNote} = req.body as {
      status: OrderStatus;
      actor: string;
      role: PortalRole;
      otp?: string;
      proofNote?: string;
    };

    // Rule: Inventory auto-decreases when Order Confirmed
    if (status === 'Order Confirmed' && order.status === 'Order Placed') {
      for (const item of order.items) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (!prod) continue;
        if (prod.stock < item.quantity) {
          return res.status(400).json({error: `Insufficient stock for ${prod.name} (${prod.stock} left)`});
        }
        const prev = prod.stock;
        prod.stock -= item.quantity;
        db.inventoryTransactions.unshift({
          id: makeId('INV'),
          productId: prod.id,
          productName: prod.name,
          sellerId: prod.sellerId,
          type: 'order_deduction',
          quantityChange: -item.quantity,
          previousStock: prev,
          newStock: prod.stock,
          note: `Auto-reserved on confirmation of ${order.id}`,
          timestamp: nowIso(),
        });
      }
    }

    // Rule: Delivery OTP verification when marking Delivered
    if (status === 'Delivered') {
      if (!otp || otp.trim() !== order.deliveryOtp) {
        return res.status(400).json({error: `Invalid Delivery OTP. Customer OTP is ${order.deliveryOtp}.`});
      }
      order.proofOfDeliveryNote = proofNote || `Delivered & verified via OTP ${otp}`;
      if (order.paymentMethod === 'Cash on Delivery') {
        order.paymentStatus = 'Collected';
      }
      const partner = db.deliveryPartners.find((d) => d.id === order.deliveryPartnerId);
      if (partner) {
        partner.completedDeliveries += 1;
        partner.totalEarnings += order.deliveryFee;
        partner.availableBalance += order.deliveryFee;
      }
    }

    // Rule: Restock if Cancelled after confirmation
    if (status === 'Cancelled' && order.timeline.some((t) => t.status === 'Order Confirmed')) {
      for (const item of order.items) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (!prod) continue;
        const prev = prod.stock;
        prod.stock += item.quantity;
        db.inventoryTransactions.unshift({
          id: makeId('INV'),
          productId: prod.id,
          productName: prod.name,
          sellerId: prod.sellerId,
          type: 'return_restock',
          quantityChange: item.quantity,
          previousStock: prev,
          newStock: prod.stock,
          note: `Restocked after cancellation of ${order.id}`,
          timestamp: nowIso(),
        });
      }
    }

    order.status = status;
    order.updatedAt = nowIso();
    order.timeline.push({status, timestamp: nowIso(), actor: actor || role, note: proofNote});

    addNotification('customer', `Order ${order.id}: ${status}`, `Updated by ${actor || role}.`, 'order');
    addAudit(actor || role, role, 'UPDATE_ORDER_STATUS', `${order.id} -> ${status}`);
    res.json({order, state: db});
  });

  // Super Admin assigns delivery partner
  app.post('/api/orders/:id/assign-delivery', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({error: 'Order not found'});
    const {partnerId} = req.body;
    const partner = db.deliveryPartners.find((p) => p.id === partnerId);
    if (!partner || partner.status !== 'approved') {
      return res.status(400).json({error: 'Selected delivery partner is not approved.'});
    }

    order.deliveryPartnerId = partner.id;
    order.deliveryPartnerName = partner.fullName;
    order.deliveryPartnerPhone = partner.mobile;
    order.deliveryPartnerType = partner.partnerType;
    order.status = 'Delivery Partner Assigned';
    order.updatedAt = nowIso();
    order.timeline.push({
      status: 'Delivery Partner Assigned',
      timestamp: nowIso(),
      actor: 'Super Admin',
      note: `${partner.fullName} (${partner.partnerType})`,
    });

    addNotification(
      'delivery',
      `New Assignment: ${order.id}`,
      `Pickup from ${order.items[0]?.sellerName} -> ${order.deliveryAddress.city}`,
      'delivery',
    );
    addNotification(
      'customer',
      `Delivery Partner Assigned (${order.id})`,
      `${partner.fullName} (${partner.serviceName}) will pick up your package.`,
      'delivery',
    );
    addAudit('Super Admin', 'admin', 'ASSIGN_DELIVERY', `Assigned ${partner.fullName} to ${order.id}`);

    res.json({order, state: db});
  });

  // Delivery Partner rejects assignment (returns order to Ready for Pickup)
  app.post('/api/orders/:id/reject-delivery', (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({error: 'Order not found'});
    const partnerName = order.deliveryPartnerName || 'Delivery Partner';
    order.deliveryPartnerId = undefined;
    order.deliveryPartnerName = undefined;
    order.deliveryPartnerPhone = undefined;
    order.deliveryPartnerType = undefined;
    order.status = 'Ready for Pickup';
    order.updatedAt = nowIso();
    order.timeline.push({
      status: 'Ready for Pickup',
      timestamp: nowIso(),
      actor: partnerName,
      note: 'Assignment declined — awaiting reassignment',
    });
    addNotification('admin', `Reassignment Needed: ${order.id}`, `${partnerName} declined the assignment.`, 'delivery');
    addAudit(partnerName, 'delivery', 'REJECT_ASSIGNMENT', `Declined ${order.id}`);
    res.json({order, state: db});
  });

  // Seller: add product / update stock / approve product
  app.post('/api/products', (req, res) => {
    const body = req.body;
    const seller = db.sellers.find((s) => s.id === body.sellerId);
    if (!seller || seller.status !== 'approved') {
      return res.status(400).json({error: 'Only approved sellers can add products.'});
    }
    const newProd: Product = {
      id: makeId('prd'),
      sellerId: seller.id,
      sellerName: seller.parlourName,
      name: body.name,
      brand: body.brand || seller.parlourName,
      category: body.category || 'Skin Care',
      subcategory: body.subcategory || 'General',
      sku: body.sku || makeId('SKU'),
      price: Number(body.price) || 1200,
      discountPrice: Number(body.discountPrice) || Number(body.price) || 990,
      stock: Number(body.stock) || 10,
      lowStockThreshold: Number(body.lowStockThreshold) || 5,
      description: body.description || 'Salon-curated botanical formulation.',
      specifications: body.specifications || {Origin: 'Salon Batch'},
      variants: body.variants || ['Standard Size'],
      imageUrl: body.imageUrl || IMG_SERUM,
      galleryImages: body.galleryImages || (body.imageUrl ? [body.imageUrl] : [IMG_SERUM]),
      featured: Boolean(body.featured),
      trending: true,
      popular: false,
      latest: true,
      approvalStatus: body.autoApprove ? 'approved' : 'pending',
      active: true,
      rating: 4.8,
      reviews: [],
      createdAt: nowIso(),
    };
    db.products.unshift(newProd);
    db.inventoryTransactions.unshift({
      id: makeId('INV'),
      productId: newProd.id,
      productName: newProd.name,
      sellerId: seller.id,
      type: 'stock_in',
      quantityChange: newProd.stock,
      previousStock: 0,
      newStock: newProd.stock,
      note: 'Initial product launch stock',
      timestamp: nowIso(),
    });
    addNotification('admin', 'New Product Submitted', `${seller.parlourName} submitted "${newProd.name}" for approval.`, 'account');
    addAudit(seller.parlourName, 'seller', 'ADD_PRODUCT', `Submitted ${newProd.name}`);
    res.json({product: newProd, state: db});
  });

  app.patch('/api/products/:id/stock', (req, res) => {
    const prod = db.products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({error: 'Product not found'});
    const {delta, note, actor} = req.body as {delta: number; note?: string; actor?: string};
    const prev = prod.stock;
    const next = Math.max(0, prev + Number(delta));
    prod.stock = next;
    db.inventoryTransactions.unshift({
      id: makeId('INV'),
      productId: prod.id,
      productName: prod.name,
      sellerId: prod.sellerId,
      type: delta >= 0 ? 'stock_in' : 'stock_out',
      quantityChange: next - prev,
      previousStock: prev,
      newStock: next,
      note: note || (delta >= 0 ? 'Manual stock replenishment' : 'Manual stock adjustment'),
      timestamp: nowIso(),
    });
    addAudit(actor || prod.sellerName, 'seller', 'ADJUST_STOCK', `${prod.name}: ${prev} -> ${next}`);
    res.json({product: prod, state: db});
  });

  app.patch('/api/products/:id/admin', (req, res) => {
    const prod = db.products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({error: 'Product not found'});
    const {approvalStatus, featured, active} = req.body;
    if (approvalStatus) prod.approvalStatus = approvalStatus;
    if (typeof featured === 'boolean') prod.featured = featured;
    if (typeof active === 'boolean') prod.active = active;
    addAudit('Super Admin', 'admin', 'UPDATE_PRODUCT', `${prod.name} (${prod.approvalStatus})`);
    res.json({product: prod, state: db});
  });

  app.patch('/api/products/:id', (req, res) => {
    const prod = db.products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({error: 'Product not found'});
    const {name, brand, category, sku, price, discountPrice, description, imageUrl, galleryImages, active} = req.body;
    if (name) prod.name = name;
    if (brand) prod.brand = brand;
    if (category) prod.category = category;
    if (sku) prod.sku = sku;
    if (typeof price === 'number') prod.price = price;
    if (typeof discountPrice === 'number') prod.discountPrice = discountPrice;
    if (typeof description === 'string') prod.description = description;
    if (typeof imageUrl === 'string') prod.imageUrl = imageUrl;
    if (Array.isArray(galleryImages)) prod.galleryImages = galleryImages;
    if (typeof active === 'boolean') prod.active = active;
    addAudit(prod.sellerName, 'seller', 'EDIT_PRODUCT', `Updated details for ${prod.name}`);
    res.json({product: prod, state: db});
  });

  // Seller registration, profile update & approval
  app.post('/api/sellers/register', (req, res) => {
    const {parlourName, ownerName, mobile, email, address, city, gstNumber, logoUrl} = req.body;
    const newSeller: Seller = {
      id: makeId('sel'),
      parlourName,
      ownerName,
      mobile,
      email,
      address,
      city: city || 'Chennai',
      gstNumber: gstNumber || 'PENDING-GST',
      registrationCode: makeId('TN-SAL'),
      commissionRate: db.settings.defaultCommissionRate,
      status: 'pending',
      joinedAt: nowIso(),
      rating: 4.5,
      logoUrl: logoUrl || IMG_SERUM,
    };
    db.sellers.unshift(newSeller);
    addNotification('admin', 'New Parlour Registration', `${parlourName} awaiting verification.`, 'account');
    addAudit(parlourName, 'seller', 'SELLER_REGISTER', `Submitted registration for ${parlourName}`);
    res.json({seller: newSeller, state: db});
  });

  app.patch('/api/sellers/:id/profile', (req, res) => {
    const seller = db.sellers.find((s) => s.id === req.params.id);
    if (!seller) return res.status(404).json({error: 'Seller not found'});
    const {parlourName, ownerName, mobile, email, address, city, gstNumber, logoUrl} = req.body;
    if (parlourName) seller.parlourName = parlourName;
    if (ownerName) seller.ownerName = ownerName;
    if (mobile) seller.mobile = mobile;
    if (email) seller.email = email;
    if (address) seller.address = address;
    if (city) seller.city = city;
    if (gstNumber) seller.gstNumber = gstNumber;
    if (typeof logoUrl === 'string') seller.logoUrl = logoUrl;
    addAudit(seller.parlourName, 'seller', 'UPDATE_SELLER_PROFILE', `Updated profile / logo for ${seller.parlourName}`);
    res.json({seller, state: db});
  });

  app.patch('/api/sellers/:id/status', (req, res) => {
    const seller = db.sellers.find((s) => s.id === req.params.id);
    if (!seller) return res.status(404).json({error: 'Seller not found'});
    const {status, commissionRate} = req.body;
    if (status) seller.status = status;
    if (typeof commissionRate === 'number') seller.commissionRate = commissionRate;
    addNotification('seller', `Account ${seller.status}`, `${seller.parlourName} status updated to ${seller.status}.`, 'account');
    addAudit('Super Admin', 'admin', 'SELLER_STATUS', `${seller.parlourName} -> ${seller.status}`);
    res.json({seller, state: db});
  });

  // Delivery partner registration, approval & withdrawal payouts
  app.post('/api/delivery-partners/register', (req, res) => {
    const {fullName, mobile, email, address, serviceName, partnerType, vehicleDetails, idProofRef, payoutAccount} = req.body;
    const partner: DeliveryPartner = {
      id: makeId('del'),
      fullName,
      mobile,
      email,
      address: address || 'Chennai',
      serviceName: serviceName || 'Independent Fleet',
      partnerType: partnerType || 'Independent Delivery Agent',
      vehicleDetails: vehicleDetails || 'Two-Wheeler',
      idProofRef: idProofRef || 'ID-SUBMITTED',
      status: 'pending',
      available: true,
      completedDeliveries: 0,
      totalEarnings: 0,
      availableBalance: 0,
      withdrawnAmount: 0,
      payoutAccount: payoutAccount || '',
      rating: 5.0,
    };
    db.deliveryPartners.unshift(partner);
    addNotification('admin', 'New Delivery Partner', `${fullName} (${partner.partnerType}) awaiting approval.`, 'account');
    addAudit(fullName, 'delivery', 'PARTNER_REGISTER', `Registered delivery partner ${fullName}`);
    res.json({partner, state: db});
  });

  app.post('/api/delivery-partners/:id/withdraw', (req, res) => {
    const partner = db.deliveryPartners.find((d) => d.id === req.params.id);
    if (!partner) return res.status(404).json({error: 'Partner not found'});
    const amount = Number(req.body.amount);
    const method = req.body.method === 'Bank Transfer' ? 'Bank Transfer' : 'UPI';
    const accountDetails = String(req.body.accountDetails || partner.payoutAccount || '').trim();
    if (!accountDetails) {
      return res.status(400).json({error: 'Enter a valid UPI ID or Bank Account number.'});
    }
    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({error: 'Minimum withdrawal amount is ₹100.'});
    }
    if (amount > partner.availableBalance) {
      return res.status(400).json({error: `Insufficient withdrawable balance (₹${partner.availableBalance}).`});
    }

    partner.availableBalance -= amount;
    partner.payoutAccount = accountDetails;

    const payout: DeliveryPayoutRequest = {
      id: makeId('PAY'),
      partnerId: partner.id,
      partnerName: partner.fullName,
      amount,
      method,
      accountDetails,
      status: 'Pending',
      referenceId: makeId('REQ'),
      requestedAt: nowIso(),
    };
    db.deliveryPayouts.unshift(payout);
    addNotification('admin', `Payout Request ${payout.id}`, `${partner.fullName} requested ₹${amount} via ${method}.`, 'payment');
    addAudit(partner.fullName, 'delivery', 'REQUEST_WITHDRAWAL', `Requested ₹${amount} payout (${payout.id})`);
    res.json({payout, state: db});
  });

  app.patch('/api/delivery-payouts/:id', (req, res) => {
    const payout = db.deliveryPayouts.find((p) => p.id === req.params.id);
    if (!payout) return res.status(404).json({error: 'Payout request not found'});
    if (payout.status !== 'Pending') {
      return res.status(400).json({error: 'Payout has already been processed.'});
    }
    const status = req.body.status === 'Rejected' ? 'Rejected' : 'Paid';
    const partner = db.deliveryPartners.find((d) => d.id === payout.partnerId);
    payout.status = status;
    payout.processedAt = nowIso();
    if (status === 'Paid') {
      payout.referenceId = `UTR${Math.floor(100000000 + Math.random() * 899999999)}`;
      if (partner) partner.withdrawnAmount += payout.amount;
    } else if (partner) {
      partner.availableBalance += payout.amount;
    }
    addNotification('delivery', `Payout ${payout.id}: ${status}`, `₹${payout.amount} (${payout.referenceId})`, 'payment');
    addAudit('Super Admin', 'admin', 'PROCESS_PAYOUT', `${payout.id} -> ${status} (₹${payout.amount})`);
    res.json({payout, state: db});
  });

  app.patch('/api/delivery-partners/:id/status', (req, res) => {
    const partner = db.deliveryPartners.find((d) => d.id === req.params.id);
    if (!partner) return res.status(404).json({error: 'Partner not found'});
    const {status, available} = req.body;
    if (status) partner.status = status;
    if (typeof available === 'boolean') partner.available = available;
    addAudit('Super Admin', 'admin', 'PARTNER_STATUS', `${partner.fullName} -> ${partner.status}`);
    res.json({partner, state: db});
  });

  // Return / Exchange / Refund workflow
  app.post('/api/returns', (req, res) => {
    const {orderId, productId, requestType, reason, proofImageUrl} = req.body;
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return res.status(404).json({error: 'Order not found'});
    const item = order.items.find((i) => i.productId === productId) || order.items[0];
    const ret: ReturnRequest = {
      id: makeId('RET'),
      orderId: order.id,
      customerId: order.customerId,
      customerName: order.customerName,
      sellerId: item.sellerId,
      productId: item.productId,
      productName: item.productName,
      requestType: requestType || 'Return',
      reason,
      proofImageUrl: proofImageUrl || item.imageUrl,
      status: 'Pending Review',
      refundAmount: item.lineTotal,
      refundStatus: 'Not Initiated',
      createdAt: nowIso(),
    };
    db.returns.unshift(ret);
    addNotification('seller', `New ${ret.requestType} Request (${ret.id})`, `${order.customerName} requested ${ret.requestType} for ${item.productName}.`, 'return');
    addNotification('admin', `New ${ret.requestType} Request (${ret.id})`, `Order ${order.id} · ₹${ret.refundAmount}`, 'return');
    addAudit(order.customerName, 'customer', 'REQUEST_RETURN', `${ret.id} for ${order.id}`);
    res.json({returnRequest: ret, state: db});
  });

  app.patch('/api/returns/:id', (req, res) => {
    const ret = db.returns.find((r) => r.id === req.params.id);
    if (!ret) return res.status(404).json({error: 'Return request not found'});
    const {status, refundStatus, pickupPartnerId, restock, actor, role} = req.body;
    if (status) ret.status = status;
    if (refundStatus) ret.refundStatus = refundStatus;
    if (pickupPartnerId) {
      const p = db.deliveryPartners.find((d) => d.id === pickupPartnerId);
      if (p) {
        ret.pickupPartnerId = p.id;
        ret.pickupPartnerName = p.fullName;
      }
    }
    if (restock) {
      const prod = db.products.find((p) => p.id === ret.productId);
      if (prod) {
        const prev = prod.stock;
        prod.stock += 1;
        db.inventoryTransactions.unshift({
          id: makeId('INV'),
          productId: prod.id,
          productName: prod.name,
          sellerId: prod.sellerId,
          type: 'return_restock',
          quantityChange: 1,
          previousStock: prev,
          newStock: prod.stock,
          note: `Restocked after inspection of ${ret.id}`,
          timestamp: nowIso(),
        });
      }
    }
    if (refundStatus === 'Completed') {
      const order = db.orders.find((o) => o.id === ret.orderId);
      if (order) order.paymentStatus = 'Refunded';
    }
    addNotification('customer', `${ret.requestType} ${ret.id}: ${ret.status}`, `Refund status: ${ret.refundStatus}`, 'return');
    addAudit(actor || 'Admin', role || 'admin', 'UPDATE_RETURN', `${ret.id} -> ${ret.status} / Refund: ${ret.refundStatus}`);
    res.json({returnRequest: ret, state: db});
  });

  // Coupons & Categories & Banners & Customer Moderation & Settings & Support
  app.post('/api/coupons', (req, res) => {
    const c: Coupon = {
      id: makeId('cpn'),
      code: String(req.body.code).toUpperCase(),
      type: req.body.type || 'percentage',
      value: Number(req.body.value) || 10,
      minOrderValue: Number(req.body.minOrderValue) || 500,
      expiryDate: req.body.expiryDate || '2027-06-30',
      usageLimit: Number(req.body.usageLimit) || 100,
      usedCount: 0,
      active: true,
    };
    db.coupons.unshift(c);
    addAudit('Super Admin', 'admin', 'CREATE_COUPON', `Created coupon ${c.code}`);
    res.json({coupon: c, state: db});
  });

  app.patch('/api/coupons/:id', (req, res) => {
    const c = db.coupons.find((cp) => cp.id === req.params.id);
    if (!c) return res.status(404).json({error: 'Coupon not found'});
    c.active = !c.active;
    res.json({coupon: c, state: db});
  });

  app.post('/api/categories', (req, res) => {
    const cat: Category = {
      id: makeId('cat'),
      name: req.body.name,
      subcategories: req.body.subcategories || ['Signature'],
      enabled: true,
    };
    db.categories.push(cat);
    addAudit('Super Admin', 'admin', 'ADD_CATEGORY', `Added category ${cat.name}`);
    res.json({category: cat, state: db});
  });

  app.patch('/api/categories/:id', (req, res) => {
    const cat = db.categories.find((c) => c.id === req.params.id);
    if (!cat) return res.status(404).json({error: 'Category not found'});
    cat.enabled = !cat.enabled;
    res.json({category: cat, state: db});
  });

  app.patch('/api/customers/:id/status', (req, res) => {
    const cus = db.customers.find((c) => c.id === req.params.id);
    if (!cus) return res.status(404).json({error: 'Customer not found'});
    cus.status = cus.status === 'active' ? 'blocked' : 'active';
    addAudit('Super Admin', 'admin', 'MODERATE_CUSTOMER', `${cus.name} -> ${cus.status}`);
    res.json({customer: cus, state: db});
  });

  app.post('/api/banners', (req, res) => {
    const banner: Banner = {
      id: makeId('ban'),
      title: req.body.title,
      subtitle: req.body.subtitle,
      ctaLabel: req.body.ctaLabel || 'Shop Now',
      imageUrl: IMG_HERO,
      active: true,
      displayPeriod: req.body.displayPeriod || 'Q1 2027',
    };
    db.banners.unshift(banner);
    res.json({banner, state: db});
  });

  app.patch('/api/banners/:id', (req, res) => {
    const banner = db.banners.find((b) => b.id === req.params.id);
    if (!banner) return res.status(404).json({error: 'Banner not found'});
    banner.active = !banner.active;
    res.json({banner, state: db});
  });

  app.post('/api/support', (req, res) => {
    const {customerId, customerName, subject, message, orderId} = req.body;
    const t: SupportTicket = {
      id: makeId('TKT'),
      customerId,
      customerName,
      subject,
      message,
      orderId,
      status: 'Open',
      createdAt: nowIso(),
    };
    db.supportTickets.unshift(t);
    addNotification('admin', `Support Ticket ${t.id}`, `${customerName}: ${subject}`, 'account');
    res.json({ticket: t, state: db});
  });

  app.patch('/api/support/:id', (req, res) => {
    const t = db.supportTickets.find((tk) => tk.id === req.params.id);
    if (!t) return res.status(404).json({error: 'Ticket not found'});
    t.status = req.body.status || 'Resolved';
    res.json({ticket: t, state: db});
  });

  app.patch('/api/settings', (req, res) => {
    db.settings = {...db.settings, ...req.body};
    addAudit('Super Admin', 'admin', 'UPDATE_SETTINGS', 'Updated platform configuration');
    res.json({settings: db.settings, state: db});
  });

  app.post('/api/notifications/read', (req, res) => {
    const {role} = req.body as {role: PortalRole};
    db.notifications.forEach((n) => {
      if (n.recipientRole === role) n.read = true;
    });
    res.json({state: db});
  });

  // Vite dev middleware vs static production serve
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  const host = '0.0.0.0';

  app.listen(port, host, () => {
    console.log(`Velvet & Bloom API listening on ${host}:${port}`);
    console.log(`Allowed CORS origins: ${allowedOrigins.join(', ')}`);
  });
}

startServer();
