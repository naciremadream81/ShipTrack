import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import StatsCards from "@/components/permits/stats-cards";
import PermitTable from "@/components/permits/permit-table";
import PermitDetailPanel from "@/components/permits/permit-detail-panel";
import CreatePermitModal from "@/components/permits/create-permit-modal";
import { api } from "@/lib/api";
import type { PermitFilters } from "@/types";
import type { PermitPackageWithDetails } from "@shared/schema";

export default function Dashboard() {
  const [filters, setFilters] = useState<PermitFilters>({});
  const [selectedPermit, setSelectedPermit] = useState<PermitPackageWithDetails | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    queryFn: () => api.getDashboardStats()
  });

  // Fetch permits with filters
  const { data: permits, isLoading: permitsLoading, refetch } = useQuery({
    queryKey: ["/api/permits", filters, searchQuery],
    queryFn: () => api.getPermits({ ...filters, search: searchQuery })
  });

  const handleFilterChange = (newFilters: Partial<PermitFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handlePermitSelect = (permit: PermitPackageWithDetails) => {
    setSelectedPermit(permit);
  };

  const handleClosePanel = () => {
    setSelectedPermit(null);
  };

  const handleCreatePermit = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
  };

  const handlePermitCreated = () => {
    setShowCreateModal(false);
    refetch();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onSearch={handleSearch}
        onCreatePermit={handleCreatePermit}
      />
      
      <div className="flex h-screen pt-16">
        <Sidebar 
          filters={filters}
          onFilterChange={handleFilterChange}
          stats={stats}
          isLoading={statsLoading}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {/* Page Header */}
              <div className="md:flex md:items-center md:justify-between">
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                    Permit Dashboard
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage and track your construction permits across all projects
                  </p>
                </div>
                <div className="mt-4 flex md:mt-0 md:ml-4">
                  <button 
                    type="button" 
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    data-testid="button-export"
                  >
                    <i className="fas fa-download mr-2"></i>
                    Export
                  </button>
                  <button 
                    type="button" 
                    className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90"
                    onClick={handleCreatePermit}
                    data-testid="button-new-permit"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    New Permit Package
                  </button>
                </div>
              </div>

              {/* Stats Cards */}
              <StatsCards stats={stats} isLoading={statsLoading} />

              {/* Recent Permits Table */}
              <div className="mt-8">
                <PermitTable 
                  permits={permits || []}
                  isLoading={permitsLoading}
                  onPermitSelect={handlePermitSelect}
                />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Permit Detail Panel */}
      {selectedPermit && (
        <PermitDetailPanel 
          permit={selectedPermit}
          onClose={handleClosePanel}
        />
      )}

      {/* Create Permit Modal */}
      {showCreateModal && (
        <CreatePermitModal 
          onClose={handleCloseCreateModal}
          onPermitCreated={handlePermitCreated}
        />
      )}
    </div>
  );
}
