import React, { useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import quizContext from '../../context/quizContext';
import BrandLogo from '../BrandLogo/BrandLogo';
import ConfirmModal from '../ConfirmModal/ConfirmModal';

const Navbar = () => {
  const {
    lang,
    toggleLang,
    t,
    theme,
    toggleTheme,
    resetToHome,
    history,
    status,
    currentIndex,
    len,
    score,
  } = useContext(quizContext);

  const [pendingNav, setPendingNav] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const requestNavigation = (targetPath) => {
    if (status === 'active') {
      setPendingNav(targetPath);
      return;
    }
    if (targetPath === '/') {
      resetToHome();
    }
    navigate(targetPath);
  };

  const confirmNavigation = () => {
    const dest = pendingNav || '/';
    resetToHome();
    navigate(dest);
  };

  return (
    <>
      <header className="top-navbar">
        <div className="top-navbar-inner">
          <button
            type="button"
            className="brand-link"
            onClick={() => requestNavigation('/')}
            title={t.returnHomeTitle}
          >
            <BrandLogo lang={lang} size={38} showTagline />
          </button>

          <div className="nav-actions">
            <button
              type="button"
              onClick={() => requestNavigation('/leaderboard')}
              className={`nav-pill ${
                location.pathname === '/leaderboard' ? 'active' : ''
              }`}
            >
              <span>{t.leaderboard}</span>
              {history.length > 0 && (
                <span className="count-chip">{history.length}</span>
              )}
            </button>

            <button
              type="button"
              className="lang-switch-btn"
              onClick={toggleLang}
              title={t.langToggleTitle}
            >
              <span>{t.langToggleLabel}</span>
            </button>

            <button
              type="button"
              className="lang-switch-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? t.lightModeTitle : t.darkModeTitle}
            >
              <span>
                {theme === 'dark' ? t.lightModeLabel : t.darkModeLabel}
              </span>
            </button>
          </div>
        </div>
      </header>

      <ConfirmModal
        isOpen={pendingNav !== null}
        onClose={() => setPendingNav(null)}
        onConfirm={confirmNavigation}
        variant="exit"
        title={t.modalExitTitle}
        description={t.modalExitDesc}
        statsSummary={t.modalExitStats(currentIndex, len, score.rightAnswers)}
        confirmLabel={t.modalExitConfirm}
        cancelLabel={t.modalStayCancel}
      />
    </>
  );
};

export default Navbar;
