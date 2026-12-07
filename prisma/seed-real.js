import 'dotenv/config';
import { db } from '../src/db.js';

const sourceId = 'b1000000-0000-4000-8000-000000002017';
const villages = [
  {
    code: '10005',
    nameAr: 'زبوبا',
    nameEn: 'Zububa',
    population: 2322
  },
  {
    code: '10010',
    nameAr: 'رمانة',
    nameEn: 'Rummana',
    population: 3637
  },
  {
    code: '10015',
    nameAr: 'تعنك',
    nameEn: "Ti'innik",
    population: 1298
  },
  {
    code: '10020',
    nameAr: 'الطيبة',
    nameEn: 'At Tayba',
    population: 2215
  }
];

try {
  await db.$transaction(async (tx) => {
    const governorate = await tx.governorate.findUniqueOrThrow({
      where: { nameAr: 'جنين' }
    });

    await tx.source.upsert({
      where: { id: sourceId },
      create: {
        id: sourceId,
        title: 'PCBS - Census Final Results 2017',
        url: 'https://www.pcbs.gov.ps/Downloads/book2383.pdf',
        notes: 'Table 29: Population in Palestine by Locality and Sex, 2017'
      },
      update: {}
    });

    for (const item of villages) {
      const villageId = `a1000000-0000-4000-8000-${item.code.padStart(12, '0')}`;

      await tx.village.upsert({
        where: { id: villageId },
        create: {
          id: villageId,
          nameAr: item.nameAr,
          nameEn: item.nameEn,
          governorateId: governorate.id,
          status: 'DRAFT'
        },
        update: {}
      });

      await tx.population.upsert({
        where: {
          villageId_year_sourceId: {
            villageId,
            year: 2017,
            sourceId
          }
        },
        create: {
          villageId,
          year: 2017,
          value: item.population,
          sourceId,
          status: 'DRAFT'
        },
        update: {}
      });

      console.log(`Imported: ${item.nameEn}`);
    }
  });

  console.log('Real village dataset imported successfully.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
