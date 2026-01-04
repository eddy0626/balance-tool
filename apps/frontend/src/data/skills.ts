import type { Skill, SkillCategory } from '@shared/types';

export const skillsData: Record<SkillCategory, Skill[]> = {
  A: [
    {
      id: 'a1',
      name: '잔상 베기',
      type: 'active',
      category: 'A',
      desc: '대쉬 경로에 잔상 생성, 0.3초 후 80% ATK 피해',
      coefficient: 80,
      cooldown: 8
    },
    {
      id: 'a2',
      name: '시간 찢기',
      type: 'active',
      category: 'A',
      desc: '피격 0.15초 전후 회피 시 50% 슬로우 1.5초 + 다음 공격 치명타',
      coefficient: 0,
      cooldown: 10,
      special: 'perfectDodge'
    },
    {
      id: 'a3',
      name: '사슬 돌진',
      type: 'active',
      category: 'A',
      desc: '최대 3명 연쇄 돌진, 피해 감쇠 100%→80%→60%',
      coefficient: 100,
      cooldown: 12,
      chainDamage: [100, 80, 60]
    },
    {
      id: 'a4',
      name: '공간 도약',
      type: 'active',
      category: 'A',
      desc: '8m 블링크, 도착 지점 60% ATK 충격파 (3m)',
      coefficient: 60,
      cooldown: 6
    },
  ],
  B: [
    {
      id: 'b1',
      name: '천공 강타',
      type: 'active',
      category: 'B',
      desc: '도약 후 120% ATK 충격파 (4m), 중심부 다운 1.2초',
      coefficient: 120,
      cooldown: 10
    },
    {
      id: 'b2',
      name: '승천 베기',
      type: 'active',
      category: 'B',
      desc: '상승 베기 100% ATK, 적 띄우기 1초, 자신도 공중 상태',
      coefficient: 100,
      cooldown: 8
    },
    {
      id: 'b3',
      name: '공중 연격',
      type: 'active',
      category: 'B',
      desc: '공중에서 4연타 (각 40% ATK), 체공 시간 연장',
      coefficient: 160,
      cooldown: 6
    },
  ],
  C: [
    {
      id: 'c1',
      name: '중력장',
      type: 'active',
      category: 'C',
      desc: '4m 범위 흡인 3초, 종료 시 100% ATK 폭발',
      coefficient: 100,
      cooldown: 15
    },
    {
      id: 'c2',
      name: '서리 감옥',
      type: 'active',
      category: 'C',
      desc: '4m 범위 지속 4초, 이속 -50%, 2초 체류 시 빙결 1.5초',
      coefficient: 0,
      cooldown: 14,
      special: 'freeze'
    },
    {
      id: 'c3',
      name: '번개 사슬',
      type: 'active',
      category: 'C',
      desc: '최대 5회 연쇄, 각 80% ATK, 감쇠 100%→85%→70%→55%→40%',
      coefficient: 80,
      cooldown: 10,
      chainDamage: [100, 85, 70, 55, 40]
    },
    {
      id: 'c4',
      name: '공포의 장막',
      type: 'active',
      category: 'C',
      desc: '5m 범위 지속 4초, 적 공격력 -25%, 플레이어 회피율 +20%',
      coefficient: 0,
      cooldown: 16,
      special: 'debuff'
    },
  ],
  D: [
    {
      id: 'd1',
      name: '사냥꾼의 낙인',
      type: 'active',
      category: 'D',
      desc: '대상에 표식 부여, 최대 5스택, 스택당 40% ATK 폭발',
      coefficient: 40,
      cooldown: 12,
      maxStacks: 5,
      special: 'mark'
    },
    {
      id: 'd2',
      name: '연쇄 폭발',
      type: 'active',
      category: 'D',
      desc: '토글: 적 처치 시 최대HP 20% 폭발 (3m), 최대 3단계 연쇄',
      coefficient: 0,
      cooldown: null,
      special: 'domino',
      hpPercent: 20
    },
  ],
  E: [
    {
      id: 'e1',
      name: '반격의 순간',
      type: 'active',
      category: 'E',
      desc: '0.3초 패링 자세, 성공 시 피해 무효 + 반격 150% ATK',
      coefficient: 150,
      cooldown: 10
    },
  ],
};

export function getSkillById(id: string): Skill | undefined {
  for (const category of Object.values(skillsData)) {
    const skill = category.find(s => s.id === id);
    if (skill) return skill;
  }
  return undefined;
}

export function getAllSkills(): Skill[] {
  return Object.values(skillsData).flat();
}
