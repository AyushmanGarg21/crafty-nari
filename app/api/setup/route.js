import { NextResponse } from 'next/server';
import prisma from '../../../lib/db.js';

export async function GET() {
  try {
    // 1. Initialize Site Settings if not present
    const settingsCount = await prisma.settings.count();
    let siteSettings;
    if (settingsCount === 0) {
      siteSettings = await prisma.settings.create({
        data: {
          id: 'global_settings',
          whatsappPhone: '+919876543210',
          supportEmail: 'contact@craftynari.com',
          contactPhone: '+919876543210',
          instagramUrl: 'https://www.instagram.com/crafty_nari_/',
          facebookUrl: 'https://facebook.com/crafty_nari',
          shopAddress: 'Crafty Nari Art Studio, Mumbai, Maharashtra, India'
        }
      });
    }

    // 2. Initialize Banners if not present
    const bannersCount = await prisma.banner.count();
    if (bannersCount === 0) {
      await prisma.banner.createMany({
        data: [
          {
            desktopImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1200&auto=format&fit=crop',
            mobileImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop',
            title: 'Eternalize Your Special Day',
            subtitle: 'Premium Handmade Resin Flower Frames & Preservation',
            linkUrl: '/catalog',
            order: 0
          },
          {
            desktopImageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=1200&auto=format&fit=crop',
            mobileImageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=600&auto=format&fit=crop',
            title: 'Flowers That Never Fade',
            subtitle: 'Exquisite Crochet Bouquets & Woolen Gift Bouquets',
            linkUrl: '/catalog',
            order: 1
          }
        ]
      });
    }

    // 3. Initialize Categories
    const categoriesCount = await prisma.category.count();
    let resinCat, flowerCat, clipCat, giftCat;
    if (categoriesCount === 0) {
      resinCat = await prisma.category.create({
        data: {
          name: 'Resin Frames',
          description: 'Customized resin flower preservation frames, clocks, and keepsakes.',
          imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=300&auto=format&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1200&auto=format&fit=crop'
        }
      });
      flowerCat = await prisma.category.create({
        data: {
          name: 'Handmade Flowers',
          description: 'Gorgeous hand-knitted crochet flower bouquets and flower pots.',
          imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=300&auto=format&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=1200&auto=format&fit=crop'
        }
      });
      clipCat = await prisma.category.create({
        data: {
          name: 'Hair Clips',
          description: 'Aesthetic resin and pearl hair clips for daily styling.',
          imageUrl: 'https://images.unsplash.com/photo-1606131731446-5568d87113aa?q=80&w=300&auto=format&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1606131731446-5568d87113aa?q=80&w=1200&auto=format&fit=crop'
        }
      });
      giftCat = await prisma.category.create({
        data: {
          name: 'Gift Items',
          description: 'Thoughtful customized keychains, coasters, and handmade boxes.',
          imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=300&auto=format&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop'
        }
      });
    } else {
      // Find existing categories to link products
      resinCat = await prisma.category.findUnique({ where: { name: 'Resin Frames' } });
      flowerCat = await prisma.category.findUnique({ where: { name: 'Handmade Flowers' } });
      clipCat = await prisma.category.findUnique({ where: { name: 'Hair Clips' } });
      giftCat = await prisma.category.findUnique({ where: { name: 'Gift Items' } });
    }

    // 4. Initialize Products if not present
    const productsCount = await prisma.product.count();
    if (productsCount === 0 && resinCat && flowerCat && clipCat && giftCat) {
      await prisma.product.createMany({
        data: [
          {
            categoryId: resinCat.id,
            name: 'Varmala Preservation Resin Frame',
            price: 2499,
            description: 'Eternalize your wedding memories with this gorgeous 10-inch circular resin frame. We embed your dried wedding varmala flowers along with your custom text details (initials, wedding date). Process takes 7-10 days.',
            images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop'],
            stockRemaining: 5,
            size: '10 Inches Diameter',
            weight: '1.2 kg',
            isFeatured: true
          },
          {
            categoryId: flowerCat.id,
            name: 'Eternal Crochet Pink Rose Bouquet',
            price: 899,
            description: 'Beautifully hand-crocheted woolen rose bouquet in delicate pink and white. A forever gift for anniversaries or birthdays that stays fresh eternally without any maintenance.',
            images: ['https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=600&auto=format&fit=crop'],
            stockRemaining: 15,
            size: 'Medium (Pack of 5 flowers)',
            weight: '250g',
            isFeatured: true
          },
          {
            categoryId: clipCat.id,
            name: 'Aesthetic Pearl & Gold Flake Clip Set',
            price: 199,
            description: 'Pack of 2 resin hair clips embedded with premium flakes and gold leaf foil. Standard clip length that fits comfortably and securely. Handmade with high quality, crystal clear epoxy resin.',
            images: ['https://images.unsplash.com/photo-1606131731446-5568d87113aa?q=80&w=600&auto=format&fit=crop'],
            stockRemaining: 30,
            size: 'Pack of 2 (3 inches)',
            weight: '15g',
            isFeatured: false
          },
          {
            categoryId: giftCat.id,
            name: 'Handcrafted Floral Coasters (Set of 4)',
            price: 499,
            description: 'Heat resistant square resin coasters with real embedded pink rose petals and elegant gold foil borders. Add a touch of artistic handcraft to your dining table. Set of 4 coasters.',
            images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600&auto=format&fit=crop'],
            stockRemaining: 8,
            size: '4 x 4 Inches (4 Pieces)',
            weight: '350g',
            isFeatured: true
          }
        ]
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Database initialized successfully! Pre-populated banners, categories, global settings, and starter products.'
    });

  } catch (error) {
    console.error('[Setup GET Error] Failed to seed database:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
