interface HeaderProps {
  onSearch: (query: string) => void;
  onCreatePermit: () => void;
}

export default function Header({ onSearch, onCreatePermit }: HeaderProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(e.target.value);
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <i className="fas fa-clipboard-check text-primary text-2xl mr-3"></i>
              <h1 className="text-xl font-semibold text-gray-900">PermitTracker Pro</h1>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-lg mx-8">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search permits, projects, or documents..." 
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                onChange={handleSearchChange}
                data-testid="input-search"
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            <button 
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              onClick={onCreatePermit}
              data-testid="button-new-permit-header"
            >
              <i className="fas fa-plus mr-2"></i>New Permit
            </button>
            <div className="relative">
              <button 
                className="p-2 text-gray-500 hover:text-gray-700 relative"
                data-testid="button-notifications"
              >
                <i className="fas fa-bell text-xl"></i>
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <i className="fas fa-user text-primary"></i>
              </div>
              <span className="text-sm font-medium text-gray-700">John Smith</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
