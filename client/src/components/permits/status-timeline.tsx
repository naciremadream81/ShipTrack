import { format } from "date-fns";
import type { StatusHistory } from "@shared/schema";

interface StatusTimelineProps {
  history: StatusHistory[];
}

export default function StatusTimeline({ history }: StatusTimelineProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return "fas fa-check text-white";
      case "rejected":
        return "fas fa-times text-white";
      case "revision_required":
        return "fas fa-exclamation text-white";
      case "under_review":
        return "fas fa-eye text-white";
      case "submitted":
        return "fas fa-paper-plane text-white";
      default:
        return "fas fa-circle text-white";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500";
      case "rejected":
        return "bg-red-500";
      case "revision_required":
        return "bg-orange-500";
      case "under_review":
        return "bg-yellow-500";
      case "submitted":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (history.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <i className="fas fa-history text-4xl mb-4 text-gray-300"></i>
        <p>No status history available</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {history.map((event, index) => (
          <li key={event.id}>
            <div className="relative pb-8">
              {index !== history.length - 1 && (
                <span 
                  className="absolute top-8 left-4 -ml-px h-full w-0.5 bg-gray-200" 
                  aria-hidden="true" 
                />
              )}
              <div className="relative flex space-x-3">
                <div>
                  <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${getStatusColor(event.toStatus)}`}>
                    <i className={`${getStatusIcon(event.toStatus)} text-xs`}></i>
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Status changed to <span className="font-medium text-gray-900">{formatStatus(event.toStatus)}</span>
                      {event.fromStatus && (
                        <span> from {formatStatus(event.fromStatus)}</span>
                      )}
                    </p>
                    {event.comment && (
                      <p className="text-sm text-gray-600 mt-1">{event.comment}</p>
                    )}
                  </div>
                  <div className="text-right text-sm whitespace-nowrap text-gray-500">
                    {format(new Date(event.createdAt), "MMM dd, yyyy")}
                    <br />
                    <span className="text-xs">{format(new Date(event.createdAt), "HH:mm")}</span>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
