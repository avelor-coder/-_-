import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Header = ({ isAuthenticated = false, userInfo = null }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('expire');
    navigate('/');
  };

  const handleTariffsClick = () => {
    setIsMobileMenuOpen(false);
    navigate('/');
    setTimeout(() => {
      const tariffsSection = document.getElementById('tariffs-cards');
      if (tariffsSection) {
        tariffsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleMobileLogout = () => {
    setIsMobileMenuOpen(false);
    handleLogout();
  };

  // Блокировка скролла при открытом меню
  React.useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('mobile-menu-open');
      document.documentElement.classList.add('mobile-menu-open');
    } else {
      document.body.classList.remove('mobile-menu-open');
      document.documentElement.classList.remove('mobile-menu-open');
    }
    
    return () => {
      document.body.classList.remove('mobile-menu-open');
      document.documentElement.classList.remove('mobile-menu-open');
    };
  }, [isMobileMenuOpen]);

  return (
    <header className="header">
      <div className="container">
        <div className="header-line">
          <div className="header-logo">
            <img src="/logo.png" alt="СКАН" width="141" height="141" />
          </div>
          
          <nav className="nav">
            <Link className="nav-item" to="/">Главная</Link>
            <a className="nav-item" href="#tariffs-cards">Тарифы</a>
            <a className="nav-item" href="#">FAQ</a>
          </nav>

          {isAuthenticated ? (
            <div className="user-info">
              <div className="limits">
                <div className="limit-item">
                  <span className="limit-label">Использовано компаний</span>
                  <span className="limit-value">{userInfo?.usedCompanyCount || 34}</span>
                </div>
                <div className="limit-item">
                  <span className="limit-label">Лимит по компаниям</span>
                  <span className="limit-value green">{userInfo?.companyLimit || 100}</span>
                </div>
              </div>
              <div className="user-profile">
                <span className="user-name">Алексей А.</span>
                <button className="logout-btn" onClick={handleLogout}>Выйти</button>
                <div className="user-avatar">
                  <img src="/defolt img.jpg" alt="Аватар" />
                </div>
              </div>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link className="regtxt" to="/auth">Зарегистрироваться</Link>
              <Link className="button" to="/auth">Войти</Link>
            </div>
          )}
          
          <div className="mobile-header-right">
            {isAuthenticated && (
              <div className="mobile-user-info">
                <div className="mobile-limits">
                  <div className="mobile-limit-item">
                    <span className="mobile-limit-label">Использовано компаний</span>
                    <span className="mobile-limit-value">{userInfo?.usedCompanyCount || 34}</span>
                  </div>
                  <div className="mobile-limit-item">
                    <span className="mobile-limit-label">Лимит по компаниям</span>
                    <span className="mobile-limit-value green">{userInfo?.companyLimit || 100}</span>
                  </div>
                </div>
              </div>
            )}
            
            <button 
              className="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
        
        {isMobileMenuOpen && (
          <div className="mobile-menu-overlay">
            <div className="mobile-menu">
              <div className="mobile-menu-header">
                <img src="/footer logo.png" alt="СКАН" className="mobile-menu-logo" />
                <button 
                  className="mobile-menu-close"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  ×
                </button>
              </div>
              
              <nav className="mobile-menu-nav">
                <Link 
                  className="mobile-nav-item" 
                  to="/" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Главная
                </Link>
                <button 
                  className="mobile-nav-item mobile-nav-button" 
                  onClick={handleTariffsClick}
                >
                  Тарифы
                </button>
                <a 
                  className="mobile-nav-item" 
                  href="#" 
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  FAQ
                </a>
              </nav>
              
              <div className="mobile-menu-auth">
                {isAuthenticated ? (
                  <button 
                    className="mobile-logout-btn" 
                    onClick={handleMobileLogout}
                  >
                    Выйти
                  </button>
                ) : (
                  <>
                    <Link 
                      className="mobile-register-link" 
                      to="/auth" 
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Зарегистрироваться
                    </Link>
                    <Link 
                      className="mobile-login-btn" 
                      to="/auth" 
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Войти
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;