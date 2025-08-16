import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ChecklistItem as ChecklistItemType } from "@shared/schema";

interface ChecklistItemProps {
  item: ChecklistItemType;
}

export default function ChecklistItem({ item }: ChecklistItemProps) {
  const { toast } = useToast();

  const updateItemMutation = useMutation({
    mutationFn: (data: { completed: boolean }) => 
      api.updateChecklistItem(item.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/permits"] });
      toast({
        title: "Success",
        description: item.completed ? "Item marked as incomplete" : "Item marked as complete",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update checklist item",
        variant: "destructive",
      });
    }
  });

  const handleToggle = (completed: boolean) => {
    updateItemMutation.mutate({ completed });
  };

  return (
    <div className="flex items-center p-3 bg-white border rounded-lg">
      <input 
        type="checkbox" 
        checked={item.completed}
        onChange={(e) => handleToggle(e.target.checked)}
        className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
        disabled={updateItemMutation.isPending}
        data-testid={`checkbox-checklist-${item.id}`}
      />
      <div className="ml-3 flex-1">
        <p className={`text-sm font-medium ${item.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
          {item.title}
        </p>
        {item.description && (
          <p className={`text-sm ${item.completed ? 'text-gray-400' : 'text-gray-500'}`}>
            {item.description}
          </p>
        )}
        {item.completedAt && (
          <p className="text-xs text-gray-400 mt-1">
            Completed {format(new Date(item.completedAt), "MMM dd, yyyy 'at' HH:mm")}
          </p>
        )}
      </div>
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
        item.completed 
          ? "bg-green-100 text-green-800" 
          : "bg-yellow-100 text-yellow-800"
      }`}>
        {item.completed ? "Complete" : "Pending"}
      </span>
    </div>
  );
}
