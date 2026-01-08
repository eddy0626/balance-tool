import { useBalanceStore } from '@/stores/useBalanceStore';
import type { CharacterStats } from '@shared/types';
import { BALANCE_CONSTANTS } from '@shared/types';
import clsx from 'clsx';

interface StatInputProps {
  label: string;
  id: keyof CharacterStats;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  warningThreshold?: number; // 경고 표시 임계값
  warningMessage?: string;
}

function StatInput({
  label,
  id,
  suffix,
  min = 0,
  max,
  step = 1,
  hint,
  warningThreshold,
  warningMessage,
}: StatInputProps) {
  const stats = useBalanceStore((s) => s.stats);
  const setStats = useBalanceStore((s) => s.setStats);

  const value = stats[id] as number;
  const isOverWarning = warningThreshold !== undefined && value > warningThreshold;
  const isAtMin = value <= min;
  const isAtMax = max !== undefined && value >= max;
  const isInvalid = value < min || (max !== undefined && value > max);

  const handleChange = (newValue: number) => {
    // 값 클램핑 (범위 제한)
    let clampedValue = newValue;
    if (min !== undefined) clampedValue = Math.max(min, clampedValue);
    if (max !== undefined) clampedValue = Math.min(max, clampedValue);
    setStats({ [id]: clampedValue });
  };

  return (
    <div className={clsx('stat-item', { 'warning': isOverWarning, 'at-limit': isAtMin || isAtMax })}>
      <label htmlFor={id}>
        {label}
        {hint && <span className="stat-hint" title={hint}>?</span>}
      </label>
      <div className={clsx('input-wrapper', { 'with-suffix': suffix })}>
        <input
          type="number"
          id={id}
          value={value}
          min={min}
          max={max}
          step={step}
          className={clsx({ invalid: isInvalid, warning: isOverWarning })}
          onChange={(e) => handleChange(Number(e.target.value))}
        />
        {suffix && <span className="suffix">{suffix}</span>}
      </div>
      {isOverWarning && warningMessage && (
        <span className="stat-warning">{warningMessage}</span>
      )}
      {isAtMax && (
        <span className="stat-limit">최대값</span>
      )}
    </div>
  );
}

export function StatPanel() {
  const resetStats = useBalanceStore((s) => s.resetStats);

  return (
    <section className="panel stat-panel">
      <div className="panel-header">
        <h2><span className="icon">📊</span> 캐릭터 스탯</h2>
        <button className="btn-reset" onClick={resetStats}>초기화</button>
      </div>
      <div className="stat-grid">
        {/* 기본 스탯 */}
        <div className="stat-group basic">
          <h3>기본 스탯</h3>
          <StatInput label="HP (체력)" id="hp" min={1} max={99999} />
          <StatInput label="ATK (기본 공격력)" id="atk" min={1} max={9999} hint="기본 공격력 (Base)" />
          <StatInput label="DEF (방어력)" id="def" max={9999} hint="캐릭터 방어력" />
        </div>

        {/* 추가 피해 및 증폭 */}
        <div className="stat-group damage">
          <h3>피해 증폭</h3>
          <StatInput
            label="추가 피해"
            id="flatBonus"
            max={9999}
            hint="장비에서 얻는 추가 공격력 (Flat Bonus)"
          />
          <StatInput
            label="합연산 증가"
            id="additiveMod"
            step={0.01}
            max={10}
            hint="합연산 증가량 (0.1 = 10% 증가)"
          />
          <StatInput
            label="곱연산 증폭"
            id="multiplicativeMod"
            step={0.01}
            min={0.1}
            max={10}
            hint="곱연산 증폭 (1.3 = 30% 증폭, 기본값 1.0)"
          />
        </div>

        {/* 치명타 */}
        <div className="stat-group attack">
          <h3>치명타</h3>
          <StatInput
            label="치명타 확률"
            id="cri"
            suffix="%"
            max={BALANCE_CONSTANTS.CRIT_CAP}
            hint={`치명타 발생 확률 (최대 ${BALANCE_CONSTANTS.CRIT_CAP}%)`}
          />
          <StatInput
            label="치명타 피해"
            id="cdmg"
            suffix="%"
            min={100}
            max={500}
            hint="치명타 피해 배율 (150 = 1.5배)"
          />
        </div>

        {/* 유틸리티 */}
        <div className="stat-group utility">
          <h3>유틸리티</h3>
          <StatInput
            label="쿨타임 감소"
            id="cdr"
            suffix="%"
            max={100}
            warningThreshold={BALANCE_CONSTANTS.CDR_CAP}
            warningMessage={`하드캡 ${BALANCE_CONSTANTS.CDR_CAP}% 초과`}
            hint={`쿨타임 감소율 (하드캡: ${BALANCE_CONSTANTS.CDR_CAP}%)`}
          />
          <StatInput
            label="공격 속도"
            id="atkSpeed"
            step={0.1}
            min={0.1}
            max={5}
            hint="초당 공격 횟수 (기본 1.0)"
          />
          <StatInput
            label="흡혈률"
            id="vamp"
            suffix="%"
            max={100}
            hint="피해량의 일정 비율을 HP로 회복"
          />
        </div>

        {/* 명중/회피 */}
        <div className="stat-group accuracy">
          <h3>명중/회피</h3>
          <StatInput
            label="명중률"
            id="accuracy"
            min={1}
            max={999}
            hint={`높을수록 적 회피 무시 (공식: 명중/(명중+회피×${BALANCE_CONSTANTS.EVASION_ENTROPY}))`}
          />
          <StatInput
            label="회피율"
            id="evasion"
            max={999}
            hint="적의 공격을 회피할 확률"
          />
        </div>
      </div>

      {/* 공식 안내 */}
      <div className="formula-info">
        <details>
          <summary>📐 데미지 공식</summary>
          <div className="formula-content">
            <p><strong>최종 피해</strong> = (Base + Flat) × (1 + Add) × Mult × 스킬계수 × (1 - 방어율)</p>
            <p><strong>방어율</strong> = 방어력 / (방어력 + K) <small>(K = {BALANCE_CONSTANTS.ARMOR_K})</small></p>
            <p><strong>명중률</strong> = 명중 / (명중 + 회피 × {BALANCE_CONSTANTS.EVASION_ENTROPY})</p>
            <p><strong>DPS</strong> = 기대피해 × 공격속도 × 명중률</p>
          </div>
        </details>
      </div>
    </section>
  );
}
