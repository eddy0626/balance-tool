import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Main Skills with Grade System (Q, E, R)
const mainSkillsData = [
  {
    skillId: 'q1',
    name: '칼날 폭풍',
    type: 'active',
    category: 'A',
    desc: '플레이어 주변에 회전하는 검기를 생성하여 범위 내 적에게 지속 피해',
    coefficient: 150,
    cooldown: 12,
    slot: 'Q',
    currentGrade: 'Normal',
    radius: 5.0,
    duration: 3.0,
    uniqueEffect: JSON.stringify({
      name: '확장 검기',
      description: '스킬 범위가 1.5배 증가',
      type: 'buff',
    }),
    legendaryEffect: JSON.stringify({
      name: '적 끌어당김',
      description: '피격된 적을 플레이어 방향으로 끌어당김',
      type: 'cc',
    }),
    uniqueEffects: JSON.stringify({
      rangeMultiplier: 1.5,
    }),
    legendaryEffects: JSON.stringify({
      pullEffect: true,
      pullForce: 10,
    }),
    special: null,
    chainDamage: null,
    maxStacks: null,
    hpPercent: null,
    armorBreak: null,
    atkBonus: null,
    vampBonus: null,
  },
  {
    skillId: 'e1_main',
    name: '번개 영역',
    type: 'active',
    category: 'C',
    desc: '지정 위치에 번개 영역 생성, 범위 내 적에게 지속 피해 및 이동속도 감소',
    coefficient: 200,
    cooldown: 14,
    slot: 'E',
    currentGrade: 'Normal',
    radius: 4.0,
    duration: 4.0,
    uniqueEffect: JSON.stringify({
      name: '플레이어 추적',
      description: '번개 영역이 플레이어를 따라다님',
      type: 'utility',
    }),
    legendaryEffect: JSON.stringify({
      name: '종료 폭발',
      description: '지속시간 종료 시 범위 폭발 데미지',
      type: 'damage',
    }),
    uniqueEffects: JSON.stringify({
      followPlayer: true,
    }),
    legendaryEffects: JSON.stringify({
      finalExplosion: true,
      explosionDamageRatio: 1.0,
    }),
    special: null,
    chainDamage: null,
    maxStacks: null,
    hpPercent: null,
    armorBreak: null,
    atkBonus: null,
    vampBonus: null,
  },
  {
    skillId: 'r1',
    name: '심판의 낙성',
    type: 'active',
    category: 'D',
    desc: '지정 위치에 거대한 운석을 떨어뜨려 범위 내 적에게 대량 피해',
    coefficient: 500,
    cooldown: 30,
    slot: 'R',
    currentGrade: 'Normal',
    radius: 6.0,
    duration: 0.0,
    uniqueEffect: JSON.stringify({
      name: '소각 장판',
      description: '착탄 지점에 화염 장판 생성, 지속 화상 피해',
      type: 'damage',
    }),
    legendaryEffect: JSON.stringify({
      name: '최후의 심판',
      description: '일정 시간 후 2차 폭발 발생',
      type: 'damage',
    }),
    uniqueEffects: JSON.stringify({
      burnDuration: 3,
      burnDamageRatio: 0.2,
    }),
    legendaryEffects: JSON.stringify({
      finalJudgment: true,
      secondExplosionDelay: 0.5,
      secondExplosionRatio: 0.5,
    }),
    special: null,
    chainDamage: null,
    maxStacks: null,
    hpPercent: null,
    armorBreak: null,
    atkBonus: null,
    vampBonus: null,
  },
];

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.skillVersion.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.build.deleteMany();
  await prisma.simulation.deleteMany();

  // Insert main skills with grade system only
  for (const skill of mainSkillsData) {
    await prisma.skill.create({
      data: skill,
    });
  }
  console.log(`Seeded ${mainSkillsData.length} main skills (Q, E, R)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
