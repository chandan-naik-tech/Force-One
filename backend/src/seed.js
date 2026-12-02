import { get, run, tx } from './db.js';

/** First-boot content: all Force One facts, media, and settings preserved from the original database. Every value is editable from the admin panel. */
const vehicle = {
  name: 'Force One',
  model: 'Force One SUV',
  launchYear: '2011',
  discontinued: 'Around 2016–2018',
  priceRange: '₹8.72 – ₹15.27 Lakh (ex-showroom, last recorded)',
  driveType: 'RWD / 4WD',
  chassis: 'Traditional ladder-frame',
  engine: '2.2L FMTECH common-rail turbo diesel (Mercedes-Benz licensed OM611)',
  power: '139 bhp @ 3,800 rpm',
  torque: '321 Nm @ 1,600–2,400 rpm',
  transmission: '5-speed manual',
  fuelType: 'Diesel',
  mileage: '11.6 kmpl (ARAI)',
  seatingCapacity: '7 seater (6-seater option)',
  length: '4,860 mm',
  width: '1,780 mm',
  height: '1,935 – 1,985 mm',
  wheelbase: '3,025 mm',
  groundClearance: '205 mm',
  suspension: 'Independent double-wishbone front, multi-link rear — tuned by Lotus Engineering',
  tyres: '235/70 R16 (EX, SX) · 245/70 R16 all-terrain (LX)',
};

const site = {
  title: 'Force One',
  description: 'A personal showcase of one Force One — launched in 2011, built for the journey.',
  showServices: false,
  showRegistration: false,
  instagram:
    "I'm on Instagram as @chandan_naikk. Install the app to follow my photos and videos. https://www.instagram.com/invites/contact/?utm_source=ig_contact_invite&utm_medium=copy_link&utm_content=58j5smr",
};

const hero = { title: 'FORCE ONE', subtitle: 'Built for the journey.', overlay: 45 };

const about = {
  heading: 'About',
  body: 'The Force One SUV offered a mixture of rugged underpinnings and premium features for its era, highly influenced by European engineering.\nThis site is the personal garage of one Force One — its photos, films, journeys and memories.',
};

const variants = [
  {
    id: '95618668-2918-413d-9374-cb2f92baacea',
    created_at: '2026-10-17T06:07:56Z',
    data: {
      order: 1,
      name: 'EX',
      tier: 'Base trim',
      tagline: 'Built for fleets and rural roads.',
      engine: '2.6L direct-injection turbo diesel (BS-III)',
      power: '80 bhp',
      torque: '230 Nm',
      drivetrain: '',
      wheels: '16-inch alloys · 235/70 R16',
      description: 'Aimed at commercial fleet operators and rural markets, with a simpler 2.6-litre OM616-based engine.',
      highlights: 'Simpler BS-III compliant engine\nTargeted at commercial fleets & rural buyers\n16-inch alloy wheels, 235/70 R16 tyres',
    },
  },
  {
    id: '945a81b8-63a2-4893-85c5-3d8e1c8a17ac',
    created_at: '2026-10-17T06:07:56Z',
    data: {
      order: 2,
      name: 'SX',
      tier: 'Mid trim',
      tagline: 'The mainstream passenger Force One.',
      engine: '2.2L FMTECH common-rail turbo diesel (Mercedes-Benz licensed)',
      power: '139 bhp',
      torque: '321 Nm',
      drivetrain: '',
      wheels: '16-inch alloys · 235/70 R16',
      description: 'The mainstream passenger model, with premium features meant to compete with the premium SUVs of its time.',
      highlights:
        'Leather seats in 6- or 7-seat layouts\nRoof-mounted AC vents for all three rows\nProgressive cruise control & Multi-Information Display\nABS with EBD and rear parking sensors',
    },
  },
  {
    id: 'e7e076e8-c50b-4785-b21d-dd6c224209a4',
    created_at: '2026-10-17T06:07:56Z',
    data: {
      order: 3,
      name: 'LX',
      tier: 'Top trim',
      tagline: 'Everything in SX — plus real 4×4.',
      engine: '2.2L FMTECH common-rail turbo diesel (Mercedes-Benz licensed)',
      power: '139 bhp',
      torque: '321 Nm',
      drivetrain: '4×4 with electronic shift-on-the-fly & Limited Slip Differential',
      wheels: '16-inch alloys · 245/70 R16 all-terrain',
      description: 'Retains everything from the SX and adds a robust four-wheel-drive system for off-roading.',
      highlights:
        'Electronic shift-on-the-fly 4×4\nLimited Slip Differential (LSD)\nWider 245/70 R16 all-terrain tyres\nAll SX comfort and safety features',
    },
  },
];

const F = (id, order, category, icon, title, description) => ({
  id,
  created_at: '2026-10-17T06:07:56Z',
  data: { order, category, icon, title, description },
});

const features = [
  F('f6855376-f60a-40ca-b8b5-a7b63ddee328', 1, 'DESIGN', 'Palette', 'Wide chrome grille', 'Flanked by halogen projector headlamps with integrated LED daytime running lights.'),
  F('e713f606-8c71-4f00-9af9-f9ac0ec83b8e', 2, 'DESIGN', 'Compass', 'Rugged side profile', 'Electrically adjustable ORVMs with integrated LED turn indicators, rugged side-steps and prominent roof rails.'),
  F('554871da-d832-4180-ac2d-cd6ec643fe44', 3, 'DESIGN', 'Shield', 'Ladder-frame stance', 'A massive, imposing presence built over a traditional ladder-frame chassis.'),
  F('764c182b-f315-4b7f-8303-9fca43171dc6', 4, 'DESIGN', 'Gauge', 'Wheels & tyres', '16-inch alloys with 235/70 R16 tyres on EX and SX; the LX steps up to wider 245/70 R16 all-terrain tyres.'),
  F('5f59d5a8-c81f-4e59-9951-317730219674', 5, 'INTERIOR', 'Sofa', 'Leather seating', 'Leather upholstery in a 6-seater layout with captain chairs in the middle row, or a traditional 7-seater bench.'),
  F('694db5be-e1e9-47f1-89a4-09a5f452df65', 6, 'COMFORT', 'Zap', 'True multi-zone AC', 'Roof-mounted vents for all three rows, each with independent controls.'),
  F('b4a39800-e482-4bb5-8cca-fce969d29f37', 7, 'COMFORT', 'Gauge', 'Cruise control & MID', 'Progressive cruise control and a Multi-Information Display tracking trip statistics and service intervals.'),
  F('6c10fc71-067c-4e59-9908-a6f148c38605', 8, 'COMFORT', 'Users', 'Infotainment', 'A 2-DIN audio system with Bluetooth connectivity and steering-mounted media controls.'),
  F('d55664fe-15e1-4630-ae4a-94ad6d35ebaa', 9, 'PERFORMANCE', 'Fuel', 'Mercedes-licensed diesel', 'The 2.2-litre FMTECH common-rail turbo diesel makes 139 bhp and 321 Nm, paired with a 5-speed manual.'),
  F('27d74f28-c3bc-46dd-af89-d71604e7b5c6', 10, 'PERFORMANCE', 'Compass', 'Lotus-tuned ride & handling', 'Independent double-wishbone front and multi-link rear suspension, tuned by Lotus Engineering (UK) for high-speed highway stability.'),
  F('33c9231e-9d57-41b5-9f3d-98d01167fd97', 11, 'PERFORMANCE', 'Wrench', '4×4 shift-on-the-fly (LX)', 'Electronic shift-on-the-fly four-wheel drive with a Limited Slip Differential for off-roading.'),
  F('12e0636a-54fa-4850-b32d-0c8cf87a09dc', 12, 'SAFETY', 'Shield', 'ABS with EBD', 'Anti-lock braking with electronic brake-force distribution on SX and LX trims.'),
  F('3c6622e6-e4c0-4ded-94c5-a17c12ece8cc', 13, 'SAFETY', 'Shield', 'Parking sensors & keyless entry', 'Rear parking sensors in the bumper, plus remote keyless entry on higher trims.'),
  F('09bb8047-f755-49e2-a6dd-8eb13eb50a33', 14, 'SAFETY', 'Zap', 'Smart instrument warnings', 'Brake-pad wear indicator, driver seatbelt reminder and over-speed warnings.'),
  F('16e2ac78-5a42-47c0-a13d-62fc0859b8a3', 15, 'UTILITY', 'Luggage', 'Three rows, real ground clearance', 'Seats up to seven, with 205 mm of ground clearance and a 3,025 mm wheelbase.'),
];

const initialMedia = [
  { id: '1365e94e-ba5d-4177-915d-ef0254cc6d43', kind: 'image', source: 'upload', category: 'OTHERS', title: 'images (1)', description: '', url: '/uploads/images/1365e94e-ba5d-4177-915d-ef0254cc6d43.webp', thumb_url: '/uploads/images/1365e94e-ba5d-4177-915d-ef0254cc6d43-thumb.webp', key: 'images/1365e94e-ba5d-4177-915d-ef0254cc6d43.webp', thumb_key: 'images/1365e94e-ba5d-4177-915d-ef0254cc6d43-thumb.webp', featured: false, sort_order: 3, width: 490, height: 326, created_at: '2026-10-17T06:12:25Z' },
  { id: '8b7d2fc8-380b-4e42-8f9b-1a78fb218449', kind: 'image', source: 'upload', category: 'OTHERS', title: 'images (3)', description: '', url: '/uploads/images/8b7d2fc8-380b-4e42-8f9b-1a78fb218449.webp', thumb_url: '/uploads/images/8b7d2fc8-380b-4e42-8f9b-1a78fb218449-thumb.webp', key: 'images/8b7d2fc8-380b-4e42-8f9b-1a78fb218449.webp', thumb_key: 'images/8b7d2fc8-380b-4e42-8f9b-1a78fb218449-thumb.webp', featured: false, sort_order: 2, width: 723, height: 423, created_at: '2026-10-17T06:12:30Z' },
  { id: '8210aab3-d748-4cf1-adc3-f1e317a5d6da', kind: 'image', source: 'upload', category: 'OTHERS', title: 'images (2)', description: '', url: '/uploads/images/8210aab3-d748-4cf1-adc3-f1e317a5d6da.webp', thumb_url: '/uploads/images/8210aab3-d748-4cf1-adc3-f1e317a5d6da-thumb.webp', key: 'images/8210aab3-d748-4cf1-adc3-f1e317a5d6da.webp', thumb_key: 'images/8210aab3-d748-4cf1-adc3-f1e317a5d6da-thumb.webp', featured: false, sort_order: 0, width: 678, height: 452, created_at: '2026-10-17T06:12:34Z' },
  { id: 'f7fe23cb-f309-4470-9e14-7af896e96b7b', kind: 'image', source: 'upload', category: 'OTHERS', title: 'front-left-side-47', description: '', url: '/uploads/images/f7fe23cb-f309-4470-9e14-7af896e96b7b.webp', thumb_url: '/uploads/images/f7fe23cb-f309-4470-9e14-7af896e96b7b-thumb.webp', key: 'images/f7fe23cb-f309-4470-9e14-7af896e96b7b.webp', thumb_key: 'images/f7fe23cb-f309-4470-9e14-7af896e96b7b-thumb.webp', featured: false, sort_order: 7, width: 930, height: 620, created_at: '2026-10-17T06:12:38Z' },
  { id: 'a00b2cf5-2631-4626-a8c0-a33a2a0c76f8', kind: 'image', source: 'upload', category: 'OTHERS', title: 'images', description: '', url: '/uploads/images/a00b2cf5-2631-4626-a8c0-a33a2a0c76f8.webp', thumb_url: '/uploads/images/a00b2cf5-2631-4626-a8c0-a33a2a0c76f8-thumb.webp', key: 'images/a00b2cf5-2631-4626-a8c0-a33a2a0c76f8.webp', thumb_key: 'images/a00b2cf5-2631-4626-a8c0-a33a2a0c76f8-thumb.webp', featured: false, sort_order: 1, width: 739, height: 415, created_at: '2026-10-17T06:12:44Z' },
  { id: 'fa055a03-fde6-4cac-9987-8e5156297f6b', kind: 'image', source: 'upload', category: 'OTHERS', title: '7391', description: '', url: '/uploads/images/fa055a03-fde6-4cac-9987-8e5156297f6b.webp', thumb_url: '/uploads/images/fa055a03-fde6-4cac-9987-8e5156297f6b-thumb.webp', key: 'images/fa055a03-fde6-4cac-9987-8e5156297f6b.webp', thumb_key: 'images/fa055a03-fde6-4cac-9987-8e5156297f6b-thumb.webp', featured: false, sort_order: 6, width: 370, height: 208, created_at: '2026-10-17T06:12:52Z' },
  { id: '3d5e12bf-fde6-481d-8d61-7c0425ff928a', kind: 'image', source: 'upload', category: 'OTHERS', title: '7392', description: '', url: '/uploads/images/3d5e12bf-fde6-481d-8d61-7c0425ff928a.webp', thumb_url: '/uploads/images/3d5e12bf-fde6-481d-8d61-7c0425ff928a-thumb.webp', key: 'images/3d5e12bf-fde6-481d-8d61-7c0425ff928a.webp', thumb_key: 'images/3d5e12bf-fde6-481d-8d61-7c0425ff928a-thumb.webp', featured: false, sort_order: 4, width: 600, height: 338, created_at: '2026-10-17T06:12:56Z' },
  { id: '46fc39a5-cb32-4c08-b46e-46e614da8f4e', kind: 'image', source: 'upload', category: 'OTHERS', title: 'images (4)', description: '', url: '/uploads/images/46fc39a5-cb32-4c08-b46e-46e614da8f4e.webp', thumb_url: '/uploads/images/46fc39a5-cb32-4c08-b46e-46e614da8f4e-thumb.webp', key: 'images/46fc39a5-cb32-4c08-b46e-46e614da8f4e.webp', thumb_key: 'images/46fc39a5-cb32-4c08-b46e-46e614da8f4e-thumb.webp', featured: false, sort_order: 5, width: 630, height: 369, created_at: '2026-10-17T06:13:01Z' },
  { id: '5cb7faa6-382c-4446-bc39-0d46ea5e8e14', kind: 'video', source: 'upload', category: 'OTHERS', title: 'FORCE ONE 4', description: '', url: '/uploads/videos/0790ff9d-2a10-4f41-b31c-284543c9229c.mp4', thumb_url: null, key: 'videos/0790ff9d-2a10-4f41-b31c-284543c9229c.mp4', thumb_key: null, featured: false, sort_order: -1, width: null, height: null, created_at: '2026-10-17T06:15:20Z' },
  { id: '36e396a5-7038-4c43-86fd-e8858d849aaf', kind: 'video', source: 'upload', category: 'OTHERS', title: 'FORCE ONE 2', description: '', url: '/uploads/videos/5ff41187-27ab-44cc-b1d7-377505ba3e0c.mp4', thumb_url: null, key: 'videos/5ff41187-27ab-44cc-b1d7-377505ba3e0c.mp4', thumb_key: null, featured: false, sort_order: -2, width: null, height: null, created_at: '2026-10-17T06:15:41Z' },
  { id: 'ef152d6f-c5ae-4a15-abe9-9b35da8a496e', kind: 'video', source: 'upload', category: 'OTHERS', title: 'FORCE ONE 3', description: '', url: '/uploads/videos/301cbefc-0c46-417f-8ddf-1409715b68a1.mp4', thumb_url: null, key: 'videos/301cbefc-0c46-417f-8ddf-1409715b68a1.mp4', thumb_key: null, featured: false, sort_order: -3, width: null, height: null, created_at: '2026-10-17T06:15:47Z' },
  { id: '2e511b8c-9404-4f3f-9922-c2d75b3113a7', kind: 'video', source: 'upload', category: 'OTHERS', title: 'FORCE 5', description: '', url: '/uploads/videos/d25807fd-36e3-4f5a-95bd-3442e39b2a3f.mp4', thumb_url: null, key: 'videos/d25807fd-36e3-4f5a-95bd-3442e39b2a3f.mp4', thumb_key: null, featured: false, sort_order: -4, width: null, height: null, created_at: '2026-10-17T06:15:52Z' },
  { id: '732d4dfe-4d88-47cf-871e-336787165b97', kind: 'video', source: 'upload', category: 'OTHERS', title: 'FORCE 6', description: '', url: '/uploads/videos/a02f191a-7725-4c90-b56d-b08b8ac59385.mp4', thumb_url: null, key: 'videos/a02f191a-7725-4c90-b56d-b08b8ac59385.mp4', thumb_key: null, featured: false, sort_order: -5, width: null, height: null, created_at: '2026-10-17T06:15:58Z' },
];

export async function seedIfEmpty() {
  if (!(await get("select 1 from meta where key='hero_title_v2'"))) {
    const h = await get("select value from settings where key='hero'");
    if (h) {
      const o = typeof h.value === 'string' ? JSON.parse(h.value) : h.value;
      if (!o.title || /^my force one$/i.test(o.title.trim())) {
        o.title = 'FORCE ONE';
        await run("update settings set value=$1::jsonb where key='hero'", JSON.stringify(o));
      }
    }
    const st = await get("select value from settings where key='site'");
    if (st) {
      const o = typeof st.value === 'string' ? JSON.parse(st.value) : st.value;
      if (/^my force one$/i.test((o.title || '').trim())) {
        o.title = 'Force One';
        await run("update settings set value=$1::jsonb where key='site'", JSON.stringify(o));
      }
    }
    await run("insert into meta(key,value) values('hero_title_v2','1') on conflict(key) do nothing");
  }

  if (!(await get("select 1 from meta where key='media_seeded_v1'"))) {
    await tx(async () => {
      for (const m of initialMedia) {
        await run(
          'insert into media(id,kind,source,category,title,description,url,thumb_url,key,thumb_key,featured,sort_order,width,height,created_at) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) on conflict(id) do nothing',
          m.id,
          m.kind,
          m.source,
          m.category,
          m.title,
          m.description,
          m.url,
          m.thumb_url,
          m.key,
          m.thumb_key,
          m.featured,
          m.sort_order,
          m.width,
          m.height,
          m.created_at
        );
      }
      await run("insert into meta(key,value) values('media_seeded_v1','1') on conflict(key) do nothing");
    });
  }

  if (await get("select 1 from meta where key='seeded'")) return;

  await tx(async () => {
    const set = (k, v) =>
      run('insert into settings(key,value) values($1,$2::jsonb) on conflict(key) do nothing', k, JSON.stringify(v));
    await set('vehicle', vehicle);
    await set('hero', hero);
    await set('site', site);
    await set('about', about);
    await set('copy', {});

    for (const v of variants) {
      await run(
        'insert into items(id,type,data,created_at) values($1,$2,$3::jsonb,$4) on conflict(id) do nothing',
        v.id,
        'variant',
        JSON.stringify(v.data),
        v.created_at
      );
    }
    for (const f of features) {
      await run(
        'insert into items(id,type,data,created_at) values($1,$2,$3::jsonb,$4) on conflict(id) do nothing',
        f.id,
        'feature',
        JSON.stringify(f.data),
        f.created_at
      );
    }
    await run("insert into meta(key,value) values('seeded','1') on conflict(key) do nothing");
  });
  console.log('Seeded Force One data');
}
