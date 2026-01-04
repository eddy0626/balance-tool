import { useBalanceStore } from '@/stores/useBalanceStore';
import { useSkillsStore } from '@/stores/useSkillsStore';
import { CategoryNames, type SkillCategory, type Skill } from '@shared/types';
import clsx from 'clsx';

const categories: SkillCategory[] = ['A', 'B', 'C', 'D', 'E'];

const MAX_DPS_SKILLS = 3;

function SkillCard({ skill, isSelected, isCompare, isDps, isDisabled, onClick }: {
  skill: Skill;
  isSelected: boolean;
  isCompare: boolean;
  isDps: boolean;
  isDisabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div
      className={clsx('skill-card', {
        selected: isSelected,
        compare: isCompare,
        dps: isDps,
        disabled: isDisabled,
      })}
      onClick={isDisabled ? undefined : onClick}
    >
      <div className="skill-card-header">
        <span className="skill-name">{skill.name}</span>
        <span className={clsx('skill-type', skill.type)}>
          {skill.type === 'passive' ? '패시브' : '액티브'}
        </span>
      </div>
      <p className="skill-desc">{skill.desc}</p>
      <div className="skill-stats">
        {skill.coefficient > 0 && (
          <span className="skill-stat">
            <strong>{skill.coefficient}%</strong> ATK
          </span>
        )}
        {skill.cooldown && (
          <span className="skill-stat">
            쿨다운 <strong>{skill.cooldown}초</strong>
          </span>
        )}
      </div>
      {(isSelected || isCompare || isDps) && (
        <div className="skill-badge">
          {isSelected && <span className="badge primary">선택</span>}
          {isCompare && <span className="badge compare">비교</span>}
          {isDps && <span className="badge dps">DPS</span>}
        </div>
      )}
    </div>
  );
}

export function SkillPanel() {
  const currentCategory = useBalanceStore((s) => s.currentCategory);
  const setCategory = useBalanceStore((s) => s.setCategory);
  const selectedSkillId = useBalanceStore((s) => s.selectedSkillId);
  const selectSkill = useBalanceStore((s) => s.selectSkill);
  const compareMode = useBalanceStore((s) => s.compareMode);
  const toggleCompareMode = useBalanceStore((s) => s.toggleCompareMode);
  const compareSkillId = useBalanceStore((s) => s.compareSkillId);
  const selectCompareSkill = useBalanceStore((s) => s.selectCompareSkill);
  const dpsMode = useBalanceStore((s) => s.dpsMode);
  const toggleDpsMode = useBalanceStore((s) => s.toggleDpsMode);
  const dpsSkillIds = useBalanceStore((s) => s.dpsSkillIds);
  const toggleDpsSkill = useBalanceStore((s) => s.toggleDpsSkill);

  // Use skills from the skills store (API-connected)
  const skillsByCategory = useSkillsStore((s) => s.skills);
  const isLoading = useSkillsStore((s) => s.isLoading);
  const isOnline = useSkillsStore((s) => s.isOnline);

  const skills = skillsByCategory[currentCategory];

  const handleSkillClick = (skillId: string) => {
    if (dpsMode) {
      toggleDpsSkill(skillId);
    } else if (compareMode && selectedSkillId) {
      selectCompareSkill(skillId === compareSkillId ? null : skillId);
    } else {
      selectSkill(skillId === selectedSkillId ? null : skillId);
    }
  };

  return (
    <section className="panel skill-panel">
      <div className="panel-header">
        <h2>
          <span className="icon">✨</span> 스킬 선택
          {isOnline && <span className="online-badge" title="API 연결됨">🟢</span>}
        </h2>
        <div className="mode-buttons">
          <button
            className={clsx('btn-mode', { active: compareMode })}
            onClick={toggleCompareMode}
          >
            비교
          </button>
          <button
            className={clsx('btn-mode', { active: dpsMode })}
            onClick={toggleDpsMode}
          >
            DPS
          </button>
        </div>
      </div>
      {dpsMode && (
        <div className="dps-skill-counter">
          <span className={clsx('counter', { full: dpsSkillIds.length >= MAX_DPS_SKILLS })}>
            {dpsSkillIds.length} / {MAX_DPS_SKILLS}
          </span>
          <span className="counter-label">스킬 선택됨</span>
        </div>
      )}
      <div className="skill-tabs">
        {categories.map((cat) => (
          <button
            key={cat}
            className={clsx('tab', { active: currentCategory === cat })}
            onClick={() => setCategory(cat)}
          >
            {cat}. {CategoryNames[cat]}
          </button>
        ))}
      </div>
      {isLoading ? (
        <div className="skill-loading">스킬 로딩 중...</div>
      ) : (
        <div className="skill-list">
          {skills.map((skill) => {
            const isDpsSelected = dpsSkillIds.includes(skill.id);
            const isMaxReached = dpsMode && dpsSkillIds.length >= MAX_DPS_SKILLS && !isDpsSelected;
            return (
              <SkillCard
                key={skill.id}
                skill={skill}
                isSelected={selectedSkillId === skill.id}
                isCompare={compareSkillId === skill.id}
                isDps={isDpsSelected}
                isDisabled={isMaxReached}
                onClick={() => handleSkillClick(skill.id)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
