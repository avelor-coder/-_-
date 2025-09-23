import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const ResultsPage = () => {
  const [histogramData, setHistogramData] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [visibleDocuments, setVisibleDocuments] = useState(10);
  const [documentImages, setDocumentImages] = useState({});
  const [documentDescriptions, setDocumentDescriptions] = useState({});
  const navigate = useNavigate();
  const tableRef = useRef(null);

  const fetchImageFromUrl = async (url) => {
    try {
      const response = await fetch(`https://api.linkpreview.net/?key=demo&q=${encodeURIComponent(url)}`);
      const data = await response.json();
      return {
        image: data.image || '/defolt img.jpg',
        description: data.description || ''
      };
    } catch (error) {
      return {
        image: '/defolt img.jpg',
        description: ''
      };
    }
  };

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollButtons = () => {
    if (tableRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tableRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth);
    }
  };

  const scrollTable = (direction) => {
    if (tableRef.current) {
      const scrollAmount = 142; // ширина ячейки (100px) + граница (2px) + 40px
      const currentScroll = tableRef.current.scrollLeft;
      const newScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      tableRef.current.scrollTo({
        left: newScroll,
        behavior: 'smooth'
      });
      
      setTimeout(checkScrollButtons, 300);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const expire = localStorage.getItem('expire');
    
    if (!token || !expire || new Date(expire) <= new Date()) {
      navigate('/auth');
      return;
    }

    const savedHistogramData = localStorage.getItem('histogramData');
    if (savedHistogramData) {
      setHistogramData(JSON.parse(savedHistogramData));
      loadDocuments();
    } else {
      navigate('/search');
    }
    
    setIsLoading(false);
  }, [navigate]);

  useEffect(() => {
    if (histogramData) {
      setTimeout(checkScrollButtons, 100);
    }
  }, [histogramData]);

  const loadDocuments = async () => {
    setLoadingDocuments(true);
    const token = localStorage.getItem('accessToken');
    const searchData = JSON.parse(localStorage.getItem('searchData'));
    
    try {
      // Получаем список публикаций
      const publicationsResponse = await fetch('https://gateway.scan-interfax.ru/api/v1/objectsearch', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(searchData)
      });
      
      if (publicationsResponse.ok) {
        const publicationsData = await publicationsResponse.json();
        
        if (publicationsData.items && publicationsData.items.length > 0) {
          // Получаем документы по ID
          const ids = publicationsData.items.slice(0, 100).map(item => item.encodedId);
          
          const documentsResponse = await fetch('https://gateway.scan-interfax.ru/api/v1/documents', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({ ids })
          });
          
          if (documentsResponse.ok) {
            const documentsData = await documentsResponse.json();
            setDocuments(documentsData);
            

          }
        }
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoadingDocuments(false);
    }
  };

  const showMoreDocuments = () => {
    setVisibleDocuments(prev => prev + 10);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Дата неизвестна';
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const getTonalityClass = (tonality) => {
    switch (tonality) {
      case 'positive': return 'positive';
      case 'negative': return 'negative';
      default: return 'neutral';
    }
  };

  const getTonalityText = (tonality) => {
    switch (tonality) {
      case 'positive': return 'Позитивная';
      case 'negative': return 'Негативная';
      default: return 'Нейтральная';
    }
  };

  if (isLoading) {
    return (
      <div>
        <Header isAuthenticated={true} />
        <div className="loading-container">
          <img src="/loading.png" alt="Загрузка..." />
          <p>Загружаем данные...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Header isAuthenticated={true} />
      
      <main className="main">
        <div className="container">
          <div className="results-header">
            <div className="results-title-section">
              <h1 className="results-title">
                ищем. скоро <br />
                будут результаты
              </h1>
              <p className="results-subtitle">
                Поиск может занять некоторое время,<br />
                просим сохранять терпение.
              </p>
            </div>
            <div className="results-image">
              <img src="/issuance img.svg" alt="Поиск результатов" />
            </div>
          </div>

          {histogramData && (
            <div className="summary-section">
              <h2 className="summary-title">Общая сводка</h2>
              <p className="summary-subtitle">Найдено {histogramData.data?.[0]?.histogramType === 'totalDocuments' ? 
                histogramData.data[0].data.reduce((sum, item) => sum + item.value, 0) : 0} вариантов</p>
              
              <div className="summary-table-wrapper">
                <button 
                  className="table-arrow table-arrow-left" 
                  onClick={() => scrollTable('left')}
                  style={{ opacity: canScrollLeft ? 1 : 0.3 }}
                >
                  <img src="/l arrow.png" alt="Предыдущий" />
                </button>
                
                <div className="table-wrapper">
                  <div className="fixed-column">
                    <div className="table-cell-header table-cell-period">Период</div>
                    <div className="table-cell-label">Всего</div>
                    <div className="table-cell-label">Риски</div>
                  </div>
                  <div className="summary-table-container" ref={tableRef} onScroll={checkScrollButtons}>
                    <div className="summary-table">
                      <div className="table-row table-header">
                        {histogramData.data?.[0]?.data?.map((item, index) => (
                          <div key={index} className="table-cell-header table-cell-date">
                            {formatDate(item.date)}
                          </div>
                        ))}
                      </div>
                      <div className="table-row">
                        {histogramData.data?.[0]?.data?.map((item, index) => (
                          <div key={index} className="table-cell-data">{item.value}</div>
                        ))}
                      </div>
                      <div className="table-row">
                        {histogramData.data?.[0]?.data?.map((item, index) => (
                          <div key={index} className="table-cell-data">
                            {histogramData.data?.[1]?.data?.[index]?.value || 0}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                <button 
                  className="table-arrow table-arrow-right" 
                  onClick={() => scrollTable('right')}
                  style={{ opacity: canScrollRight ? 1 : 0.3 }}
                >
                  <img src="/r arrow.png" alt="Следующий" />
                </button>
              </div>
            </div>
          )}

          <div className="documents-section">
            <h2 className="documents-title">Список документов</h2>
            
            {loadingDocuments ? (
              <div className="loading-documents">
                <img src="/loading.png" alt="Загрузка документов..." />
                <p>Загружаем документы...</p>
              </div>
            ) : (
              <>
                <div className="documents-list">
                  {documents.slice(0, visibleDocuments).map((doc, index) => (
                    <div key={index} className="document-card">
                      <div className="document-header">
                        <span className="document-date">{formatDate(doc.ok?.issueDate)}</span>
                        <a href={doc.ok?.url} target="_blank" rel="noopener noreferrer" className="document-source">
                          {doc.ok?.source?.name || 'Неизвестный источник'}
                        </a>
                      </div>
                      
                      <h3 className="document-title">
                        {doc.ok?.title?.text || 'Без заголовка'}
                      </h3>
                      
                      <div className="document-tags">
                        <span className={`tonality-tag ${getTonalityClass(doc.ok?.attributes?.tonality)}`}>
                          {getTonalityText(doc.ok?.attributes?.tonality)}
                        </span>
                      </div>
                      
                      <div className="document-content">
                        <img 
                          src={(() => {
                            if (doc.ok?.content?.markup) {
                              const imgMatch = doc.ok.content.markup.match(/src=["']([^"']+)["']/i);
                              if (imgMatch && imgMatch[1]) {
                                return imgMatch[1];
                              }
                            }
                            return '/defolt img.jpg';
                          })()} 
                          alt="Изображение документа" 
                          className="document-image"
                          onError={(e) => {
                            e.target.src = '/defolt img.jpg';
                          }}
                        />
                        <div className="document-text">
                          <p>{doc.ok?.content?.markup ? 
                            (() => {
                              const cleanText = doc.ok.content.markup
                                .replace(/<[^>]*>/g, '')
                                .replace(/&lt;[^&]*&gt;/g, '')
                                .replace(/&[^;]+;/g, '')
                                .replace(/\s+/g, ' ')
                                .trim();
                              
                              const sentences = cleanText.split(/\. /);
                              const firstTwoParagraphs = sentences.slice(0, 6).join('. ');
                              
                              return firstTwoParagraphs.length > 400 ? 
                                firstTwoParagraphs.substring(0, 400) + '...' : 
                                firstTwoParagraphs + (firstTwoParagraphs.endsWith('.') ? '' : '.');
                            })()
                            : 'Содержание недоступно'
                          }</p>
                        </div>
                      </div>
                      
                      <div className="document-footer">
                        <a href={doc.ok?.url} target="_blank" rel="noopener noreferrer" className="read-source-btn">
                          Читать в источнике
                        </a>
                        <span className="document-words">
                          {doc.ok?.attributes?.wordCount || 0} слов
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                
                {visibleDocuments < documents.length && (
                  <button className="show-more-btn" onClick={showMoreDocuments}>
                    Показать больше
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ResultsPage;