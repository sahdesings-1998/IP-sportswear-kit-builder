const Sport = require('../models/Sport');
const KitDesign = require('../models/KitDesign');
const catalog = require('./designs-catalog.json');

const SPORTS_META = [
  {
    name: 'Football',
    slug: 'football',
    description: '2027 custom sublimated football kits for outfield players and long-sleeve goalkeepers.',
    hasGoalkeeperOption: true,
    supportsShortsBadge: true,
    supportsBackName: false,
    parts: ['main', 'contrast', 'trim', 'shorts', 'socks', 'numberColour'],
    templateFront: '/assets/football/football-template-front.webp',
    templateBack: '/assets/football/football-template-back.webp',
    templateV: '/assets/football/football-template-v.webp',
    goalkeeperTemplateFront: '/assets/football/football-goalkeeper-template-front.webp',
    goalkeeperTemplateBack: '/assets/football/football-goalkeeper-template-back.webp',
    sortOrder: 1
  },
  {
    name: 'Rugby',
    slug: 'rugby',
    description: '2027 reinforced bespoke rugby kits built for matchday intensity.',
    hasGoalkeeperOption: false,
    supportsShortsBadge: true,
    supportsBackName: false,
    parts: ['main', 'contrast', 'trim', 'shorts', 'socks', 'numberColour'],
    templateFront: '/assets/rugby/rugby-template-front.webp',
    templateBack: '/assets/rugby/rugby-template-back.webp',
    templateV: '/assets/rugby/rugby-template-v.webp',
    goalkeeperTemplateFront: '',
    goalkeeperTemplateBack: '',
    sortOrder: 2
  },
  {
    name: 'Cricket',
    slug: 'cricket',
    description: '2027 breathable cricket polo shirts and trousers, including classic Whites.',
    hasGoalkeeperOption: false,
    supportsShortsBadge: false,
    supportsBackName: true,
    parts: ['main', 'contrast', 'trim', 'shorts', 'numberColour'],
    templateFront: '/assets/cricket/cricket-template-front.webp',
    templateBack: '/assets/cricket/cricket-template-back.webp',
    templateV: '',
    goalkeeperTemplateFront: '',
    goalkeeperTemplateBack: '',
    sortOrder: 3
  },
  {
    name: 'Hockey',
    slug: 'hockey',
    description: '2027 lightweight moisture-wicking hockey shirts, shorts/skorts, and socks.',
    hasGoalkeeperOption: false,
    supportsShortsBadge: true,
    supportsBackName: false,
    parts: ['main', 'contrast', 'trim', 'shorts', 'socks', 'numberColour'],
    templateFront: '/assets/hockey/hockey-template-front.webp',
    templateBack: '/assets/hockey/hockey-template-back.webp',
    templateV: '',
    goalkeeperTemplateFront: '',
    goalkeeperTemplateBack: '',
    sortOrder: 4
  }
];

async function seedIfEmpty() {
  const existingCount = await Sport.countDocuments();
  if (existingCount > 0) {
    return { seeded: false, sports: existingCount };
  }
  return seedDatabase();
}

async function seedDatabase() {
  await KitDesign.deleteMany({});
  await Sport.deleteMany({});

  let totalDesigns = 0;

  for (const meta of SPORTS_META) {
    const sportDoc = await Sport.create({
      ...meta,
      availableDesigns: [],
      status: 'active'
    });

    const designList = catalog[meta.slug] || [];
    const createdDesignIds = [];

    for (let i = 0; i < designList.length; i++) {
      const d = designList[i];
      const frontImage =
        d.collar === 'v' && meta.templateV ? meta.templateV : meta.templateFront;

      const designDoc = await KitDesign.create({
        designName: d.name,
        designIdentifier: d.id,
        sport: sportDoc._id,
        sportSlug: meta.slug,
        collar: d.collar || 'crew',
        goalkeeperAllowed: !!d.goalkeeper,
        whites: !!d.whites,
        frontImage,
        backImage: meta.templateBack,
        vNeckImage: meta.templateV || '',
        thumbnail: frontImage,
        colourways: d.colourways || [],
        goalkeeperColourways: d.goalkeeperColourways || [],
        availableCustomizationOptions: {
          supportsBadge: true,
          supportsSponsors: true,
          maxSponsors: 6,
          supportsBackNumber: true,
          supportsBackName: meta.supportsBackName,
          supportsShortsBadge: meta.supportsShortsBadge
        },
        status: 'active',
        sortOrder: i + 1
      });

      createdDesignIds.push(designDoc._id);
      totalDesigns++;
    }

    sportDoc.availableDesigns = createdDesignIds;
    await sportDoc.save();
  }

  console.log(`Seeded ${SPORTS_META.length} sports and ${totalDesigns} kit designs.`);
  return { seeded: true, sports: SPORTS_META.length, designs: totalDesigns };
}

if (require.main === module) {
  require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
  const { connectDatabase, disconnectDatabase } = require('../config/db');
  connectDatabase()
    .then(() => seedDatabase())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty, seedDatabase };
