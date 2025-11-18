import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { recipeAPI } from '../services/api';
import Header from '../components/Header';
import CategoryNav from '../components/CategoryNav';
import RecipeCard from '../components/RecipeCard';
import './UserProfile.css';

function UserProfile() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('created');
  const [createdRecipes, setCreatedRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/');
      return;
    }

    const fetchUserRecipes = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch created recipes
        const created = await recipeAPI.getRecipesByUser(user.id);
        setCreatedRecipes(created);

        // Fetch saved recipes
        const saved = await recipeAPI.getSavedRecipes();
        setSavedRecipes(saved);
      } catch (err) {
        console.error('Error fetching user recipes:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRecipes();
  }, [user, isAuthenticated, navigate]);

  // Show loading while checking authentication
  if (!isAuthenticated || !user) {
    return (
      <div className="app">
        <Header />
        <CategoryNav />
        <div className="loading-state">Checking authentication...</div>
      </div>
    );
  }

  const displayedRecipes = activeTab === 'created' ? createdRecipes : savedRecipes;

  return (
    <div className="app">
      <Header />
      <CategoryNav />

      <main className="profile-container">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {user.name ? user.name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{user.name || user.username}</h1>
            <p className="profile-email">{user.email}</p>
            <div className="profile-stats">
              <div className="stat">
                <span className="stat-value">{createdRecipes.length}</span>
                <span className="stat-label">Recipes Created</span>
              </div>
              <div className="stat">
                <span className="stat-value">{savedRecipes.length}</span>
                <span className="stat-label">Recipes Saved</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="profile-tabs">
          <button
            className={`tab ${activeTab === 'created' ? 'active' : ''}`}
            onClick={() => setActiveTab('created')}
          >
            My Recipes
          </button>
          <button
            className={`tab ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            Saved Recipes
          </button>
        </div>

        {/* Recipes Grid */}
        <div className="profile-content">
          {loading ? (
            <div className="loading-state">Loading recipes...</div>
          ) : error ? (
            <div className="error-state">
              <p>Error: {error}</p>
            </div>
          ) : displayedRecipes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                {activeTab === 'created' ? '=�' : '=�'}
              </div>
              <h3>{activeTab === 'created' ? 'No Recipes Created Yet' : 'No Saved Recipes Yet'}</h3>
              <p>
                {activeTab === 'created'
                  ? 'Start creating delicious recipes to share with the community!'
                  : 'Save recipes you love to find them easily later!'}
              </p>
              {activeTab === 'created' && (
                <button className="create-btn" onClick={() => navigate('/create')}>
                  Create Recipe
                </button>
              )}
            </div>
          ) : (
            <div className="recipes-grid">
              {displayedRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default UserProfile;
