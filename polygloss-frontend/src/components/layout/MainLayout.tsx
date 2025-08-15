import React from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">
                Polygloss
              </h1>
              <span className="ml-2 text-sm text-gray-500">
                AI-Powered Video Language Learning
              </span>
            </div>
            
            <nav className="hidden md:flex space-x-6">
              <a href="#" className="text-gray-700 hover:text-primary-600 transition-colors">
                Home
              </a>
              <a href="#" className="text-gray-700 hover:text-primary-600 transition-colors">
                About
              </a>
              <a href="#" className="text-gray-700 hover:text-primary-600 transition-colors">
                Settings
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            © 2025 Polygloss. Powered by YouTube API & Cloudflare AI.
          </div>
        </div>
      </footer>
    </div>
  );
};