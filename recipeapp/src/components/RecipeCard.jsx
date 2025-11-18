import React from "react";
import { Link } from 'react-router-dom';
import './RecipeCard.css';

const RecipeCard = ({ recipe }) => {
  return (
    <Link to={`/recipe/${recipe._id || recipe.id}`} className="recipe-card-link">
      <div className="recipe-card">
        <div className="recipe-image">
          <img src={recipe.image} alt={recipe.title} />
        </div>

        <div className="recipe-content">
          <h3 className="recipe-title">{recipe.title}</h3>

          <div className="recipe-meta">
            <svg className="clock-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M8 4v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <span className="cook-time">{recipe.cookTime}</span>
          </div>

          <div className="recipe-author">
            <div className="author-avatar">
              {recipe.user?.avatar ? (
                <img src={recipe.user.avatar} alt={recipe.user.name || recipe.user.username} />
              ) : (
                <div className="avatar-placeholder">
                  {(recipe.user?.name || recipe.user?.username || '?').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <span className="author-name">{recipe.user?.name || recipe.user?.username || 'Unknown'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default RecipeCard;