import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const SearchPage = () => {
  const [formData, setFormData] = useState({
    inn: '',
    tonality: 'any',
    documents: '',
    dateStart: '',
    dateEnd: '',
    maxCompleteness: false,
    businessMentions: false,
    mainRole: false,
    riskFactors: false,
    techNews: false,
    announcements: false,
    newsSummary: false
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const expire = localStorage.getItem('expire');
    
    if (!token || !expire || new Date(expire) <= new Date()) {
      navigate('/auth');
    } else {
      setIsAuthenticated(true);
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

  const validateDocuments = (value) => {
    const num = parseInt(value);
    return !isNaN(num) && num >= 1 && num <= 1000;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Валидация в реальном времени
    if (name === 'inn') {
      if (value && !validateInn(value)) {
        setErrors(prev => ({ ...prev, inn: true }));
      } else {
        setErrors(prev => ({ ...prev, inn: false }));
      }
    }

    if (name === 'documents') {
      if (value && !validateDocuments(value)) {
        setErrors(prev => ({ ...prev, documents: true }));
      } else {
        setErrors(prev => ({ ...prev, documents: false }));
      }
    }
  };

  const isFormValid = () => {
    const { inn, documents, dateStart, dateEnd } = formData;
    return inn && documents && dateStart && dateEnd && 
           validateInn(inn) && validateDocuments(documents) &&
           !errors.inn && !errors.documents;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isFormValid()) return;
    
    setIsLoading(true);
    
    const token = localStorage.getItem('accessToken');
    
    const requestBody = {
      "issueDateInterval": {
        "startDate": formData.dateStart + "T00:00:00+03:00",
        "endDate": formData.dateEnd + "T23:59:59+03:00"
      },
      "searchContext": {
        "targetSearchEntitiesContext": {
          "targetSearchEntities": [{
            "type": "company",
            "sparkId": null,
            "entityId": null,
            "inn": parseInt(formData.inn),
            "maxFullness": formData.maxCompleteness,
            "inBusinessNews": formData.businessMentions
          }],
          "onlyMainRole": formData.mainRole,
          "tonality": formData.tonality,
          "onlyWithRiskFactors": formData.riskFactors,
          "riskFactors": { "and": [], "or": [], "not": [] },
          "themes": { "and": [], "or": [], "not": [] }
        },
        "themesFilter": { "and": [], "or": [], "not": [] }
      },
      "searchArea": {
        "includedSources": [],
        "excludedSources": [],
        "includedSourceGroups": [],
        "excludedSourceGroups": []
      },
      "attributeFilters": {
        "excludeTechNews": !formData.techNews,
        "excludeAnnouncements": !formData.announcements,
        "excludeDigests": !formData.newsSummary
      },
      "similarMode": "duplicates",
      "limit": parseInt(formData.documents),
      "sortType": "sourceInfluence",
      "sortDirectionType": "desc",
      "intervalType": "month",
      "histogramTypes": ["totalDocuments", "riskFactors"]
    };
    
    try {
      // Сохраняем данные поиска для страницы результатов
      localStorage.setItem('searchData', JSON.stringify(requestBody));
      
      const response = await fetch('https://gateway.scan-interfax.ru/api/v1/objectsearch/histograms', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });
      
      if (response.ok) {
        const histogramData = await response.json();
        localStorage.setItem('histogramData', JSON.stringify(histogramData));
        navigate('/results');
      } else {
        alert('Ошибка при выполнении поиска');
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Ошибка при выполнении поиска');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div>
      <Header isAuthenticated={true} />
      
      <main className="main">
        <div className="container">
          <div className="search-content">
            <div className="search-left">
              <h1 className="search-title">
                найдите необходимые <br />
                данные в пару кликов.
              </h1>
              <p className="search-subtitle">
                Задайте параметры поиска.<br />
                Чем больше заполните, тем точнее поиск
              </p>

              <form className="search-form" onSubmit={handleSubmit}>
                <div className="form-layout">
                  <div className="form-left">
                    <div className={`form-group ${errors.inn ? 'error' : ''}`}>
                      <label htmlFor="inn">ИНН компании <span className="required-asterisk">*</span></label>
                      <input
                        type="text"
                        id="inn"
                        name="inn"
                        placeholder="10 цифр"
                        value={formData.inn}
                        onChange={handleInputChange}
                      />
                      <div className="error-message">Введите корректные данные</div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="tonality">Тональность</label>
                      <select
                        id="tonality"
                        name="tonality"
                        value={formData.tonality}
                        onChange={handleInputChange}
                      >
                        <option value="any">Любая</option>
                        <option value="positive">Позитивная</option>
                        <option value="negative">Негативная</option>
                      </select>
                    </div>

                    <div className={`form-group ${errors.documents ? 'error' : ''}`}>
                      <label htmlFor="documents">Количество документов в выдаче <span className="required-asterisk">*</span></label>
                      <input
                        type="number"
                        id="documents"
                        name="documents"
                        placeholder="От 1 до 1000"
                        min="1"
                        max="1000"
                        value={formData.documents}
                        onChange={handleInputChange}
                      />
                      <div className="error-message">Введите корректные данные</div>
                    </div>

                    <div className="form-group date-range">
                      <label>Диапазон поиска <span className="required-asterisk">*</span></label>
                      <div className="date-inputs">
                        <input
                          type="date"
                          id="dateStart"
                          name="dateStart"
                          placeholder="Дата начала"
                          value={formData.dateStart}
                          onChange={handleInputChange}
                        />
                        <input
                          type="date"
                          id="dateEnd"
                          name="dateEnd"
                          placeholder="Дата конца"
                          value={formData.dateEnd}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-right">
                    <div className="checkboxes">
                      {[
                        { name: 'maxCompleteness', label: 'Признак максимальной полноты' },
                        { name: 'businessMentions', label: 'Упоминания в бизнес-контексте' },
                        { name: 'mainRole', label: 'Главная роль в публикации' },
                        { name: 'riskFactors', label: 'Публикации только с риск-факторами' },
                        { name: 'techNews', label: 'Включать технические новости рынков' },
                        { name: 'announcements', label: 'Включать анонсы и календари' },
                        { name: 'newsSummary', label: 'Включать сводки новостей' }
                      ].map(({ name, label }) => (
                        <label key={name} className="checkbox-item">
                          <input
                            type="checkbox"
                            name={name}
                            checked={formData[name]}
                            onChange={handleInputChange}
                          />
                          <span className="checkmark"></span>
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                    
                    <div className="form-actions-right">
                      <button
                        type="submit"
                        className={`search-button ${!isFormValid() ? 'disabled' : ''}`}
                        disabled={!isFormValid() || isLoading}
                      >
                        {isLoading ? 'Поиск...' : 'Поиск'}
                      </button>
                      <p className="required-note">* Обязательные к заполнению поля</p>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="search-right">
              <div className="decorative-icons">
                <img src="/Document.svg" alt="Документ" className="doc-icon" />
                <img src="/Folders.svg" alt="Папки" className="folders-icon" />
              </div>
              <div className="search-image">
                <img src="/search img.png" alt="Поиск документов" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SearchPage;