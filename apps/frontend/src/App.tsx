import { useEffect } from 'react';
import { StatPanel, EnemyPanel, ResultPanel, BuildPanel, MainSkillPanel } from '@/components';
import { useSkillsStore } from '@/stores/useSkillsStore';
import { useBalanceStore } from '@/stores/useBalanceStore';
import './styles/global.css';

export function App() {
  const fetchSkills = useSkillsStore((s) => s.fetchSkills);
  const fetchBuilds = useBalanceStore((s) => s.fetchBuilds);
  const isOnline = useSkillsStore((s) => s.isOnline);

  // Fetch data from API on mount
  useEffect(() => {
    fetchSkills();
    fetchBuilds();
  }, [fetchSkills, fetchBuilds]);

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <h1 className="logo">
            <span className="logo-icon">⚔️</span>
            스킬 밸런스 도구
            <span className="version">v2.1</span>
          </h1>
          <p className="subtitle">
            스킬 시스템 기획서 기반 데미지 시뮬레이터 (등급 시스템 포함)
            {isOnline && <span className="api-status"> | API 연결됨</span>}
          </p>
        </div>
      </header>

      {/* Main Skills with Grade System */}
      <MainSkillPanel />

      <main className="main-content">
        <div className="left-column">
          <StatPanel />
          <EnemyPanel />
          <BuildPanel />
        </div>
        <div className="right-column">
          <ResultPanel />
        </div>
      </main>

      <footer className="footer">
        <p>스킬 시스템 기획서 v2.1 기반 | React + TypeScript + API (등급 시스템)</p>
      </footer>
    </div>
  );
}
