import { GradeNames, GradeColors, type SkillGrade } from '@shared/types';
import { mainSkillsData, type MainSkill, calculateSkillRadius } from '@/data/skills';
import { useBalanceStore } from '@/stores/useBalanceStore';
import clsx from 'clsx';

const grades: SkillGrade[] = ['Normal', 'Rare', 'Unique', 'Legendary'];
const MAX_DPS_SKILLS = 3;

function GradeSelector({ currentGrade, onGradeChange }: {
  currentGrade: SkillGrade;
  onGradeChange: (grade: SkillGrade) => void;
}) {
  return (
    <div className="grade-selector">
      {grades.map((grade) => (
        <button
          key={grade}
          className={clsx('grade-btn', { active: currentGrade === grade })}
          style={{
            borderColor: currentGrade === grade ? GradeColors[grade] : 'transparent',
            color: GradeColors[grade],
          }}
          onClick={(e) => {
            e.stopPropagation();
            onGradeChange(grade);
          }}
        >
          {GradeNames[grade]}
        </button>
      ))}
    </div>
  );
}

function MainSkillCard({
  skill,
  selectedGrade,
  onGradeChange,
  isSelected,
  isDps,
  isDisabled,
  onClick,
  coefficientOverride,
  cooldownOverride,
  onCoefficientChange,
  onCooldownChange,
}: {
  skill: MainSkill;
  selectedGrade: SkillGrade;
  onGradeChange: (skillId: string, grade: SkillGrade) => void;
  isSelected: boolean;
  isDps: boolean;
  isDisabled: boolean;
  onClick: () => void;
  coefficientOverride?: number;
  cooldownOverride?: number;
  onCoefficientChange: (value: number) => void;
  onCooldownChange: (value: number) => void;
}) {
  const isUnique = selectedGrade === 'Unique' || selectedGrade === 'Legendary';
  const isLegendary = selectedGrade === 'Legendary';
  const effectiveRadius = isUnique ? calculateSkillRadius({ ...skill, currentGrade: selectedGrade }) : skill.radius;

  const currentCoefficient = coefficientOverride ?? skill.coefficient;
  const currentCooldown = cooldownOverride ?? skill.cooldown ?? 0;
  const isCoefModified = coefficientOverride !== undefined && coefficientOverride !== skill.coefficient;
  const isCooldownModified = cooldownOverride !== undefined && cooldownOverride !== skill.cooldown;

  return (
    <div
      className={clsx('main-skill-card', {
        selected: isSelected,
        dps: isDps,
        disabled: isDisabled,
      })}
      style={{ borderColor: isSelected || isDps ? '#4fc3f7' : GradeColors[selectedGrade] }}
      onClick={isDisabled ? undefined : onClick}
    >
      <div className="main-skill-header">
        <div className="skill-slot-badge" style={{ backgroundColor: GradeColors[selectedGrade] }}>
          {skill.slot}
        </div>
        <span className="skill-name">{skill.name}</span>
        <span
          className="skill-grade"
          style={{ color: GradeColors[selectedGrade] }}
        >
          {GradeNames[selectedGrade]}
        </span>
      </div>

      {/* 선택 상태 표시 */}
      {(isSelected || isDps) && (
        <div className="skill-badge">
          {isSelected && <span className="badge primary">선택</span>}
          {isDps && <span className="badge dps">DPS</span>}
        </div>
      )}

      <p className="skill-desc">{skill.desc}</p>

      {/* 조절 가능한 스탯 (계수, 쿨다운) */}
      <div className="skill-editable-stats">
        <div className="editable-stat">
          <label>
            <span className="stat-label">계수</span>
            {isCoefModified && <span className="modified-badge">수정됨</span>}
          </label>
          <div className="stat-input-group">
            <input
              type="number"
              value={currentCoefficient}
              min={0}
              step={10}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onCoefficientChange(Number(e.target.value))}
            />
            <span className="suffix">%</span>
          </div>
          {isCoefModified && (
            <span className="original-value">기본: {skill.coefficient}%</span>
          )}
        </div>
        <div className="editable-stat">
          <label>
            <span className="stat-label">쿨다운</span>
            {isCooldownModified && <span className="modified-badge">수정됨</span>}
          </label>
          <div className="stat-input-group">
            <input
              type="number"
              value={currentCooldown}
              min={0}
              step={1}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onCooldownChange(Number(e.target.value))}
            />
            <span className="suffix">초</span>
          </div>
          {isCooldownModified && (
            <span className="original-value">기본: {skill.cooldown}초</span>
          )}
        </div>
      </div>

      <div className="skill-stats-grid">
        <div className="stat-item">
          <span className="stat-label">범위</span>
          <span className={clsx('stat-value', { enhanced: isUnique && skill.uniqueEffects.rangeMultiplier })}>
            {effectiveRadius.toFixed(1)}m
            {isUnique && skill.uniqueEffects.rangeMultiplier && (
              <span className="stat-bonus"> (+{((skill.uniqueEffects.rangeMultiplier - 1) * 100).toFixed(0)}%)</span>
            )}
          </span>
        </div>
        {skill.duration > 0 && (
          <div className="stat-item">
            <span className="stat-label">지속</span>
            <span className="stat-value">{skill.duration}초</span>
          </div>
        )}
      </div>

      {/* 유니크 효과 */}
      <div className={clsx('grade-effect', 'unique', { active: isUnique })}>
        <div className="effect-header">
          <span className="effect-grade" style={{ color: GradeColors.Unique }}>유니크</span>
          <span className="effect-name">{skill.uniqueEffect.name}</span>
        </div>
        <p className="effect-desc">{skill.uniqueEffect.description}</p>
      </div>

      {/* 레전드 효과 */}
      <div className={clsx('grade-effect', 'legendary', { active: isLegendary })}>
        <div className="effect-header">
          <span className="effect-grade" style={{ color: GradeColors.Legendary }}>레전드</span>
          <span className="effect-name">{skill.legendaryEffect.name}</span>
        </div>
        <p className="effect-desc">{skill.legendaryEffect.description}</p>
      </div>

      <GradeSelector
        currentGrade={selectedGrade}
        onGradeChange={(grade) => onGradeChange(skill.id, grade)}
      />
    </div>
  );
}

export function MainSkillPanel() {
  // Balance store connections
  const selectedSkillId = useBalanceStore((s) => s.selectedSkillId);
  const selectSkill = useBalanceStore((s) => s.selectSkill);
  const dpsMode = useBalanceStore((s) => s.dpsMode);
  const toggleDpsMode = useBalanceStore((s) => s.toggleDpsMode);
  const dpsSkillIds = useBalanceStore((s) => s.dpsSkillIds);
  const toggleDpsSkill = useBalanceStore((s) => s.toggleDpsSkill);

  // 스킬 오버라이드
  const skillOverrides = useBalanceStore((s) => s.skillOverrides);
  const setSkillOverride = useBalanceStore((s) => s.setSkillOverride);
  const resetSkillOverrides = useBalanceStore((s) => s.resetSkillOverrides);

  // 스킬 등급 (영속됨)
  const skillGrades = useBalanceStore((s) => s.skillGrades);
  const setSkillGrade = useBalanceStore((s) => s.setSkillGrade);

  const hasAnyOverride = Object.keys(skillOverrides).length > 0;

  const handleGradeChange = (skillId: string, grade: SkillGrade) => {
    setSkillGrade(skillId, grade);
  };

  const handleSkillClick = (skillId: string) => {
    if (dpsMode) {
      toggleDpsSkill(skillId);
    } else {
      selectSkill(skillId === selectedSkillId ? null : skillId);
    }
  };

  const handleCoefficientChange = (skillId: string, value: number) => {
    setSkillOverride(skillId, { coefficient: value });
  };

  const handleCooldownChange = (skillId: string, value: number) => {
    setSkillOverride(skillId, { cooldown: value });
  };

  return (
    <section className="panel main-skill-panel">
      <div className="panel-header">
        <h2>
          <span className="icon">⚔️</span> 주요 스킬 (등급 시스템)
        </h2>
        <div className="mode-buttons">
          {hasAnyOverride && (
            <button
              className="btn-reset-skills"
              onClick={resetSkillOverrides}
              title="스킬 계수/쿨다운 초기화"
            >
              초기화
            </button>
          )}
          <button
            className={clsx('btn-mode', { active: dpsMode })}
            onClick={toggleDpsMode}
          >
            DPS 모드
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
      <p className="panel-hint">
        {dpsMode
          ? '스킬을 클릭하여 DPS 계산에 포함할 스킬을 선택하세요 (최대 3개)'
          : '스킬을 클릭하여 데미지를 계산하세요'}
      </p>
      <div className="main-skill-grid">
        {mainSkillsData.map((skill) => {
          const isDpsSelected = dpsSkillIds.includes(skill.id);
          const isMaxReached = dpsMode && dpsSkillIds.length >= MAX_DPS_SKILLS && !isDpsSelected;
          const override = skillOverrides[skill.id];
          return (
            <MainSkillCard
              key={skill.id}
              skill={skill}
              selectedGrade={skillGrades[skill.id]}
              onGradeChange={handleGradeChange}
              isSelected={selectedSkillId === skill.id}
              isDps={isDpsSelected}
              isDisabled={isMaxReached}
              onClick={() => handleSkillClick(skill.id)}
              coefficientOverride={override?.coefficient}
              cooldownOverride={override?.cooldown}
              onCoefficientChange={(value) => handleCoefficientChange(skill.id, value)}
              onCooldownChange={(value) => handleCooldownChange(skill.id, value)}
            />
          );
        })}
      </div>
    </section>
  );
}
