import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats?: DashboardStats;
  isLoading: boolean;
}

export default function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Permits",
      value: stats?.total || 0,
      icon: "fas fa-clipboard-list",
      color: "text-primary",
      testId: "stat-total"
    },
    {
      title: "In Progress", 
      value: stats?.inProgress || 0,
      icon: "fas fa-clock",
      color: "text-yellow-500",
      testId: "stat-in-progress"
    },
    {
      title: "Approved",
      value: stats?.approved || 0,
      icon: "fas fa-check-circle", 
      color: "text-green-500",
      testId: "stat-approved"
    },
    {
      title: "Issues",
      value: stats?.issues || 0,
      icon: "fas fa-exclamation-triangle",
      color: "text-red-500",
      testId: "stat-issues"
    }
  ];

  if (isLoading) {
    return (
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white overflow-hidden shadow rounded-lg animate-pulse">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-gray-200 rounded"></div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.title} className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <i className={`${card.icon} text-2xl ${card.color}`}></i>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {card.title}
                  </dt>
                  <dd 
                    className="text-lg font-medium text-gray-900"
                    data-testid={card.testId}
                  >
                    {card.value}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
