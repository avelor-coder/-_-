import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const HomePage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const navigate = useNavigate();

  const cards = [
    {
      image: '/card1.png',
      title: 'Высокая и оперативная скорость <br /> обработки заявки',
      alt: 'Скорость'
    },
    {
      image: '/card2.png', 
      title: 'Огромная комплексная база <br /> данных, обеспечивающая <br /> объективный ответ на запрос',
      alt: 'База данных'
    },
    {
      image: '/card3.png',
      title: 'Защита конфеденциальных сведений, <br /> не подлежащих разглашению по <br /> федеральному законодательству',
      alt: 'Защита'
    }
  ];

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const expire = localStorage.getItem('expire');
    
    if (token && expire && new Date(expire) > new Date()) {
      setIsAuthenticated(true);
    }

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % cards.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const getCardPosition = (cardIndex) => {
    const positions = [-415, 15, 445];
    const visibleIndex = (cardIndex - currentSlide + cards.length) % cards.length;
    return positions[visibleIndex] || 875;
  };

  const handleRequestData = () => {
    if (isAuthenticated) {
      navigate('/search');
    } else {
      navigate('/auth');
    }
  };

  return (
    <div>
      <Header isAuthenticated={isAuthenticated} />
      
      <div className="header-down">
        <div className="container">
          <div className="header-title">
            сервис по поиску <br /> публикаций <br /> о компании <br /> по его ИНН
          </div>
          <div className="header-down-img">
            <img src="/header-img.jpg" alt="" width="629" height="593" />
          </div>
          <div className="header-sudtitle">
            Комплексный анализ публикаций, получение данных <br /> в формате PDF на электронную почту.
            <div className="header-btn">
              <button 
                className="header-button" 
                onClick={handleRequestData}
                style={{ display: isAuthenticated ? 'block' : 'none' }}
              >
                Запросить данные
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="body-txt">
        почему именно мы
      </div>

      <div className="cards">
        <div className="container">
          <div className="carousel-wrapper">
            <div className="arrow">
              <img 
                className="l-arrow-img" 
                src="/l arrow.png" 
                alt="Стрелка влево" 
                onClick={nextSlide}
              />
              <img 
                className="r-arrow-img" 
                src="/r arrow.png" 
                alt="Стрелка вправо" 
                onClick={prevSlide}
              />
            </div>
          </div>

          <div className="cards-holder">
            {cards.map((card, index) => (
              <div 
                key={index} 
                className="card" 
                style={{ 
                  transform: `translateX(${getCardPosition(index)}px)`,
                  position: 'absolute'
                }}
              >
                <div className="card-image">
                  <img className="card-img" src={card.image} alt={card.alt} />
                </div>
                <div className="card-title" dangerouslySetInnerHTML={{ __html: card.title }} />
              </div>
            ))}
          </div>
          {windowWidth <= 768 && (
            <div className="mobile-vector">
              <img src="/Group 14.png" alt="Декор" style={{maxWidth: '100%', height: 'auto', marginTop: '20px'}} />
            </div>
          )}
        </div>
        <img className="vector" src="/Group 14.svg" alt="Декор" />
      </div>

      <div className="tariffs-title">
        наши тарифы
      </div>

      <div className="tariffs-cards" id="tariffs-cards">
        <div className="container">
          <div className="tariffs-cards-holder">
            <div className="tariffs-card1">
              <div className="rectangle1"></div>
              <div className="current-tariff">Текущий тариф</div>
              <div className="price1">799₽</div>
              <div className="price1-discount">1200₽</div>
              <div className="installment-plan1">или 150 ₽/мес. при рассрочке на 24 мес.</div>
              <div className="the-rate-includes">В тариф входит:</div>
              <div className="enumeration">
                <div className="enumeration-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-1">Безлимитная история запросов</div>
                <div className="enumeration2-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-2">Безопасная сделка</div>
                <div className="enumeration3-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-3">Поддержка 24/7</div>
              </div>
              <button className="button1">Перейти в личный кабинет</button>
              <div className="tariffs-card-image">
                <img className="tariffs-card-img" src="/tariffs1.svg" alt="Beginner" />
              </div>
              <div className="tariffs-card-title">Beginner</div>
              <div className="tariffs-card-desc">Для небольшого исследования</div>
            </div>

            <div className="tariffs-card2">
              <div className="rectangle2"></div>
              <div className="price2">1 299 ₽</div>
              <div className="price2-discount">2 600 ₽</div>
              <div className="installment-plan2">или 279 ₽/мес. при рассрочке на 24 мес.</div>
              <div className="the-rate-includes">В тариф входит:</div>
              <div className="enumeration2">
                <div className="enumeration-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-1">Все пункты тарифа Beginner</div>
                <div className="enumeration2-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-2">Экспорт истории</div>
                <div className="enumeration3-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-3">Рекомендации по приоритетам</div>
              </div>
              <button className="button2">Подробнее</button>
              <div className="tariffs-card-image">
                <img className="tariffs-card-img" src="/tariffs2.svg" alt="Pro" />
              </div>
              <div className="tariffs-card-title">Pro</div>
              <div className="tariffs-card-desc">Для HR и фрилансеров</div>
            </div>

            <div className="tariffs-card3">
              <div className="rectangle3"></div>
              <div className="price3">2 379 ₽</div>
              <div className="price3-discount">3 700 ₽</div>
              <div className="the-rate-includes">В тариф входит:</div>
              <div className="enumeration2">
                <div className="enumeration-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-1">Все пункты тарифа Pro</div>
                <div className="enumeration2-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-2">Безлимитное количество запросов</div>
                <div className="enumeration3-img">
                  <img src="/check mark.png" width="20" height="20" alt="Галочка" />
                </div>
                <div className="enumeration-1-3">Приоритетная поддержка</div>
              </div>
              <button className="button2">Подробнее</button>
              <div className="tariffs-card-image">
                <img className="tariffs-card-img" src="/tariffs3.svg" alt="Business" />
              </div>
              <div className="tariffs-card-title3">Business</div>
              <div className="tariffs-card-desc3">Для корпоративных клиентов</div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HomePage;