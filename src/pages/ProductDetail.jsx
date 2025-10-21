import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import StyleButton from './blocks/StyleButton';
import '../styles/ProductDetail.css';
import SideDecorLayout from "./blocks/SideDecorLayout";
import { LeftOutlined, RightOutlined } from '@ant-design/icons';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const ProductDetail = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;

  if (!product) {
    navigate('/catalog', { replace: true });
    return null;
  }

  const [productName, productVolume] = product.name.split(',');

  // Универсальная функция для получения корректного URL изображения
  const resolveImageUrl = (rawUrl) => {
    if (!rawUrl) return '/no-image.png';

    // Если путь начинается с /media — отдаём через FastAPI
    if (rawUrl.startsWith('/media')) {
      return `${BASE_URL}${rawUrl}`;
    }

    // Абсолютные ссылки (например, CDN)
    if (rawUrl.startsWith('http')) {
      return rawUrl;
    }

    // Остальные — через API (на будущее)
    return `${BASE_URL}/api${rawUrl}`;
  };

  // Берём все изображения
  const images =
    product?.images?.length > 0
      ? product.images.map((img) => resolveImageUrl(img.image_url))
      : ['/no-image.png'];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <SideDecorLayout>
      <div className="page-content-wrapper">
        <div className="product-detail-container">
          <div className="breadcrumbs">
            <span onClick={() => navigate('/')}>Главная страница</span>
            <span> / </span>
            <span onClick={() => navigate('/catalog')}>Каталог</span>
            <span> / </span>
            <span>{product.name}</span>
          </div>

          <div className="product-main">
            {/* Галерея изображений */}
            <div className="product-gallery">
              {images.length > 1 && (
                <>
                  <button className="image-nav left" onClick={prevImage}>
                    <LeftOutlined />
                  </button>
                  <button className="image-nav right" onClick={nextImage}>
                    <RightOutlined />
                  </button>
                </>
              )}
              <img
                key={currentImageIndex}
                src={images[currentImageIndex]}
                alt={product.name}
                className="main-image fade-image"
                onError={(e) => {
                  e.target.src = '/no-image.png';
                }}
              />
            </div>

            {/* Информация о товаре */}
            <div className="product-info">
              <h1 className="product-title">
                {productName}
                {productVolume && (
                  <>
                    ,<br />
                    <span className="product-volume">{productVolume}</span>
                  </>
                )}
              </h1>

              <div className="product-description">
                {product.description?.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="product-actions">
                <div className="product-price">{product.price} Руб</div>
                {product.available ? (
                  <StyleButton text="Добавить в корзину" fullWidth />
                ) : (
                  <div className="not-available">Нет в наличии</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SideDecorLayout>
  );
};

export default ProductDetail;
