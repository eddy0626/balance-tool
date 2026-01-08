import { useBalanceStore } from '@/stores/useBalanceStore';
import { ENEMY_PRESETS } from '@/utils/balance';
import type { EnemyStats } from '@shared/types';
import clsx from 'clsx';

const ENEMY_TYPE_INFO: Record<EnemyStats['type'], { icon: string; color: string }> = {
  normal: { icon: '👾', color: '#88ff88' },
  elite: { icon: '👹', color: '#ffaa44' },
  boss: { icon: '💀', color: '#ff4444' },
};

export function EnemyPanel() {
  const enemy = useBalanceStore((s) => s.enemy);
  const setEnemy = useBalanceStore((s) => s.setEnemy);

  const applyPreset = (type: EnemyStats['type']) => {
    const preset = ENEMY_PRESETS[type];
    setEnemy({
      type,
      hp: preset.hp,
      def: preset.def,
      evasion: preset.evasion,
    });
  };

  const currentPreset = ENEMY_PRESETS[enemy.type];
  const typeInfo = ENEMY_TYPE_INFO[enemy.type];

  return (
    <section className="panel enemy-panel">
      <div className="panel-header">
        <h2><span className="icon">👹</span> 적 설정</h2>
      </div>

      {/* 프리셋 선택 버튼 */}
      <div className="enemy-presets">
        {(Object.keys(ENEMY_PRESETS) as EnemyStats['type'][]).map((type) => {
          const preset = ENEMY_PRESETS[type];
          const info = ENEMY_TYPE_INFO[type];
          return (
            <button
              key={type}
              className={clsx('preset-btn', { active: enemy.type === type })}
              onClick={() => applyPreset(type)}
              style={{ '--preset-color': info.color } as React.CSSProperties}
            >
              <span className="preset-icon">{info.icon}</span>
              <span className="preset-name">{preset.name}</span>
            </button>
          );
        })}
      </div>

      {/* 현재 적 정보 */}
      <div className="enemy-info-card" style={{ borderColor: typeInfo.color }}>
        <div className="enemy-info-header">
          <span className="enemy-type-badge" style={{ background: typeInfo.color }}>
            {typeInfo.icon} {currentPreset.name}
          </span>
          <span className="target-time">목표 처치: {currentPreset.targetKillTime}초</span>
        </div>
      </div>

      {/* 세부 스탯 조정 */}
      <div className="enemy-stats">
        <div className="stat-item">
          <label htmlFor="enemy-hp">
            <span className="stat-icon">❤️</span> HP
          </label>
          <input
            type="number"
            id="enemy-hp"
            value={enemy.hp}
            min={1}
            onChange={(e) => setEnemy({ hp: Number(e.target.value) })}
          />
        </div>
        <div className="stat-item">
          <label htmlFor="enemy-def">
            <span className="stat-icon">🛡️</span> DEF
          </label>
          <input
            type="number"
            id="enemy-def"
            value={enemy.def}
            min={0}
            onChange={(e) => setEnemy({ def: Number(e.target.value) })}
          />
        </div>
        <div className="stat-item">
          <label htmlFor="enemy-evasion">
            <span className="stat-icon">💨</span> 회피
          </label>
          <input
            type="number"
            id="enemy-evasion"
            value={enemy.evasion}
            min={0}
            onChange={(e) => setEnemy({ evasion: Number(e.target.value) })}
          />
        </div>
      </div>

      {/* 프리셋 기준값 안내 */}
      <div className="preset-reference">
        <small>* 스탯을 수동으로 조정하면 프리셋 기준값과 달라집니다</small>
        <div className="preset-values">
          <span>프리셋 기준: HP {currentPreset.hp} / DEF {currentPreset.def} / 회피 {currentPreset.evasion}</span>
        </div>
      </div>
    </section>
  );
}
