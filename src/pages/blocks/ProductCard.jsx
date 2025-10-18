import { useNavigate } from 'react-router-dom';
import { useCart } from '../CartPage';
import StyleButton from './StyleButton';
import { useState } from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import '../../styles/ProductCard.css';

const BASE_URL = "/api"; 

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [productName = '', productVolume = ''] = product?.name?.split(',') || [];


  const resolveImageUrl = (rawUrl) => {
    if (!rawUrl) return '/no-image.png';

    if (rawUrl.startsWith('/media')) {
      return `${BASE_URL}${rawUrl}`;
    }

    if (rawUrl.startsWith('http')) {
      return rawUrl;
    }

    return `${BASE_URL}/media/${rawUrl}`;
  };

  const handleClick = () => {
    navigate(`/products/${product?.id}`, { state: { product } });
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!product || !product.available || product.amount <= 0) return;

    const firstImageUrl = resolveImageUrl(product.images?.[0]?.image_url);

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: firstImageUrl,
      available: product.available,
      amount: product.amount,
      catigory: product.catigory,
      description: product.description,
    });
  };

  // --- исправленная генерация массива изображений ---
  const images =
    product?.images?.length > 0
      ? product.images.map((img) => resolveImageUrl(img.image_url))
      : [product?.image ? resolveImageUrl(product.image) : '/no-image.png'];

  const nextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="product-card" onClick={handleClick}>
      <div className="product-image-container">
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
          alt={productName}
          className="product-image fade-image"
          onError={(e) => {
            e.target.src = '/no-image.png';
          }}
        />
      </div>

      <div className="product-content">
        <div className="product-name-container">
          <h3 className="product-name">
            {productName}
            {productVolume && (
              <>
                ,<br />
                <span className="product-volume">{productVolume.trim()}</span>
              </>
            )}
          </h3>
        </div>

        <div className="product-footer">
          <p className="product-price">{product?.price || 0} ₽</p>
          <p className="product-stock">Осталось: {product?.amount || 0} шт</p>

          {product?.available ? (
            <StyleButton
              text="В корзину"
              small
              onClick={handleAddToCart}
              disabled={!product?.available}
            />
          ) : (
            <div className="not-available">Нет в наличии</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
