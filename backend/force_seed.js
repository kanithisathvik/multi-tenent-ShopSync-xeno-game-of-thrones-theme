process.env.USE_SQLITE = '1'; // Force SQLite for this script
const { models, sequelize } = require('./src/config/database');
const { Tenant, User, Customer, Product, Order } = models;

async function forceSeed() {
  try {
    await sequelize.sync(); // Ensure tables exist

    console.log("Finding or creating tenant...");
    const [tenant] = await Tenant.findOrCreate({
      where: { id: 1 }, // Force ID 1 for simplicity with frontend default
      defaults: {
        name: 'Winterfell Outfitters',
        storeDomain: 'winterfell.myshopify.com',
        accessToken: 'stark_demo_token',
        timezone: 'UTC'
      }
    });
    console.log(`Using Tenant ID: ${tenant.id}`);

    // Products
    const demoProducts = [
      { title: 'Valyrian Steel Dagger', sku: 'VS-DAGGER-001', price: 5000.00 },
      { title: 'Northman Fur Cloak', sku: 'CLOAK-FUR-002', price: 150.00 },
      { title: 'Direwolf Sigil Pin', sku: 'PIN-STARK-003', price: 25.00 },
      { title: 'Dragonglass Arrowheads', sku: 'DG-ARROW-004', price: 45.00 },
      { title: 'Winterfell Wool Scarf', sku: 'SCARF-WOOL-005', price: 35.00 },
      { title: 'Iron Throne Replica', sku: 'THRONE-MINI-006', price: 120.00 },
      { title: 'Hand of the King Pin', sku: 'PIN-HAND-007', price: 80.00 },
      { title: 'Longclaw Replica', sku: 'SWORD-LONGCLAW-008', price: 350.00 },
      { title: 'Needle Replica', sku: 'SWORD-NEEDLE-009', price: 280.00 },
      { title: 'Wildling Bow', sku: 'BOW-WILD-010', price: 90.00 },
      { title: 'Dragon Egg (Replica)', sku: 'EGG-DRAGON-013', price: 1500.00 },
      { title: 'Targaryen Banner', sku: 'BANNER-TARG-014', price: 45.00 }
    ];

    console.log("Seeding products...");
    for (let i = 0; i < demoProducts.length; i++) {
      const p = demoProducts[i];
      await Product.findOrCreate({
        where: { tenantId: tenant.id, sku: p.sku },
        defaults: {
          shopifyId: String(5000 + i),
          title: p.title,
          price: p.price,
          raw: { description: 'Winter is coming.' }
        }
      });
    }

    // Customers
    console.log("Seeding customers...");
    const customers = [];
    for(let i=0; i<10; i++) {
      const [c] = await Customer.findOrCreate({
        where: { tenantId: tenant.id, email: `user${i}@winterfell.test` },
        defaults: {
          shopifyId: String(2000+i),
          firstName: `User${i}`,
          lastName: 'Stark',
          raw: {}
        }
      });
      customers.push(c);
    }

    // Orders
    const orderCount = await Order.count({ where: { tenantId: tenant.id } });
    if (orderCount < 50) {
      console.log("Seeding orders...");
      const now = new Date();
      for (let i = 0; i < 50; i++) {
        const daysAgo = Math.floor(Math.random() * 30);
        const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        const cust = customers[Math.floor(Math.random() * customers.length)];
        
        await Order.create({
          tenantId: tenant.id,
          shopifyId: String(30000 + i),
          orderNumber: 1000 + i,
          customerId: cust.id,
          totalPrice: (Math.random() * 200 + 20).toFixed(2),
          currency: 'USD',
          processedAt: date,
          createdAtShopify: date,
          raw: {}
        });
      }
    }

    console.log("Force seed complete.");

  } catch (e) {
    console.error(e);
  } finally {
    await sequelize.close();
  }
}

forceSeed();
