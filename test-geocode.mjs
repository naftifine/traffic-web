import { searchPlaces } from './src/utils/geocoding.js';

async function run() {
  const queries = ['ktx khu a', 'sân bay tân sơn nhất'];
  for (const q of queries) {
    try {
      const res = await searchPlaces(q);
      console.log('QUERY:', q);
      console.log(JSON.stringify(res.slice(0,5), null, 2));
      console.log('---');
    } catch (e) {
      console.error('Error for', q, e);
    }
  }
}

run().catch((e)=>{console.error(e); process.exit(1);});
