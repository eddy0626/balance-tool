import type { Skill, SkillCategory } from '@shared/types';

export const skillsData: Record<SkillCategory, Skill[]> = {
  A: [
    {
      id: 'a1',
      name: '잔상난도',
      type: 'passive',
      category: 'A',
      desc: '대쉬 경로에 0.4초 지연 후 칼날 잔상 생성',
      coefficient: 60,
      cooldown: null
    },
    {
      id: 'a2',
      name: '시간 찢기',
      type: 'passive',
      category: 'A',
      desc: '퍼펙트 회피 시 60% 슬로우 1.2초 + 치명타 확률 +25%',
      coefficient: 0,
      cooldown: null,
      special: 'perfectDodge'
    },
    {
      id: 'a3',
      name: '사슬 돌진',
      type: 'passive',
      category: 'A',
      desc: '연쇄 2회 (총 3타겟), 피해 감쇠 100%→80%→65%',
      coefficient: 100,
      cooldown: null,
      chainDamage: [100, 80, 65]
    },
    {
      id: 'a4',
      name: '도약 회피',
      type: 'passive',
      category: 'A',
      desc: '블링크 변환, 종료 지점 폭발 50% ATK (2.5m)',
      coefficient: 50,
      cooldown: null
    },
    {
      id: 'a5',
      name: '사냥꾼의 심장',
      type: 'passive',
      category: 'A',
      desc: '표식 적 처치 시 대쉬 쿨 50% 회복',
      coefficient: 0,
      cooldown: null,
      special: 'cooldownRecovery'
    },
  ],
  B: [
    {
      id: 'b1',
      name: '낙하 분쇄',
      type: 'passive',
      category: 'B',
      desc: '충격파 90% ATK (3.5m), 중심부 다운 1초',
      coefficient: 90,
      cooldown: null
    },
    {
      id: 'b2',
      name: '체공 사냥',
      type: 'passive',
      category: 'B',
      desc: '적중당 체공 +0.12초, 최대 +1.2초',
      coefficient: 0,
      cooldown: null,
      special: 'airTime'
    },
    {
      id: 'b3',
      name: '승천의 룬',
      type: 'passive',
      category: 'B',
      desc: '상승 베기 80% ATK + 자동 추적 50% ATK',
      coefficient: 130,
      cooldown: null
    },
    {
      id: 'b4',
      name: '룬 스파이크',
      type: 'passive',
      category: 'B',
      desc: '장거리 찌르기 100% ATK, 방어파괴 +30%',
      coefficient: 100,
      cooldown: null,
      armorBreak: 30
    },
  ],
  C: [
    {
      id: 'c1',
      name: '룬 자력장',
      type: 'active',
      category: 'C',
      desc: '흡인 4m, 3초 지속, 종료 시 폭발 120% ATK',
      coefficient: 120,
      cooldown: 12
    },
    {
      id: 'c2',
      name: '서리 인장',
      type: 'passive',
      category: 'C',
      desc: '3스택 빙결 2초 (이속 -80%)',
      coefficient: 0,
      cooldown: null,
      special: 'freeze'
    },
    {
      id: 'c3',
      name: '번개 사슬',
      type: 'active',
      category: 'C',
      desc: '최대 5회 연쇄, 피해 감쇠',
      coefficient: 100,
      cooldown: 10,
      chainDamage: [100, 80, 65, 52, 42]
    },
    {
      id: 'c4',
      name: '공포의 안개',
      type: 'active',
      category: 'C',
      desc: '5m 범위, 4초 지속, 이속 -40%, 명중률 -30%',
      coefficient: 0,
      cooldown: 16,
      special: 'debuff'
    },
    {
      id: 'c5',
      name: '가시 회랑',
      type: 'active',
      category: 'C',
      desc: '가시벽 6m×2m, 3초 지속, 접촉 피해 30% ATK',
      coefficient: 30,
      cooldown: 14
    },
  ],
  D: [
    {
      id: 'd1',
      name: '사냥꾼 표식',
      type: 'passive',
      category: 'D',
      desc: '최대 3스택, 강공격 시 폭발 (스택당 40% ATK)',
      coefficient: 40,
      cooldown: null,
      maxStacks: 3,
      special: 'mark'
    },
    {
      id: 'd2',
      name: '룬 도미노',
      type: 'passive',
      category: 'D',
      desc: '처치 시 폭발 (최대HP 25%), 최대 3단계 연쇄',
      coefficient: 0,
      cooldown: null,
      special: 'domino',
      hpPercent: 25
    },
    {
      id: 'd3',
      name: '처형의 룬',
      type: 'passive',
      category: 'D',
      desc: '체력 15% 이하 적에게 최대HP 8% 추가 피해',
      coefficient: 0,
      cooldown: null,
      special: 'execute',
      hpPercent: 8
    },
  ],
  E: [
    {
      id: 'e1',
      name: '반격의 문장',
      type: 'active',
      category: 'E',
      desc: '패링 0.25초, 성공 시 피해 무효화 + 반격 150% ATK',
      coefficient: 150,
      cooldown: 8
    },
    {
      id: 'e2',
      name: '돌 껍질',
      type: 'active',
      category: 'E',
      desc: '5초간 받는 피해 30% 저장, 종료 시 폭발',
      coefficient: 100,
      cooldown: 18,
      special: 'storedDamage'
    },
    {
      id: 'e3',
      name: '빈사 광전사',
      type: 'passive',
      category: 'E',
      desc: '체력 30% 이하 시 ATK +25%, 이속 +15%',
      coefficient: 0,
      cooldown: null,
      special: 'berserk',
      atkBonus: 25
    },
    {
      id: 'e4',
      name: '핏빛 저주',
      type: 'passive',
      category: 'E',
      desc: '기본 흡혈률 +5%, 빈사 시 흡혈률 2배',
      coefficient: 0,
      cooldown: null,
      special: 'vampire',
      vampBonus: 5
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
