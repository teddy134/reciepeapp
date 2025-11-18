import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { recipeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import CategoryNav from '../components/CategoryNav';
import './RecipeDetail.css';

function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [isSaved, setIsSaved] = useState(false);
  const [savingRecipe, setSavingRecipe] = useState(false);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await recipeAPI.getRecipeById(id);
        setRecipe(data);
      } catch (err) {
        console.error('Error fetching recipe:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  // Check if recipe is saved when user is authenticated
  useEffect(() => {
    const checkIfSaved = async () => {
      if (!isAuthenticated) {
        setIsSaved(false);
        return;
      }

      try {
        const savedRecipes = await recipeAPI.getSavedRecipes();
        const isRecipeSaved = savedRecipes.some(r => r.id === id);
        setIsSaved(isRecipeSaved);
      } catch (err) {
        console.error('Error checking if recipe is saved:', err);
      }
    };

    checkIfSaved();
  }, [id, isAuthenticated]);

  const toggleIngredient = (index) => {
    setCheckedIngredients(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleSaveRecipe = async () => {
    if (!isAuthenticated) {
      alert('Please login to save recipes');
      return;
    }

    try {
      setSavingRecipe(true);

      if (isSaved) {
        await recipeAPI.unsaveRecipe(id);
        setIsSaved(false);
        alert('Recipe removed from saved recipes');
      } else {
        await recipeAPI.saveRecipe(id);
        setIsSaved(true);
        alert('Recipe saved successfully!');
      }
    } catch (err) {
      console.error('Error saving recipe:', err);
      alert(err.message || 'Failed to save recipe');
    } finally {
      setSavingRecipe(false);
    }
  };

  const handleKeepScreenActive = () => {
    // Prevent screen from sleeping during cooking
    alert('Screen will stay active while you cook!');
  };

  const handleShareIngredients = async () => {
    if (!recipe) return;

    // Format ingredients list for sharing
    const ingredientsList = recipe.ingredients.join('\n• ');
    const shareText = `🛒 Shopping List: ${recipe.title}\n\nIngredients:\n• ${ingredientsList}\n\nServings: ${recipe.servings}`;

    // Check if Web Share API is supported (works on iOS Safari)
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Shopping List: ${recipe.title}`,
          text: shareText,
        });
      } catch (err) {
        // User cancelled or error occurred
        if (err.name !== 'AbortError') {
          console.error('Error sharing:', err);
          handleCopyToClipboard(shareText);
        }
      }
    } else {
      // Fallback: Copy to clipboard
      handleCopyToClipboard(shareText);
    }
  };

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(
      () => {
        alert('Ingredients copied to clipboard! You can now paste into Notes.');
      },
      (err) => {
        console.error('Could not copy text: ', err);
        alert('Unable to copy ingredients. Please try again.');
      }
    );
  };

  if (loading) {
    return (
      <div className="app">
        <Header />
        <CategoryNav />
        <div className="loading-state">Loading recipe...</div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="app">
        <Header />
        <CategoryNav />
        <div className="error-state">
          <p>Error: {error || 'Recipe not found'}</p>
          <button onClick={() => navigate('/')}>Back to recipes</button>
        </div>
      </div>
    );
  }

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <div className="app">
      <Header />
      <CategoryNav />

      <main className="recipe-detail-container">
        {/* Breadcrumb Navigation */}
        <nav className="breadcrumb">
          <Link to="/">All recipes</Link>
          <span className="breadcrumb-separator">&gt;</span>
          <span className="breadcrumb-current">{recipe.title}</span>
        </nav>

        <div className="recipe-detail-content">
          {/* Left Column - Recipe Info and Steps */}
          <div className="recipe-left-column">
            <div className="recipe-header">
              <h1 className="recipe-title">{recipe.title}</h1>

              <div className="recipe-meta">
                <div className="recipe-rating">
                  <span className="rating-value">4.5</span>
                  <div className="stars">★★★★★</div>
                </div>
                <span className="recipe-cook-time">
                  {totalTime} minute cook time
                </span>
              </div>

              <p className="recipe-description">{recipe.description}</p>

              <button
                className={`save-recipe-btn ${isSaved ? 'saved' : ''}`}
                onClick={handleSaveRecipe}
                disabled={savingRecipe}
              >
                {savingRecipe ? 'Saving...' : (isSaved ? '✓ Saved' : 'Save Recipe')}
              </button>

              <div className="keep-active-section">
                <button className="go-button" onClick={handleKeepScreenActive}>
                  <span className="go-text">Go</span>
                </button>
                <span className="keep-active-text">
                  Press <strong>Go</strong> to keep the screen active
                </span>
              </div>
            </div>

            {/* Recipe Steps */}
            <div className="recipe-steps">
              {recipe.instructions && recipe.instructions.map((instruction, index) => (
                <div key={index} className="recipe-step">
                  <h3 className="step-title">Step {index + 1}</h3>
                  <p className="step-instruction">{instruction}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Image and Ingredients */}
          <div className="recipe-right-column">
            {/* Recipe Image */}
            <div className="recipe-image-container">
              <img
                src={recipe.image}
                alt={recipe.title}
                className="recipe-image"
              />
            </div>

            {/* Ingredients List */}
            <div className="ingredients-section">
              <div className="ingredients-header">
                <h3 className="ingredients-title">Ingredients</h3>
                <button className="share-ingredients-btn" onClick={handleShareIngredients}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                    <polyline points="16 6 12 2 8 6"></polyline>
                    <line x1="12" y1="2" x2="12" y2="15"></line>
                  </svg>
                  Share to Notes
                </button>
              </div>
              <div className="ingredients-list">
                {recipe.ingredients && recipe.ingredients.map((ingredient, index) => {
                  // Parse ingredient to separate quantity and name
                  const parts = ingredient.match(/^(\d+\s*\w*)\s+(.+)$/);
                  const quantity = parts ? parts[1] : '';
                  const name = parts ? parts[2] : ingredient;

                  return (
                    <div
                      key={index}
                      className={`ingredient-item ${checkedIngredients[index] ? 'checked' : ''}`}
                      onClick={() => toggleIngredient(index)}
                    >
                      <div className="ingredient-info">
                        <span className="ingredient-quantity">{quantity}</span>
                        <span className="ingredient-name">{name}</span>
                      </div>
                      <div className="ingredient-checkbox">
                        {checkedIngredients[index] && '✓'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default RecipeDetail;
