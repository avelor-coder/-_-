import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-logo">
          <img src="/footer logo.png" width="141" height="141" alt="СКАН" />
        </div>
        <div className="contacts-wrapper">
          <div className="contacts">
            г. Москва, Цветной б-р, 40<br />
            +7 495 771 21 11<br />
            info@skan.ru
          </div>
          <div className="copyright">
            Copyright. 2022
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;