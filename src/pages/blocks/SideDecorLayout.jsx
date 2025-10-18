import React, { useEffect, useState } from 'react';
import '../../styles/SideDecorLayout.css';

const SideDecorLayout = ({ children }) => {
  const [decorCount, setDecorCount] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const imageHeight = 800; // базовая высота узора

    const updateDecor = () => {
      const width = window.innerWidth;

      // Управление отображением и масштабом
      if (width < 768) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
        setScale(width < 1300 ? 0.7 : 1);
      }

      // Подсчёт количества элементов
      const totalHeight = document.documentElement.scrollHeight;
      const count = Math.ceil(totalHeight / imageHeight);
      setDecorCount(count);
    };

    updateDecor();

    window.addEventListener('resize', updateDecor);
    window.addEventListener('scroll', updateDecor);

    return () => {
      window.removeEventListener('resize', updateDecor);
      window.removeEventListener('scroll', updateDecor);
    };
  }, []);

  return (
    <div className="layout-wrapper">
      {isVisible && (
        <div className="decor-container">
          {Array.from({ length: decorCount }).map((_, index) => {
            const isLeft = index % 2 !== 0;
            const imageSrc = isLeft ? 'left.png' : 'right.png';

            return (
              <img
                key={index}
                src={imageSrc}
                alt=""
                className={`decor-image ${isLeft ? 'left' : 'right'}`}
                style={{
                  top: `${index * 600}px`,
                  transform: `scale(${scale})`,
                }}
              />
            );
          })}
        </div>
      )}

      <div className="main-content">{children}</div>
    </div>
  );
};

export default SideDecorLayout;
