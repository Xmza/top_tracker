
import React from 'react';

// FIX: This component is deprecated and was causing build errors due to missing types (IMapRegion), constants (MAP_REGIONS), and properties on ICharacter (unlockedMapRegions).
// Its content has been replaced with a placeholder to resolve these errors as the feature is no longer used in the application.
const MapPage: React.FC = () => {
  return (
    <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
      <h1 className="text-3xl font-bold mb-4 text-purple-500 dark:text-purple-400">🗺️ Карта Прогресса</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-6">Эта страница больше не используется.</p>
    </div>
  );
};

export default MapPage;
