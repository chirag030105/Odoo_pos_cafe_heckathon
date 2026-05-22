import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import Table from './models/Table.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Table.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@odooposcafe.com',
      password: 'admin123',
      role: 'admin',
      phone: '+919313568334',
      country: 'IN'
    });
    console.log('👤 Admin user created');

    // Create products with item codes, images, variants, and add-ons
    const products = [
      {
        itemCode: 'PIZ001',
        name: 'Margherita Pizza',
        category: 'Pizza',
        basePrice: 299,
        description: 'Classic tomato and mozzarella',
        image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
        preparationTime: 15,
        isAvailable: true,
        variants: [
          { name: 'Small', price: 299 },
          { name: 'Medium', price: 449 },
          { name: 'Large', price: 599 }
        ],
        addons: [
          { name: 'Extra Cheese', price: 50 },
          { name: 'Olives', price: 40 }
        ]
      },
      {
        itemCode: 'PIZ002',
        name: 'Pepperoni Pizza',
        category: 'Pizza',
        basePrice: 349,
        description: 'Loaded with pepperoni',
        image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400',
        preparationTime: 15,
        isAvailable: true,
        variants: [
          { name: 'Small', price: 349 },
          { name: 'Medium', price: 499 },
          { name: 'Large', price: 649 }
        ],
        addons: [
          { name: 'Extra Cheese', price: 50 },
          { name: 'Extra Pepperoni', price: 80 }
        ]
      },
      {
        itemCode: 'PIZ003',
        name: 'Veggie Pizza',
        category: 'Pizza',
        basePrice: 329,
        description: 'Fresh vegetables',
        image: 'https://images.unsplash.com/photo-1511689660979-10d2b1aada49?w=400',
        preparationTime: 15,
        isAvailable: true,
        variants: [
          { name: 'Small', price: 329 },
          { name: 'Medium', price: 479 },
          { name: 'Large', price: 629 }
        ],
        addons: [
          { name: 'Extra Cheese', price: 50 },
          { name: 'Mushrooms', price: 60 }
        ]
      },
      {
        itemCode: 'BUR001',
        name: 'Classic Burger',
        category: 'Burger',
        basePrice: 199,
        description: 'Beef patty with cheese',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
        preparationTime: 10,
        isAvailable: true,
        variants: [
          { name: 'Single', price: 199 },
          { name: 'Double', price: 299 }
        ],
        addons: [
          { name: 'Extra Cheese', price: 30 },
          { name: 'Bacon', price: 50 }
        ]
      },
      {
        itemCode: 'BUR002',
        name: 'Chicken Burger',
        category: 'Burger',
        basePrice: 179,
        description: 'Grilled chicken breast',
        image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400',
        preparationTime: 10,
        isAvailable: true,
        variants: [
          { name: 'Single', price: 179 },
          { name: 'Double', price: 279 }
        ],
        addons: [
          { name: 'Extra Cheese', price: 30 },
          { name: 'Spicy Mayo', price: 20 }
        ]
      },
      {
        itemCode: 'BUR003',
        name: 'Veggie Burger',
        category: 'Burger',
        basePrice: 159,
        description: 'Plant-based patty',
        image: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400',
        preparationTime: 10,
        isAvailable: true,
        variants: [
          { name: 'Single', price: 159 },
          { name: 'Double', price: 249 }
        ],
        addons: [
          { name: 'Extra Cheese', price: 30 },
          { name: 'Avocado', price: 60 }
        ]
      },
      {
        itemCode: 'COF001',
        name: 'Cappuccino',
        category: 'Coffee',
        basePrice: 149,
        description: 'Espresso with steamed milk',
        image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400',
        preparationTime: 5,
        isAvailable: true,
        variants: [
          { name: 'Small', price: 149 },
          { name: 'Large', price: 199 }
        ],
        addons: [
          { name: 'Extra Shot', price: 40 },
          { name: 'Vanilla Syrup', price: 30 }
        ]
      },
      {
        itemCode: 'COF002',
        name: 'Latte',
        category: 'Coffee',
        basePrice: 149,
        description: 'Smooth and creamy',
        image: 'https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=400',
        preparationTime: 5,
        isAvailable: true,
        variants: [
          { name: 'Small', price: 149 },
          { name: 'Large', price: 199 }
        ],
        addons: [
          { name: 'Extra Shot', price: 40 },
          { name: 'Caramel Syrup', price: 30 }
        ]
      },
      {
        itemCode: 'COF003',
        name: 'Cold Coffee',
        category: 'Coffee',
        basePrice: 179,
        description: 'Iced coffee with milk',
        image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400',
        preparationTime: 5,
        isAvailable: true,
        variants: [
          { name: 'Small', price: 179 },
          { name: 'Large', price: 229 }
        ],
        addons: [
          { name: 'Extra Shot', price: 40 },
          { name: 'Whipped Cream', price: 30 }
        ]
      },
      {
        itemCode: 'PAS001',
        name: 'Pasta Alfredo',
        category: 'Pasta',
        basePrice: 249,
        description: 'Creamy white sauce pasta',
        image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
        preparationTime: 12,
        isAvailable: true,
        variants: [],
        addons: [
          { name: 'Extra Cheese', price: 40 },
          { name: 'Grilled Chicken', price: 80 }
        ]
      },
      {
        itemCode: 'PAS002',
        name: 'Pasta Arrabbiata',
        category: 'Pasta',
        basePrice: 229,
        description: 'Spicy red sauce pasta',
        image: 'https://images.unsplash.com/photo-1611270629569-8b357cb88da9?w=400',
        preparationTime: 12,
        isAvailable: true,
        variants: [],
        addons: [
          { name: 'Extra Cheese', price: 40 },
          { name: 'Olives', price: 40 }
        ]
      },
      {
        itemCode: 'SNK001',
        name: 'French Fries',
        category: 'Snacks',
        basePrice: 99,
        description: 'Crispy golden fries',
        image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
        preparationTime: 8,
        isAvailable: true,
        variants: [
          { name: 'Regular', price: 99 },
          { name: 'Large', price: 149 }
        ],
        addons: [
          { name: 'Cheese Dip', price: 30 },
          { name: 'Peri Peri', price: 20 }
        ]
      },
      {
        itemCode: 'SNK002',
        name: 'Veg Sandwich',
        category: 'Snacks',
        basePrice: 129,
        description: 'Grilled vegetable sandwich',
        image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400',
        preparationTime: 8,
        isAvailable: true,
        variants: [],
        addons: [
          { name: 'Extra Cheese', price: 30 },
          { name: 'Mayo', price: 20 }
        ]
      },
      {
        itemCode: 'WAT001',
        name: 'Mineral Water',
        category: 'Water',
        basePrice: 20,
        description: 'Still water',
        image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400',
        preparationTime: 1,
        isAvailable: true,
        variants: [],
        addons: []
      },
      {
        itemCode: 'WAT002',
        name: 'Sparkling Water',
        category: 'Water',
        basePrice: 40,
        description: 'Carbonated water',
        image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400',
        preparationTime: 1,
        isAvailable: true,
        variants: [],
        addons: []
      }
    ];

    await Product.insertMany(products);
    console.log('🍕 Products created');

    // Create tables with QR codes
    const tables = [];
    const baseUrl = 'http://localhost:5173/customer-order';
    
    for (let i = 1; i <= 12; i++) {
      const qrCode = `QR-TABLE-${String(i).padStart(3, '0')}`;
      tables.push({
        number: i,
        name: `Table ${i}`,
        qrCode: qrCode,
        capacity: i % 3 === 0 ? 6 : 4,
        status: 'available',
        activeOrders: []
      });
    }

    await Table.insertMany(tables);
    console.log('🪑 Tables created with QR codes');

    console.log('\n✅ Seed data created successfully!');
    console.log('\n📧 Login credentials:');
    console.log('Email: admin@odooposcafe.com');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
