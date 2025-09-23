import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const AuthPage = () => {
  const [formData, setFormData] = useState({ login: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const expire = localStorage.getItem('expire');
    
    if (token && expire && new Date(expire) > new Date()) {
      navigate('/search');
    }
  }, [navigate]);

  const validateInn = (inn) => {
    if (typeof inn === 'number') {
      inn = inn.toString();
    } else if (typeof inn !== 'string') {
      inn = '';
    }
    
    if (!inn.length) return false;
    if (/[^0-9]/.test(inn)) return false;
    if ([10, 12].indexOf(inn.length) === -1) return false;
    
    const checkDigit = (inn, coefficients) => {
      let n = 0;
      for (let i in coefficients) {
        n += coefficients[i] * inn[i];
      }
      return parseInt(n % 11 % 10);
    };
    
    switch (inn.length) {
      case 10:
        const n10 = checkDigit(inn, [2, 4, 10, 3, 5, 9, 4, 6, 8]);
        return n10 === parseInt(inn[9]);
      case 12:
        const n11 = checkDigit(inn, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
        const n12 = checkDigit(inn, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
        return (n11 === parseInt(inn[10])) && (n12 === parseInt(inn[11]));
      default:
        return false;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'login' && value) {
      const validPattern = /^(\+)?[0-9\s\-\(\)]*$/;
      if (!validPattern.test(value)) {
        setErrors(prev => ({ ...prev, login: true }));
      } else {
        setErrors(prev => ({ ...prev, login: false }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    
    if (!formData.login.trim()) {
      newErrors.login = true;
    }
    
    if (!formData.password.trim()) {
      newErrors.password = true;
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch('https://gateway.scan-interfax.ru/api/v1/account/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          login: formData.login,
          password: formData.password
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('expire', data.expire);
        navigate('/search');
      } else {
        setErrors({ password: true });
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrors({ password: true });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Header />
      
      <main className="main">
        <div className="container">
          <div className="auth-content">
            <div className="auth-left">
              <h1 className="auth-title">
                для оформления подписки <br /> на тариф, необходимо <br /> авторизоваться.
              </h1>
              <div className="auth-image">
                <img src="/Characters.png" alt="Авторизация" width="400" height="300" />
              </div>
            </div>

            <div className="auth-right">
              <div className="login-form-container">
                <div className="lock-icon">
                  <img src="/lock icon.png" alt="Замок" width="75" height="92" />
                </div>
                
                <div className="form-tabs">
                  <button className="tab-button active">Войти</button>
                  <button className="tab-button">Зарегистрироваться</button>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                  <div className={`form-group ${errors.login ? 'error' : ''}`}>
                    <label htmlFor="login">Логин или номер телефона:</label>
                    <input
                      type="text"
                      id="login"
                      name="login"
                      value={formData.login}
                      onChange={handleInputChange}
                    />
                    <div className="error-message">Введите корректные данные</div>
                  </div>

                  <div className={`form-group ${errors.password ? 'error' : ''}`}>
                    <label htmlFor="password">Пароль:</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                    />
                    <div className="error-message">Неправильный пароль</div>
                  </div>

                  <button type="submit" className="submit-button" disabled={isLoading}>
                    {isLoading ? 'Вход...' : 'Войти'}
                  </button>
                  
                  <a href="#" className="forgot-password">Восстановить пароль</a>
                </form>

                <div className="social-login">
                  <p>Войти через:</p>
                  <div className="social-buttons">
                    <button className="social-btn-google">
                      <img src="/google icon.svg" alt="Google" />
                    </button>
                    <button className="social-btn-facebook">
                      <img src="/facebook icon.svg" alt="Facebook" />
                    </button>
                    <button className="social-btn-yandex">
                      <img src="/yandex icon.svg" alt="Яндекс" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AuthPage;