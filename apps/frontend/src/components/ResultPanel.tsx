import { useBalanceStore } from '@/stores/useBalanceStore';
import { calculateSkillDamage, calculateDPS } from '@/utils/damage';
import { evaluateBalance, BALANCE_COLORS, BALANCE_ICONS, BALANCE_LABELS, ENEMY_PRESETS } from '@/utils/balance';
import { CategoryNames, type DamageResult, type BalanceResult } from '@shared/types';
import clsx from 'clsx';

function ResultCard({ result }: { result: DamageResult }) {
  return (
    <div className={clsx('result-card', {
      highlight: result.highlight,
      crit: result.isCrit,
      info: result.isInfo,
    })}>
      <div className="result-label">{result.label}</div>
      <div className="result-value">
        {typeof result.value === 'number'
          ? result.value.toLocaleString()
          : result.value}
      </div>
      {result.breakdown && (
        <div className="result-breakdown">
          {result.breakdown.map((b, i) => (
            <div key={i} className="breakdown-item">
              <span>{b.label}</span>
              <span>
                {typeof b.value === 'number' ? b.value.toLocaleString() : b.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BalanceIndicator({ balance }: { balance: BalanceResult }) {
  const color = BALANCE_COLORS[balance.rating];
  const icon = BALANCE_ICONS[balance.rating];
  const label = BALANCE_LABELS[balance.rating];

  // 게이지 위치 계산 (0~100%)
  // dpsRatio: 0.5 = 매우 약함, 1.0 = 균형, 2.0 = 매우 강함
  const gaugePosition = Math.min(100, Math.max(0, (balance.dpsRatio / 2) * 100));

  return (
    <div className="balance-indicator">
      <div className="balance-header">
        <span className="balance-title">{icon} 밸런스 판정</span>
        <span className="balance-label" style={{ color }}>{label}</span>
      </div>

      {/* 밸런스 게이지 */}
      <div className="balance-gauge">
        <div className="gauge-track">
          <div className="gauge-zone too-weak" />
          <div className="gauge-zone weak" />
          <div className="gauge-zone balanced" />
          <div className="gauge-zone strong" />
          <div className="gauge-zone too-strong" />
        </div>
        <div
          className="gauge-marker"
          style={{ left: `${gaugePosition}%`, background: color }}
        />
        <div className="gauge-labels">
          <span>약함</span>
          <span>균형</span>
          <span>강함</span>
        </div>
      </div>

      {/* 세부 정보 */}
      <div className="balance-details">
        <div className="balance-stat">
          <span className="stat-label">예상 처치 시간</span>
          <span className="stat-value">{balance.killTime}초</span>
        </div>
        <div className="balance-stat">
          <span className="stat-label">목표 처치 시간</span>
          <span className="stat-value">{balance.targetKillTime}초</span>
        </div>
        <div className="balance-stat">
          <span className="stat-label">DPS 효율</span>
          <span className="stat-value" style={{ color }}>
            {(balance.dpsRatio * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* 메시지 및 제안 */}
      <div className="balance-message" style={{ borderLeftColor: color }}>
        <p className="message-main">{balance.message}</p>
        {balance.suggestion && (
          <p className="message-suggestion">{balance.suggestion}</p>
        )}
      </div>
    </div>
  );
}

function SkillResultSection({ title, results, skillName, skillDesc, category }: {
  title?: string;
  results: DamageResult[];
  skillName: string;
  skillDesc: string;
  category: string;
}) {
  return (
    <div className="skill-result-section">
      {title && <h3 className="section-title">{title}</h3>}
      <div className="skill-info-card">
        <div className="skill-info-header">
          <span className="skill-info-name">{skillName}</span>
          <span className="skill-info-category">{category}</span>
        </div>
        <p className="skill-info-desc">{skillDesc}</p>
      </div>
      <div className="result-grid">
        {results.map((r, i) => (
          <ResultCard key={i} result={r} />
        ))}
      </div>
    </div>
  );
}

function DPSResultSection() {
  const stats = useBalanceStore((s) => s.stats);
  const enemy = useBalanceStore((s) => s.enemy);
  const dpsSkillIds = useBalanceStore((s) => s.dpsSkillIds);
  const getDpsSkills = useBalanceStore((s) => s.getDpsSkills);
  const dpsDuration = useBalanceStore((s) => s.dpsDuration);
  const setDpsDuration = useBalanceStore((s) => s.setDpsDuration);

  const dpsSkills = getDpsSkills();
  const preset = ENEMY_PRESETS[enemy.type];

  if (dpsSkills.length === 0) {
    return (
      <div className="result-placeholder">
        <span className="placeholder-icon">📊</span>
        <p>DPS 계산할 스킬을 선택하세요</p>
      </div>
    );
  }

  const dpsResult = calculateDPS(dpsSkills, stats, enemy, dpsDuration);
  const balanceResult = evaluateBalance(dpsSkills, stats, enemy);

  return (
    <div className="dps-result-section">
      <div className="dps-header">
        <h3>DPS 계산 결과</h3>
        <div className="dps-duration">
          <label>시간:</label>
          <input
            type="number"
            value={dpsDuration}
            min={10}
            max={300}
            onChange={(e) => setDpsDuration(Number(e.target.value))}
          />
          <span>초</span>
        </div>
      </div>

      {/* 적 정보 요약 */}
      <div className="enemy-summary">
        <span className="enemy-type">{preset.name}</span>
        <span className="enemy-hp">HP: {enemy.hp.toLocaleString()}</span>
        <span className="enemy-def">DEF: {enemy.def}</span>
      </div>

      <div className="dps-summary">
        <div className="dps-stat main">
          <span className="dps-label">DPS</span>
          <span className="dps-value">{dpsResult.dps.toLocaleString()}</span>
        </div>
        <div className="dps-stat">
          <span className="dps-label">총 피해량</span>
          <span className="dps-value">{dpsResult.totalDamage.toLocaleString()}</span>
        </div>
      </div>

      {/* 밸런스 판정 */}
      <BalanceIndicator balance={balanceResult} />

      <div className="dps-breakdown">
        <h4>스킬별 기여도</h4>
        {dpsResult.skillBreakdown.map((sb) => (
          <div key={sb.skillId} className="dps-skill-row">
            <span className="skill-name">{sb.skillName}</span>
            <span className="skill-uses">{sb.uses}회</span>
            <span className="skill-damage">{sb.damage.toLocaleString()}</span>
            <span className="skill-percent">
              {((sb.damage / dpsResult.totalDamage) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResultPanel() {
  const stats = useBalanceStore((s) => s.stats);
  const enemy = useBalanceStore((s) => s.enemy);
  const currentCategory = useBalanceStore((s) => s.currentCategory);
  const getSelectedSkill = useBalanceStore((s) => s.getSelectedSkill);
  const compareMode = useBalanceStore((s) => s.compareMode);
  const getCompareSkill = useBalanceStore((s) => s.getCompareSkill);
  const dpsMode = useBalanceStore((s) => s.dpsMode);

  const selectedSkill = getSelectedSkill();
  const compareSkill = getCompareSkill();

  if (dpsMode) {
    return (
      <section className="panel result-panel">
        <div className="panel-header">
          <h2><span className="icon">📈</span> DPS 계산</h2>
        </div>
        <div className="result-content">
          <DPSResultSection />
        </div>
      </section>
    );
  }

  if (!selectedSkill) {
    return (
      <section className="panel result-panel">
        <div className="panel-header">
          <h2><span className="icon">📈</span> 계산 결과</h2>
        </div>
        <div className="result-content">
          <div className="result-placeholder">
            <span className="placeholder-icon">🎯</span>
            <p>스킬을 선택하세요</p>
          </div>
        </div>
      </section>
    );
  }

  const mainResults = calculateSkillDamage(selectedSkill, stats, enemy);
  const compareResults = compareSkill
    ? calculateSkillDamage(compareSkill, stats, enemy)
    : null;

  return (
    <section className="panel result-panel">
      <div className="panel-header">
        <h2><span className="icon">📈</span> 계산 결과</h2>
      </div>
      <div className="result-content">
        <SkillResultSection
          results={mainResults}
          skillName={selectedSkill.name}
          skillDesc={selectedSkill.desc}
          category={CategoryNames[currentCategory]}
        />
        {compareMode && compareResults && compareSkill && (
          <SkillResultSection
            title="비교 스킬"
            results={compareResults}
            skillName={compareSkill.name}
            skillDesc={compareSkill.desc}
            category={CategoryNames[compareSkill.category]}
          />
        )}
      </div>
    </section>
  );
}
