import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { api } from "@/lib/api";
import type { PermitFilters, DashboardStats } from "@/types";

interface SidebarProps {
  filters: PermitFilters;
  onFilterChange: (filters: Partial<PermitFilters>) => void;
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function Sidebar({ filters, onFilterChange, stats, isLoading }: SidebarProps) {
  const [location] = useLocation();

  const { data: counties } = useQuery({
    queryKey: ["/api/counties"],
    queryFn: () => api.getCounties()
  });

  const handleCountyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ county: e.target.value || undefined });
  };

  const handleStatusChange = (status: string, checked: boolean) => {
    const currentStatuses = filters.status || [];
    const newStatuses = checked 
      ? [...currentStatuses, status]
      : currentStatuses.filter(s => s !== status);
    
    onFilterChange({ status: newStatuses.length > 0 ? newStatuses : undefined });
  };

  const handleDateFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ dateFrom: e.target.value || undefined });
  };

  const handleDateToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ dateTo: e.target.value || undefined });
  };

  const navigationItems = [
    { path: "/", label: "Dashboard", icon: "fas fa-tachometer-alt" },
    { path: "/permits", label: "All Permits", icon: "fas fa-clipboard-list" },
  ];

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 overflow-y-auto">
      <nav className="mt-5 px-2">
        {/* Navigation Items */}
        <div className="space-y-1">
          {navigationItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={`${
                location === item.path 
                  ? "bg-primary/10 text-primary border-r-2 border-primary" 
                  : "text-gray-600 hover:bg-gray-50"
              } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
            >
              <i className={`${item.icon} mr-3 ${
                location === item.path ? "text-primary" : "text-gray-400 group-hover:text-gray-500"
              }`}></i>
              {item.label}
            </Link>
          ))}
          
          <Link href="/permits?status=in-progress" className="text-gray-600 hover:bg-gray-50 group flex items-center px-2 py-2 text-sm font-medium rounded-md">
            <i className="fas fa-clock mr-3 text-gray-400 group-hover:text-gray-500"></i>
            In Progress
          </Link>
          <Link href="/permits?status=completed" className="text-gray-600 hover:bg-gray-50 group flex items-center px-2 py-2 text-sm font-medium rounded-md">
            <i className="fas fa-check-circle mr-3 text-gray-400 group-hover:text-gray-500"></i>
            Completed
          </Link>
          <Link href="/permits?status=issues" className="text-gray-600 hover:bg-gray-50 group flex items-center px-2 py-2 text-sm font-medium rounded-md">
            <i className="fas fa-exclamation-triangle mr-3 text-gray-400 group-hover:text-gray-500"></i>
            Issues
          </Link>
        </div>

        {/* Filters Section */}
        <div className="mt-8">
          <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Filters</h3>
          <div className="mt-2 space-y-1">
            {/* County Filter */}
            <div className="px-3 py-2">
              <label className="text-sm font-medium text-gray-700">County</label>
              <select 
                className="mt-1 w-full text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-1 focus:ring-primary focus:border-primary"
                value={filters.county || ""}
                onChange={handleCountyChange}
                data-testid="select-county-filter"
              >
                <option value="">All Counties</option>
                {counties?.map((county) => (
                  <option key={county.id} value={county.id}>
                    {county.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="px-3 py-2">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <div className="mt-2 space-y-1">
                {[
                  { key: "submitted", label: "Submitted" },
                  { key: "under_review", label: "Under Review" },
                  { key: "approved", label: "Approved" },
                  { key: "revision_required", label: "Revision Required" }
                ].map((status) => (
                  <label key={status.key} className="flex items-center">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      checked={filters.status?.includes(status.key) || false}
                      onChange={(e) => handleStatusChange(status.key, e.target.checked)}
                      data-testid={`checkbox-status-${status.key}`}
                    />
                    <span className="ml-2 text-sm text-gray-600">{status.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Date Range */}
            <div className="px-3 py-2">
              <label className="text-sm font-medium text-gray-700">Date Range</label>
              <div className="mt-1 grid grid-cols-1 gap-2">
                <input 
                  type="date" 
                  className="w-full text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-1 focus:ring-primary"
                  value={filters.dateFrom || ""}
                  onChange={handleDateFromChange}
                  data-testid="input-date-from"
                />
                <input 
                  type="date" 
                  className="w-full text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-1 focus:ring-primary"
                  value={filters.dateTo || ""}
                  onChange={handleDateToChange}
                  data-testid="input-date-to"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 px-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quick Stats</h3>
          <div className="mt-2 space-y-2">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                    <div className="h-4 bg-gray-200 rounded w-8"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Active Permits</span>
                  <span className="font-medium text-gray-900" data-testid="stat-active">
                    {stats?.active || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">This Month</span>
                  <span className="font-medium text-gray-900" data-testid="stat-this-month">
                    {stats?.thisMonth || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-medium text-green-600" data-testid="stat-completed">
                    {stats?.completed || 0}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>
    </aside>
  );
}
