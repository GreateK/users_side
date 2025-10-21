import React, { useState, useEffect } from 'react';
import ProductCard from './blocks/ProductCard';
import '../styles/catalog.css';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const CatalogPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          fetch(`${BASE_URL}/products/`),
          fetch(`${BASE_URL}/categories/`)
        ]);

        if (!productsResponse.ok || !categoriesResponse.ok) {
          throw new Error('Ошибка загрузки данных');
        }

        const productsData = await productsResponse.json();
        const categoriesData = await categoriesResponse.json();

        setProducts(productsData);
        setCategories(categoriesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;

  const productsByCategory = products.reduce((acc, product) => {
    const category = product.catigory;
    if (!acc[category]) acc[category] = [];
    acc[category].push(product);
    return acc;
  }, {});

  const sortedCategories = categories
    .filter(category => productsByCategory[category.id]?.length > 0)
    .sort((a, b) => a.id - b.id);

  return (
    <div className="catalog">
      {sortedCategories.map((category) => (
        <div key={category.id} className="category-section">
          <h3 className="category-title">{category.tittle}</h3>
          <div className="products-grid">
            {productsByCategory[category.id].map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CatalogPage;
