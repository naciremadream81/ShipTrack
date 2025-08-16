import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const createPermitSchema = z.object({
  projectName: z.string().min(1, "Project name is required"),
  projectAddress: z.string().min(1, "Project address is required"), 
  projectDescription: z.string().optional(),
  countyId: z.string().min(1, "County is required"),
  contractor: z.string().min(1, "Contractor is required"),
  expectedStartDate: z.string().optional(),
});

type CreatePermitFormData = z.infer<typeof createPermitSchema>;

interface CreatePermitModalProps {
  onClose: () => void;
  onPermitCreated: () => void;
}

export default function CreatePermitModal({ onClose, onPermitCreated }: CreatePermitModalProps) {
  const { toast } = useToast();

  const form = useForm<CreatePermitFormData>({
    resolver: zodResolver(createPermitSchema),
    defaultValues: {
      projectName: "",
      projectAddress: "",
      projectDescription: "",
      countyId: "",
      contractor: "",
      expectedStartDate: "",
    }
  });

  const { data: counties, isLoading: countiesLoading } = useQuery({
    queryKey: ["/api/counties"],
    queryFn: () => api.getCounties()
  });

  const createPermitMutation = useMutation({
    mutationFn: api.createPermit,
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Permit package created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/permits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      onPermitCreated();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create permit package",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: CreatePermitFormData) => {
    const permitData = {
      ...data,
      userId: "user-1", // In real app, get from auth context
      status: "draft" as const,
      progress: 0,
      expectedStartDate: data.expectedStartDate ? new Date(data.expectedStartDate) : undefined,
    };

    createPermitMutation.mutate(permitData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" data-testid="create-permit-modal">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Create New Permit Package</h3>
            <button 
              className="text-gray-400 hover:text-gray-600"
              onClick={onClose}
              data-testid="button-close-modal"
            >
              <i className="fas fa-times text-xl"></i>
            </button>
          </div>

          {/* Modal Body */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="py-6 space-y-6">
              {/* Project Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter project name" 
                          {...field}
                          data-testid="input-project-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="countyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>County</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-county">
                            <SelectValue placeholder="Select County" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {countiesLoading ? (
                            <SelectItem value="loading" disabled>Loading...</SelectItem>
                          ) : (
                            counties?.map((county) => (
                              <SelectItem key={county.id} value={county.id}>
                                {county.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="projectAddress"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Project Address</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter full address" 
                          {...field}
                          data-testid="input-project-address"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contractor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contractor</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Contractor name" 
                          {...field}
                          data-testid="input-contractor"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expectedStartDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expected Start Date</FormLabel>
                      <FormControl>
                        <Input 
                          type="date" 
                          {...field}
                          data-testid="input-start-date"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Project Description */}
              <FormField
                control={form.control}
                name="projectDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        rows={4}
                        placeholder="Describe the project scope and details..." 
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Modal Footer */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={onClose}
                  data-testid="button-cancel-create"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={createPermitMutation.isPending}
                  data-testid="button-create-permit"
                >
                  {createPermitMutation.isPending ? "Creating..." : "Create Permit Package"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
