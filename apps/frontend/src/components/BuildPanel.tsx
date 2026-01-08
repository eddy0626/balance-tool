import { useState } from 'react';
import { useBalanceStore } from '@/stores/useBalanceStore';
import clsx from 'clsx';

export function BuildPanel() {
  const [newBuildName, setNewBuildName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const builds = useBalanceStore((s) => s.builds);
  const isLoadingBuilds = useBalanceStore((s) => s.isLoadingBuilds);
  const buildError = useBalanceStore((s) => s.buildError);
  const clearBuildError = useBalanceStore((s) => s.clearBuildError);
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

  const handleDeleteClick = (buildId: string) => {
    setDeleteConfirmId(buildId);
  };

  const handleDeleteConfirm = async () => {
    if (deleteConfirmId) {
      await deleteBuild(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmId(null);
  };

  const buildToDelete = deleteConfirmId
    ? builds.find(b => b.id === deleteConfirmId)
    : null;

  return (
    <section className="panel build-panel">
      <div className="panel-header">
        <h2><span className="icon">💾</span> 빌드 저장</h2>
      </div>
      <div className="build-content">
        {/* 에러 표시 */}
        {buildError && (
          <div className="build-error">
            <span>{buildError}</span>
            <button className="btn-close-error" onClick={clearBuildError}>✕</button>
          </div>
        )}

        <div className="build-save">
          <input
            type="text"
            placeholder="빌드 이름"
            value={newBuildName}
            onChange={(e) => setNewBuildName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            disabled={isSaving}
            maxLength={50}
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
              <div key={build.id} className={clsx('build-item', { 'deleting': deleteConfirmId === build.id })}>
                <div className="build-info">
                  <span className="build-name">{build.name}</span>
                  <span className="build-date">
                    {new Date(build.createdAt).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="build-actions">
                  <button
                    className="btn-load"
                    onClick={() => loadBuild(build.id)}
                    disabled={deleteConfirmId !== null}
                  >
                    불러오기
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteClick(build.id)}
                    disabled={deleteConfirmId !== null}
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

        {/* 삭제 확인 다이얼로그 */}
        {deleteConfirmId && buildToDelete && (
          <div className="delete-confirm-overlay">
            <div className="delete-confirm-dialog">
              <p className="confirm-message">
                <strong>"{buildToDelete.name}"</strong> 빌드를 삭제하시겠습니까?
              </p>
              <p className="confirm-warning">이 작업은 되돌릴 수 없습니다.</p>
              <div className="confirm-actions">
                <button className="btn-cancel" onClick={handleDeleteCancel}>
                  취소
                </button>
                <button className="btn-confirm-delete" onClick={handleDeleteConfirm}>
                  삭제
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
