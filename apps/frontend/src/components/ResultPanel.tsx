import { useBalanceStore } from '@/stores/useBalanceStore';
import { calculateSkillDamage, calculateDPS } from '@/utils/damage';
import { evaluateBalance, BALANCE_COLORS, BALANCE_ICONS, BALANCE_LABELS, ENEMY_PRESETS } from '@/utils/balance';
import type { DamageResult, BalanceResult, CharacterStats } from '@shared/types';
import type { MainSkill } from '@/data/skills';
import clsx from 'clsx';

// 권장 수치 결과 타입
interface RecommendedValues {
  skills: Record<string, number>;
  stats: Partial<CharacterStats>;
}

// 권장 수치 계산 함수
function calculateRecommendedValues(
  skills: MainSkill[],
  stats: CharacterStats,
  dpsRatio: number
): RecommendedValues {
  const recommendations: RecommendedValues = {
    skills: {},
    stats: {},
  };

  // dpsRatio가 1이면 균형 -> 변경 불필요
  // dpsRatio > 1이면 강함 -> 수치 낮춰야 함
  // dpsRatio < 1이면 약함 -> 수치 높여야 함
  // 목표: dpsRatio = 1.0

  if (dpsRatio <= 0 || !isFinite(dpsRatio)) return recommendations;

  const adjustmentFactor = 1 / dpsRatio;

  // 스킬 계수 권장값
  skills.forEach((skill) => {
    const newCoef = Math.round(skill.coefficient * adjustmentFactor);
    recommendations.skills[skill.id] = Math.max(10, Math.min(2000, newCoef));
  });

  // 캐릭터 스탯 권장값
  // ATK 조정
  const newAtk = Math.round(stats.atk * adjustmentFactor);
  recommendations.stats.atk = Math.max(1, Math.min(9999, newAtk));

  // 추가 피해 조정
  if (stats.flatBonus > 0) {
    const newFlat = Math.round(stats.flatBonus * adjustmentFactor);
    recommendations.stats.flatBonus = Math.max(0, newFlat);
  }

  // 곱연산 증폭 조정 (1.0 기준으로 조정)
  if (stats.multiplicativeMod !== 1) {
    const extraMult = stats.multiplicativeMod - 1;
    const newExtraMult = extraMult * adjustmentFactor;
    recommendations.stats.multiplicativeMod = Math.max(0.1, Math.round((1 + newExtraMult) * 100) / 100);
  }

  return recommendations;
}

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

function BalanceIndicator({
  balance,
  skills,
  stats,
  onApplyRecommended
}: {
  balance: BalanceResult;
  skills: MainSkill[];
  stats: CharacterStats;
  onApplyRecommended: (recommendations: RecommendedValues) => void;
}) {
  const color = BALANCE_COLORS[balance.rating];
  const icon = BALANCE_ICONS[balance.rating];
  const label = BALANCE_LABELS[balance.rating];

  // 게이지 위치 계산 (0~100%)
  // dpsRatio: 0 = 매우 약함, 1.0 = 균형, 2.0+ = 매우 강함
  // 로그 스케일 적용하여 극단적인 값도 적절히 표시
  const clampedRatio = Math.max(0.1, Math.min(5, balance.dpsRatio));
  // 0.1 -> ~0%, 1.0 -> 50%, 5.0 -> 100%
  const logScale = (Math.log(clampedRatio) - Math.log(0.1)) / (Math.log(5) - Math.log(0.1));
  const gaugePosition = Math.min(100, Math.max(0, logScale * 100));

  // 권장 수치 계산
  const recommendations = calculateRecommendedValues(skills, stats, balance.dpsRatio);
  const isBalanced = balance.rating === 'balanced';

  const handleApplyRecommended = () => {
    onApplyRecommended(recommendations);
  };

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

      {/* 권장 수치 및 적용 버튼 */}
      {!isBalanced && (Object.keys(recommendations.skills).length > 0 || Object.keys(recommendations.stats).length > 0) && (
        <div className="balance-recommendation">
          <div className="recommendation-header">
            <span className="recommendation-title">📋 권장 수치</span>
            <button
              className="btn-apply-recommended"
              onClick={handleApplyRecommended}
            >
              권장 수치 적용
            </button>
          </div>

          {/* 스킬 계수 권장 */}
          {Object.keys(recommendations.skills).length > 0 && (
            <div className="recommendation-section">
              <h5 className="rec-section-title">스킬 계수</h5>
              <div className="recommendation-list">
                {skills.map((skill) => (
                  <div key={skill.id} className="recommendation-item">
                    <span className="rec-skill-name">{skill.name}</span>
                    <span className="rec-current">{skill.coefficient}%</span>
                    <span className="rec-arrow">→</span>
                    <span className="rec-recommended">{recommendations.skills[skill.id]}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 캐릭터 스탯 권장 */}
          {Object.keys(recommendations.stats).length > 0 && (
            <div className="recommendation-section">
              <h5 className="rec-section-title">캐릭터 스탯</h5>
              <div className="recommendation-list">
                {recommendations.stats.atk !== undefined && (
                  <div className="recommendation-item">
                    <span className="rec-skill-name">ATK (공격력)</span>
                    <span className="rec-current">{stats.atk}</span>
                    <span className="rec-arrow">→</span>
                    <span className="rec-recommended">{recommendations.stats.atk}</span>
                  </div>
                )}
                {recommendations.stats.flatBonus !== undefined && (
                  <div className="recommendation-item">
                    <span className="rec-skill-name">추가 피해</span>
                    <span className="rec-current">{stats.flatBonus}</span>
                    <span className="rec-arrow">→</span>
                    <span className="rec-recommended">{recommendations.stats.flatBonus}</span>
                  </div>
                )}
                {recommendations.stats.multiplicativeMod !== undefined && (
                  <div className="recommendation-item">
                    <span className="rec-skill-name">곱연산 증폭</span>
                    <span className="rec-current">{stats.multiplicativeMod}</span>
                    <span className="rec-arrow">→</span>
                    <span className="rec-recommended">{recommendations.stats.multiplicativeMod}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SkillResultSection({ title, results, skillName, skillDesc, slotInfo }: {
  title?: string;
  results: DamageResult[];
  skillName: string;
  skillDesc: string;
  slotInfo: string;
}) {
  return (
    <div className="skill-result-section">
      {title && <h3 className="section-title">{title}</h3>}
      <div className="skill-info-card">
        <div className="skill-info-header">
          <span className="skill-info-name">{skillName}</span>
          <span className="skill-info-category">{slotInfo}</span>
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
  const getDpsSkills = useBalanceStore((s) => s.getDpsSkills);
  const dpsDuration = useBalanceStore((s) => s.dpsDuration);
  const setDpsDuration = useBalanceStore((s) => s.setDpsDuration);
  const setSkillOverride = useBalanceStore((s) => s.setSkillOverride);
  const setStats = useBalanceStore((s) => s.setStats);

  const dpsSkills = getDpsSkills();
  const preset = ENEMY_PRESETS[enemy.type];

  // 권장 수치 적용 핸들러
  const handleApplyRecommended = (recommendations: RecommendedValues) => {
    // 스킬 계수 적용
    Object.entries(recommendations.skills).forEach(([skillId, coefficient]) => {
      setSkillOverride(skillId, { coefficient });
    });
    // 캐릭터 스탯 적용
    if (Object.keys(recommendations.stats).length > 0) {
      setStats(recommendations.stats);
    }
  };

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
        <span className="enemy-evasion">회피: {enemy.evasion}</span>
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
        <div className="dps-stat">
          <span className="dps-label">명중률</span>
          <span className="dps-value">{dpsResult.hitChance.toFixed(1)}%</span>
        </div>
      </div>

      {/* 밸런스 판정 */}
      <BalanceIndicator
        balance={balanceResult}
        skills={dpsSkills}
        stats={stats}
        onApplyRecommended={handleApplyRecommended}
      />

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
        {/* 기본 공격 정보 */}
        <div className="dps-skill-row auto-attack">
          <span className="skill-name">기본 공격 (DPS)</span>
          <span className="skill-uses">연속</span>
          <span className="skill-damage">-</span>
          <span className="skill-percent">포함됨</span>
        </div>
      </div>

      {/* 공식 안내 */}
      <div className="dps-formula-info">
        <details>
          <summary>📐 DPS 공식</summary>
          <div className="formula-content">
            <p><strong>DPS</strong> = 기본공격DPS + 스킬DPS</p>
            <p><strong>기본공격DPS</strong> = 기대피해 × 공격속도 × 명중률</p>
            <p><strong>기대피해</strong> = 기본피해 × (1 + 치확 × (치피 - 1))</p>
          </div>
        </details>
      </div>
    </div>
  );
}

export function ResultPanel() {
  const stats = useBalanceStore((s) => s.stats);
  const enemy = useBalanceStore((s) => s.enemy);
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
          slotInfo={`${selectedSkill.slot} 스킬`}
        />
        {compareMode && compareResults && compareSkill && (
          <SkillResultSection
            title="비교 스킬"
            results={compareResults}
            skillName={compareSkill.name}
            skillDesc={compareSkill.desc}
            slotInfo={`${compareSkill.slot} 스킬`}
          />
        )}
      </div>
    </section>
  );
}
