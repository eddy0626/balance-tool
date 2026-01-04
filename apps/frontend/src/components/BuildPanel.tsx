import { useState } from 'react';
import { useBalanceStore } from '@/stores/useBalanceStore';

export function BuildPanel() {
  const [newBuildName, setNewBuildName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const builds = useBalanceStore((s) => s.builds);
  const isLoadingBuilds = useBalanceStore((s) => s.isLoadingBuilds);
  const saveBuild = useBalanceStore((s) => s.saveBuild);
  const loadBuild = useBalanceStore((s) => s.loadBuild);
  const deleteBuild = useBalanceStore((s) => s.deleteBuild);

  const handleSave = async () => {
    if (newBuildName.trim() && !isSaving) {
      setIsSaving(true);
      try {
        await saveBuild(newBuildName.trim());
        setNewBuildName('');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleDelete = async (buildId: string) => {
    await deleteBuild(buildId);
  };

  return (
    <section className="panel build-panel">
      <div className="panel-header">
        <h2><span className="icon">💾</span> 빌드 저장</h2>
      </div>
      <div className="build-content">
        <div className="build-save">
          <input
            type="text"
            placeholder="빌드 이름"
            value={newBuildName}
            onChange={(e) => setNewBuildName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            disabled={isSaving}
          />
          <button
            className="btn-save"
            onClick={handleSave}
            disabled={isSaving || !newBuildName.trim()}
          >
            {isSaving ? '저장 중...' : '저장'}
          </button>
        </div>
        {isLoadingBuilds ? (
          <p className="build-loading">빌드 로딩 중...</p>
        ) : builds.length > 0 ? (
          <div className="build-list">
            {builds.map((build) => (
              <div key={build.id} className="build-item">
                <div className="build-info">
                  <span className="build-name">{build.name}</span>
                  <span className="build-date">
                    {new Date(build.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="build-actions">
                  <button
                    className="btn-load"
                    onClick={() => loadBuild(build.id)}
                  >
                    불러오기
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(build.id)}
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="build-empty">저장된 빌드가 없습니다</p>
        )}
      </div>
    </section>
  );
}
