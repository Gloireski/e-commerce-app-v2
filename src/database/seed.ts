import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from '../app.module';
import { Product } from '../products/entities/product.entity';

const products: Partial<Product>[] = [
  {
    name: 'MacBook Pro 14" M2',
    description:
      'Refurbished MacBook Pro with M2 chip, 16GB RAM, 512GB SSD. Battery health verified above 90%, no visible scratches on the case or screen. Includes original charger.',
    price: 1499.99,
    image: 'https://picsum.photos/seed/macbook-pro-m2/600/400',
    specs: {
      condition: 'like new',
      brand: 'Apple',
      chip: 'M2',
      ram: '16GB',
      storage: '512GB',
      batteryHealth: '92%',
      warranty: '12 months',
    },
  },
  {
    name: 'iPhone 13 128GB',
    description:
      'Unlocked iPhone 13, 128GB storage. Screen and body graded good condition with light wear consistent with use. Battery health at 88%, fully functional Face ID.',
    price: 449.99,
    image: 'https://picsum.photos/seed/iphone-13/600/400',
    specs: {
      condition: 'good',
      brand: 'Apple',
      storage: '128GB',
      color: 'Midnight',
      batteryHealth: '88%',
      warranty: '6 months',
    },
  },
  {
    name: 'Samsung Galaxy S22',
    description:
      'Refurbished Galaxy S22, 256GB, unlocked for all carriers. Minor scuffs on the frame, screen in excellent condition. Comes with a 6-month warranty.',
    price: 399.99,
    image: 'https://picsum.photos/seed/galaxy-s22/600/400',
    specs: {
      condition: 'fair',
      brand: 'Samsung',
      storage: '256GB',
      color: 'Phantom Black',
      warranty: '6 months',
    },
  },
  {
    name: 'iPad Air 5th Gen',
    description:
      'iPad Air with M1 chip, 64GB, Wi-Fi only. Like-new condition with original box and accessories included. Screen has no visible marks.',
    price: 499.99,
    image: 'https://picsum.photos/seed/ipad-air/600/400',
    specs: {
      condition: 'like new',
      brand: 'Apple',
      chip: 'M1',
      storage: '64GB',
      warranty: '12 months',
    },
  },
  {
    name: 'Sony WH-1000XM4',
    description:
      'Refurbished noise-cancelling headphones, tested for full functionality including ANC and touch controls. Ear cushions replaced. Excellent condition.',
    price: 179.99,
    image: 'https://picsum.photos/seed/sony-wh1000xm4/600/400',
    specs: {
      condition: 'like new',
      brand: 'Sony',
      color: 'Black',
      warranty: '6 months',
    },
  },
  {
    name: 'Dell XPS 13',
    description:
      'Dell XPS 13 laptop, Intel i7, 16GB RAM, 512GB SSD. Some light wear on the palm rest, screen and keyboard in great shape. Fully wiped and reinstalled OS.',
    price: 899.99,
    image: 'https://picsum.photos/seed/dell-xps-13/600/400',
    specs: {
      condition: 'good',
      brand: 'Dell',
      cpu: 'Intel i7',
      ram: '16GB',
      storage: '512GB',
      warranty: '12 months',
    },
  },
  {
    name: 'Nintendo Switch OLED',
    description:
      'Refurbished Switch OLED model, joy-cons tested for drift and recalibrated. Screen protector applied, dock included. Minor shelf wear on the console.',
    price: 249.99,
    image: 'https://picsum.photos/seed/switch-oled/600/400',
    specs: {
      condition: 'good',
      brand: 'Nintendo',
      storage: '64GB',
      warranty: '6 months',
    },
  },
  {
    name: 'Apple Watch SE',
    description:
      'Apple Watch SE, GPS, 40mm case. Battery health verified, screen free of scratches. Includes a new sport band.',
    price: 199.99,
    image: 'https://picsum.photos/seed/apple-watch-se/600/400',
    specs: {
      condition: 'like new',
      brand: 'Apple',
      caseSize: '40mm',
      warranty: '6 months',
    },
  },
];

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const productRepository = app.get<Repository<Product>>(getRepositoryToken(Product));

  let created = 0;
  let skipped = 0;

  for (const product of products) {
    const existing = await productRepository.findOne({ where: { name: product.name } });
    if (existing) {
      skipped++;
      continue;
    }
    await productRepository.save(product);
    created++;
  }

  console.log(`Seed complete: ${created} created, ${skipped} skipped (already existed).`);
  await app.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});