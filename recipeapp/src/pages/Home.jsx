import { useState, useEffect } from 'react';
import Header from '../components/Header';
import CategoryNav from '../components/CategoryNav';
import RecipeCard from '../components/RecipeCard';
import { recipeAPI } from '../services/api';

function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    category: ''
  });

  // Fetch recipes from backend
  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await recipeAPI.getAllRecipes(filters);
        setRecipes(data.recipes || data);
      } catch (err) {
        console.error('Error fetching recipes:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [filters]);

  const handleSearch = (searchTerm) => {
    setFilters(prev => ({ ...prev, search: searchTerm }));
  };

  const handleCategoryChange = (category) => {
    setFilters(prev => ({
      ...prev,
      category: category === 'All recipes' ? '' : category
    }));
  };

  return (
    <div className="app">
      <Header onSearch={handleSearch} />
      <CategoryNav onCategoryChange={handleCategoryChange} />

      <main className="main-content">
        {loading && (
          <div className="loading-state">
            <p>Loading recipes...</p>
          </div>
        )}

        {error && (
          <div className="error-state">
            <p>Error: {error}</p>
            <p className="error-hint">Make sure the backend server is running on port 5000</p>
          </div>
        )}

        {!loading && !error && recipes.length === 0 && (
          <div className="empty-state">
            <p>No recipes found. Create your first recipe!</p>
          </div>
        )}

        {!loading && !error && recipes.length > 0 && (
          <div className="recipes-grid">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe._id || recipe.id}
                recipe={recipe}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;
