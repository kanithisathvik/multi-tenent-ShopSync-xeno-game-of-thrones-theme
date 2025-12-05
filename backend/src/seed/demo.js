const { models } = require('../config/database');
const bcrypt = require('bcrypt');

// Creates a demo tenant, user and fake customers/products/orders
async function runDemoSeed() {
  const { Tenant, User, Customer, Product, Order } = models;

  // Upsert tenant
  const [tenant] = await Tenant.findOrCreate({
    where: { storeDomain: 'winterfell.myshopify.com' },
    defaults: {
      name: 'Winterfell Outfitters',
      storeDomain: 'winterfell.myshopify.com',
      accessToken: 'stark_demo_token',
      timezone: 'UTC'
    }
  });

  // Upsert user
  const email = 'eddard@stark.test';
  const passwordHash = await bcrypt.hash('winteriscoming', 10);
  const [user] = await User.findOrCreate({
    where: { tenantId: tenant.id, email },
    defaults: { tenantId: tenant.id, email, passwordHash, role: 'admin' }
  });

  // Seed customers
  const demoCustomers = [
    { email: 'jon@snow.com', firstName: 'Jon', lastName: 'Snow' },
    { email: 'sansa@stark.com', firstName: 'Sansa', lastName: 'Stark' },
    { email: 'arya@stark.com', firstName: 'Arya', lastName: 'Stark' },
    { email: 'bran@stark.com', firstName: 'Bran', lastName: 'Stark' },
    { email: 'tyrion@lannister.com', firstName: 'Tyrion', lastName: 'Lannister' },
    { email: 'daenerys@targaryen.com', firstName: 'Daenerys', lastName: 'Targaryen' },
    { email: 'cersei@lannister.com', firstName: 'Cersei', lastName: 'Lannister' },
    { email: 'jaime@lannister.com', firstName: 'Jaime', lastName: 'Lannister' },
    { email: 'samwell@tarly.com', firstName: 'Samwell', lastName: 'Tarly' },
    { email: 'brienne@tarth.com', firstName: 'Brienne', lastName: 'of Tarth' }
  ];
  const customerIds = [];
  for (let i = 0; i < demoCustomers.length; i++) {
    const c = demoCustomers[i];
    const [cust] = await Customer.findOrCreate({
      where: { tenantId: tenant.id, email: c.email },
      defaults: {
        shopifyId: String(1000 + i),
        firstName: c.firstName,
        lastName: c.lastName,
        raw: { email: c.email }
      }
    });
    customerIds.push(cust.id);
  }

  // Seed products
  const demoProducts = [
    { title: 'Valyrian Steel Dagger', sku: 'VS-DAGGER-001', price: 5000.00 },
    { title: 'Northman Fur Cloak', sku: 'CLOAK-FUR-002', price: 150.00 },
    { title: 'Direwolf Sigil Pin', sku: 'PIN-STARK-003', price: 25.00 },
    { title: 'Dragonglass Arrowheads (Set of 10)', sku: 'DG-ARROW-004', price: 45.00 },
    { title: 'Winterfell Wool Scarf', sku: 'SCARF-WOOL-005', price: 35.00 },
    { title: 'Iron Throne Replica (Mini)', sku: 'THRONE-MINI-006', price: 120.00 },
    { title: 'Hand of the King Pin', sku: 'PIN-HAND-007', price: 80.00 },
    { title: 'Longclaw Replica Sword', sku: 'SWORD-LONGCLAW-008', price: 350.00 },
    { title: 'Needle Replica Sword', sku: 'SWORD-NEEDLE-009', price: 280.00 },
    { title: 'Wildling Bow', sku: 'BOW-WILD-010', price: 90.00 },
    { title: 'Maester Chain Links', sku: 'CHAIN-MAESTER-011', price: 200.00 },
    { title: 'Night\'s Watch Black Dye', sku: 'DYE-BLACK-012', price: 10.00 },
    { title: 'Dragon Egg (Replica)', sku: 'EGG-DRAGON-013', price: 1500.00 },
    { title: 'Targaryen Banner', sku: 'BANNER-TARG-014', price: 45.00 },
    { title: 'Dothraki Arakh', sku: 'ARAKH-015', price: 320.00 },
    { title: 'Unsullied Helmet', sku: 'HELM-UNSULLIED-016', price: 400.00 },
    { title: 'Golden Hand Replica', sku: 'HAND-GOLD-017', price: 800.00 },
    { title: 'Faceless Man Coin', sku: 'COIN-FACELESS-018', price: 5.00 },
    { title: 'Horn of Winter', sku: 'HORN-WINTER-019', price: 1200.00 }
  ];

  const productIds = [];
  for (let i = 0; i < demoProducts.length; i++) {
    const p = demoProducts[i];
    const [prod] = await Product.findOrCreate({
      where: { tenantId: tenant.id, sku: p.sku },
      defaults: {
        shopifyId: String(5000 + i),
        title: p.title,
        price: p.price,
        raw: { description: 'Winter is coming.' }
      }
    });
    productIds.push(prod.id);
  }

  // Seed orders (generate 300 orders)
  const count = await Order.count({ where: { tenantId: tenant.id } });
  if (count < 300) {
    console.log("Seeding 300 demo orders...");
    const now = new Date();
    for (let i = 0; i < 300; i++) {
      // Random date in last 90 days
      const daysAgo = Math.floor(Math.random() * 90);
      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      // Random customer
      const custId = customerIds[Math.floor(Math.random() * customerIds.length)];
      
      // Random total
      const total = (Math.random() * 300 + 20).toFixed(2);

      await Order.create({
        tenantId: tenant.id,
        shopifyId: String(10000 + i),
        orderNumber: 1000 + i,
        customerId: custId,
        totalPrice: total,
        currency: 'USD',
        processedAt: date,
        createdAtShopify: date, // Ensure this is set for analytics
        raw: {}
      });
    }
  }

  console.log("Demo seed complete for Winterfell Outfitters.");
}

module.exports = { runDemoSeed };
