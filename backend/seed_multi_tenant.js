process.env.USE_SQLITE = '1';
const { models, sequelize } = require('./src/config/database');
const { Tenant, User, Customer, Product, Order } = models;

const tenantsData = [
  {
    id: 1,
    name: 'Winterfell Outfitters',
    domain: 'winterfell.myshopify.com',
    products: [
      { title: 'Valyrian Steel Dagger', sku: 'VS-DAGGER-001', price: 5000.00 },
      { title: 'Northman Fur Cloak', sku: 'CLOAK-FUR-002', price: 150.00 },
      { title: 'Direwolf Sigil Pin', sku: 'PIN-STARK-003', price: 25.00 },
      { title: 'Winterfell Wool Scarf', sku: 'SCARF-WOOL-005', price: 35.00 },
      { title: 'Iron Throne Replica', sku: 'THRONE-MINI-006', price: 120.00 },
      { title: 'Needle Replica', sku: 'SWORD-NEEDLE-009', price: 280.00 },
      { title: 'Ice (Greatsword)', sku: 'SWORD-ICE-010', price: 1200.00 },
      { title: 'Weirwood Bow', sku: 'BOW-WEIR-011', price: 450.00 }
    ],
    customers: [
      { first: 'Jon', last: 'Snow', email: 'jon@snow.com', city: 'Castle Black' },
      { first: 'Sansa', last: 'Stark', email: 'sansa@winterfell.com', city: 'Winterfell' },
      { first: 'Arya', last: 'Stark', email: 'arya@nowhere.com', city: 'Braavos' },
      { first: 'Bran', last: 'Stark', email: 'bran@raven.com', city: 'Beyond Wall' },
      { first: 'Eddard', last: 'Stark', email: 'ned@winterfell.com', city: 'Winterfell' },
      { first: 'Catelyn', last: 'Stark', email: 'cat@tully.com', city: 'Riverrun' },
      { first: 'Robb', last: 'Stark', email: 'robb@kingnorth.com', city: 'Winterfell' }
    ]
  },
  {
    id: 2,
    name: 'Dragonstone Imports',
    domain: 'dragonstone.myshopify.com',
    products: [
      { title: 'Dragon Egg (Replica)', sku: 'EGG-DRAGON-001', price: 1500.00 },
      { title: 'Targaryen Banner', sku: 'BANNER-TARG-002', price: 45.00 },
      { title: 'Dothraki Arakh', sku: 'ARAKH-003', price: 320.00 },
      { title: 'Unsullied Helmet', sku: 'HELM-UNSULLIED-004', price: 400.00 },
      { title: 'Dragonglass Dagger', sku: 'DG-DAGGER-005', price: 80.00 },
      { title: 'Valyrian Steel Sword', sku: 'VS-SWORD-006', price: 8000.00 },
      { title: 'Wildfire Jar', sku: 'JAR-WILD-007', price: 500.00 },
      { title: 'Golden Hand', sku: 'HAND-GOLD-008', price: 600.00 }
    ],
    customers: [
      { first: 'Daenerys', last: 'Targaryen', email: 'dany@dragons.com', city: 'Dragonstone' },
      { first: 'Tyrion', last: 'Lannister', email: 'imp@lannister.com', city: 'Casterly Rock' },
      { first: 'Jorah', last: 'Mormont', email: 'jorah@bear.com', city: 'Bear Island' },
      { first: 'Missandei', last: 'Naath', email: 'missandei@naath.com', city: 'Naath' },
      { first: 'Grey', last: 'Worm', email: 'greyworm@unsullied.com', city: 'Astapor' },
      { first: 'Varys', last: 'Spider', email: 'varys@whispers.com', city: 'Kings Landing' }
    ]
  },
  {
    id: 3,
    name: 'Castle Black Supply',
    domain: 'castleblack.myshopify.com',
    products: [
      { title: 'Night\'s Watch Black Dye', sku: 'DYE-BLACK-001', price: 10.00 },
      { title: 'Ranger\'s Heavy Cloak', sku: 'CLOAK-RANGER-002', price: 85.00 },
      { title: 'Obsidian Arrowheads', sku: 'ARROW-OBS-003', price: 30.00 },
      { title: 'Climbing Spikes', sku: 'SPIKES-WALL-004', price: 45.00 },
      { title: 'Steward\'s Lantern', sku: 'LANTERN-005', price: 25.00 },
      { title: 'Longclaw (Commander Issue)', sku: 'SWORD-LC-006', price: 550.00 },
      { title: 'Crow\'s Ration Pack', sku: 'FOOD-RATION-007', price: 5.00 },
      { title: 'Horn of Winter', sku: 'HORN-WINTER-008', price: 10000.00 }
    ],
    customers: [
      { first: 'Samwell', last: 'Tarly', email: 'sam@citadel.com', city: 'Oldtown' },
      { first: 'Jeor', last: 'Mormont', email: 'oldbear@watch.com', city: 'Castle Black' },
      { first: 'Aemon', last: 'Targaryen', email: 'maester@watch.com', city: 'Castle Black' },
      { first: 'Eddison', last: 'Tollett', email: 'dolorous@watch.com', city: 'Castle Black' },
      { first: 'Alliser', last: 'Thorne', email: 'thorne@watch.com', city: 'Eastwatch' },
      { first: 'Grenn', last: 'Farm', email: 'grenn@watch.com', city: 'Castle Black' }
    ]
  }
];

async function seedMultiTenant() {
  try {
    await sequelize.sync();
    console.log("Database synced. Starting multi-tenant seed...");

    for (const tData of tenantsData) {
      console.log(`\n--- Seeding Tenant: ${tData.name} (ID: ${tData.id}) ---`);
      
      // 1. Create Tenant
      const [tenant] = await Tenant.findOrCreate({
        where: { id: tData.id },
        defaults: {
          name: tData.name,
          storeDomain: tData.domain,
          accessToken: `token_${tData.id}`,
          timezone: 'UTC'
        }
      });

      // 2. Create Products
      console.log(`Seeding ${tData.products.length} products...`);
      for (let i = 0; i < tData.products.length; i++) {
        const p = tData.products[i];
        await Product.findOrCreate({
          where: { tenantId: tenant.id, sku: p.sku },
          defaults: {
            shopifyId: String(50000 + (tenant.id * 1000) + i),
            title: p.title,
            price: p.price,
            vendor: tData.name,
            productType: 'Gear',
            raw: { description: `Exclusive item from ${tData.name}` }
          }
        });
      }

      // 3. Create Customers
      console.log(`Seeding customers...`);
      const customerIds = [];
      for (let i = 0; i < tData.customers.length; i++) {
        const cData = tData.customers[i];
        const [c] = await Customer.findOrCreate({
          where: { tenantId: tenant.id, email: cData.email },
          defaults: {
            shopifyId: String(20000 + (tenant.id * 1000) + i),
            firstName: cData.first,
            lastName: cData.last,
            defaultAddressCity: cData.city,
            raw: {}
          }
        });
        // Update name if it was generic before
        if (c.lastName === 'User') {
            c.firstName = cData.first;
            c.lastName = cData.last;
            c.defaultAddressCity = cData.city;
            await c.save();
        }
        customerIds.push(c.id);
      }

      // 4. Create Orders (Ensure we have some recent ones)
      // We will always add 50 new random orders to ensure freshness and variety
      console.log("Seeding new orders...");
      for (let i = 0; i < 50; i++) {
        const randomCustId = customerIds[Math.floor(Math.random() * customerIds.length)];
        const randomAmount = (Math.random() * 500 + 20).toFixed(2);
        const daysAgo = Math.floor(Math.random() * 60); // Last 60 days
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);

        await Order.create({
          tenantId: tenant.id,
          shopifyId: String(Date.now() + i), // Unique ID
          orderNumber: 1000 + Math.floor(Math.random() * 10000),
          totalPrice: randomAmount,
          customerId: randomCustId,
          createdAtShopify: date,
          raw: {}
        });
      }
    }

    console.log("\nMulti-tenant seed complete!");
  } catch (err) {
    console.error("Seed failed:", err);
  } finally {
    if (require.main === module) process.exit();
  }
}

if (require.main === module) {
    seedMultiTenant();
}

module.exports = { seedMultiTenant };
