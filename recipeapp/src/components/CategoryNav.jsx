import React, { useState } from 'react';
import './CategoryNav.css';

const CategoryNav = ({ onCategoryChange }) => {
  const [activeCategory, setActiveCategory] = useState('All recipes');

  const categories = [
    'All recipes',
    'Weeknight Dinners',
    'Easy Lunches',
    'Family Favourites'
  ];

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    if (onCategoryChange) {
      onCategoryChange(category);
    }
  };

  return (
    <nav className="category-nav">
      <div className="category-nav-container">
        {categories.map((category) => (
          <button
            key={category}
            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
            onClick={() => handleCategoryClick(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default CategoryNav;
