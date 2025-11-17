import React from "react";
import './RecipeCard.css';

const RecipeCard = ({ recipe }) => {
  return (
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
            {recipe.author.avatar ? (
              <img src={recipe.author.avatar} alt={recipe.author.name} />
            ) : (
              <div className="avatar-placeholder">{recipe.author.name.charAt(0)}</div>
            )}
          </div>
          <span className="author-name">{recipe.author.name}</span>
        </div>
      </div>
    </div>
  );
}

export default RecipeCard;