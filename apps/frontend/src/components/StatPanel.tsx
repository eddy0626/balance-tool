import { useBalanceStore } from '@/stores/useBalanceStore';
import type { CharacterStats } from '@shared/types';

interface StatInputProps {
  label: string;
  id: keyof CharacterStats;
  suffix?: string;
  min?: number;
  max?: number;
}

function StatInput({ label, id, suffix, min = 0, max }: StatInputProps) {
  const stats = useBalanceStore((s) => s.stats);
  const setStats = useBalanceStore((s) => s.setStats);

  return (
    <div className="stat-item">
      <label htmlFor={id}>{label}</label>
      <div className={suffix ? 'input-with-suffix' : ''}>
        <input
          type="number"
          id={id}
          value={stats[id]}
          min={min}
          max={max}
          onChange={(e) => setStats({ [id]: Number(e.target.value) })}
        />
        {suffix && <span className="suffix">{suffix}</span>}
      </div>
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
        <div className="stat-group basic">
          <h3>기본 스탯</h3>
          <StatInput label="HP (체력)" id="hp" min={1} />
          <StatInput label="ATK (공격력)" id="atk" min={1} />
          <StatInput label="DEF (방어력)" id="def" />
        </div>
        <div className="stat-group attack">
          <h3>공격 스탯</h3>
          <StatInput label="CRI (치명타 확률)" id="cri" suffix="%" max={100} />
          <StatInput label="CDMG (치명타 데미지)" id="cdmg" suffix="%" min={100} />
        </div>
        <div className="stat-group utility">
          <h3>유틸 스탯</h3>
          <StatInput label="CDR (쿨타임 감소)" id="cdr" suffix="%" max={70} />
          <StatInput label="SPD (이동 속도)" id="spd" suffix="%" min={50} max={200} />
        </div>
        <div className="stat-group survival">
          <h3>생존 스탯</h3>
          <StatInput label="VAMP (피해 흡혈)" id="vamp" suffix="%" max={30} />
        </div>
      </div>
    </section>
  );
}
