export const initialProducts = [
  {
    id: 'elec-laptop-01',
    name: 'AeroBook Pro 16" M4',
    brand: 'AeroTech',
    category: 'Laptops',
    price: 1899.0,
    originalPrice: 2099.0,
    rating: 4.9,
    reviewsCount: 142,
    stock: 18,
    featured: true,
    badge: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    description:
      'Ultra-thin aluminum workstation with 16-inch Liquid Retina XDR display, 24GB unified memory, and 1TB NVMe SSD for creators and engineers.',
    specs: {
      Processor: '12-Core Silicon M4 Pro',
      Memory: '24GB Unified RAM',
      Storage: '1TB PCIe Gen4 SSD',
      Display: '16.2" 120Hz Mini-LED',
      Battery: 'Up to 20 hours'
    }
  },
  {
    id: 'elec-phone-01',
    name: 'NovaPhone 16 Ultra 5G',
    brand: 'NovaMobile',
    category: 'Smartphones',
    price: 1199.0,
    originalPrice: 1299.0,
    rating: 4.8,
    reviewsCount: 218,
    stock: 32,
    featured: true,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    description:
      'Flagship titanium smartphone featuring a 200MP periscope camera system, 120Hz LTPO AMOLED display, and all-day 5500mAh fast-charge battery.',
    specs: {
      Display: '6.8" QHD+ LTPO AMOLED',
      Camera: '200MP + 48MP + 12MP',
      Storage: '512GB UFS 4.0',
      Connectivity: '5G, Wi-Fi 7, USB-C',
      Battery: '5500mAh (65W Fast Charge)'
    }
  },
  {
    id: 'elec-audio-01',
    name: 'Pulse ANC Studio Headphones',
    brand: 'SoundCore Labs',
    category: 'Audio',
    price: 349.0,
    originalPrice: 399.0,
    rating: 4.7,
    reviewsCount: 96,
    stock: 45,
    featured: true,
    badge: 'Top Rated',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    description:
      'Adaptive hybrid active noise-canceling over-ear headphones with 40mm beryllium drivers, spatial audio, and 45-hour battery life.',
    specs: {
      Drivers: '40mm Beryllium Dynamic',
      ANC: 'Adaptive Hybrid (-45dB)',
      Battery: '45 hrs (ANC on)',
      Codec: 'LDAC, AAC, aptX HD',
      Weight: '254g'
    }
  },
  {
    id: 'elec-monitor-01',
    name: 'VisionCurve 34" OLED Ultrawide',
    brand: 'DisplayForge',
    category: 'Monitors',
    price: 899.0,
    originalPrice: 1049.0,
    rating: 4.8,
    reviewsCount: 64,
    stock: 11,
    featured: true,
    badge: 'Save $150',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    description:
      'Curved 34-inch QD-OLED monitor with 3440x1440 resolution, 175Hz refresh rate, 0.03ms response time, and 90W USB-C power delivery.',
    specs: {
      Panel: '34" QD-OLED (1800R)',
      Resolution: '3440 x 1440 (UWQHD)',
      Refresh: '175Hz / 0.03ms GTG',
      Ports: 'HDMI 2.1, DP 1.4, USB-C 90W',
      Color: '99.3% DCI-P3'
    }
  },
  {
    id: 'elec-tablet-01',
    name: 'SlatePad Air 11" OLED',
    brand: 'AeroTech',
    category: 'Tablets',
    price: 649.0,
    originalPrice: 699.0,
    rating: 4.6,
    reviewsCount: 53,
    stock: 24,
    featured: false,
    badge: '',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80',
    description:
      'Featherweight creative tablet with stylus support, 120Hz OLED canvas, and desktop-class multitasking.',
    specs: {
      Display: '11" 120Hz Tandem OLED',
      Storage: '256GB',
      Memory: '12GB RAM',
      Connectivity: 'Wi-Fi 6E, Bluetooth 5.3',
      Weight: '445g'
    }
  },
  {
    id: 'elec-watch-01',
    name: 'ChronoFit Pro Titanium Watch',
    brand: 'NovaMobile',
    category: 'Wearables',
    price: 429.0,
    originalPrice: 479.0,
    rating: 4.7,
    reviewsCount: 81,
    stock: 27,
    featured: false,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    description:
      'Sapphire-glass smartwatch with dual-frequency GPS, ECG & blood oxygen sensors, and 7-day battery endurance.',
    specs: {
      Case: '45mm Grade-5 Titanium',
      Display: 'Sapphire AMOLED 2000 nits',
      Waterproof: '100m / EN13319',
      Battery: 'Up to 7 days',
      Sensors: 'ECG, SpO2, Skin Temp'
    }
  },
  {
    id: 'elec-acc-01',
    name: 'KeyCraft 75% Mechanical Keyboard',
    brand: 'KeyCraft',
    category: 'Accessories',
    price: 169.0,
    originalPrice: 199.0,
    rating: 4.9,
    reviewsCount: 119,
    stock: 40,
    featured: false,
    badge: 'Hot',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    description:
      'Gasket-mounted wireless mechanical keyboard with CNC aluminum frame, hot-swappable tactile switches, and PBT keycaps.',
    specs: {
      Layout: '75% Compact (84 Keys)',
      Switches: 'Hot-Swappable Tactile',
      Connection: '2.4GHz / Bluetooth / USB-C',
      Battery: '4000mAh',
      Chassis: 'CNC Anodized Aluminum'
    }
  },
  {
    id: 'elec-cam-01',
    name: 'Lumina X1 Mirrorless Camera',
    brand: 'Lumina Optics',
    category: 'Cameras',
    price: 1549.0,
    originalPrice: 1699.0,
    rating: 4.8,
    reviewsCount: 47,
    stock: 9,
    featured: true,
    badge: 'Pro Choice',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    description:
      'Full-frame 33MP mirrorless camera with 4K 120fps 10-bit video, 5-axis in-body stabilization, and AI subject tracking.',
    specs: {
      Sensor: '33MP Full-Frame Exmor',
      Video: '4K 120fps 10-bit 4:2:2',
      Stabilization: '5-Axis IBIS (7 stops)',
      Autofocus: '759-point Phase Detection',
      CardSlots: 'Dual CFexpress / SD UHS-II'
    }
  }
];

export const initialOrders = [
  {
    id: 'ORD-1001',
    customerName: 'Alex Rivera',
    customerEmail: 'alex.rivera@example.com',
    shippingAddress: '742 Evergreen Terrace, Austin, TX 78701',
    items: [
      {
        productId: 'elec-audio-01',
        name: 'Pulse ANC Studio Headphones',
        price: 349.0,
        quantity: 1
      }
    ],
    subtotal: 349.0,
    shipping: 0,
    total: 349.0,
    status: 'Delivered',
    createdAt: '2026-12-01T14:20:00.000Z'
  }
];
