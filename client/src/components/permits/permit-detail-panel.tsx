import { useState } from "react";
import { format } from "date-fns";
import ChecklistItem from "./checklist-item";
import FileUploadArea from "./file-upload-area";
import StatusTimeline from "./status-timeline";
import type { PermitPackageWithDetails } from "@shared/schema";

interface PermitDetailPanelProps {
  permit: PermitPackageWithDetails;
  onClose: () => void;
}

export default function PermitDetailPanel({ permit, onClose }: PermitDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "checklist" | "documents" | "history">("overview");

  const tabs = [
    { id: "overview", label: "Overview", icon: "fas fa-info-circle" },
    { id: "checklist", label: "Checklist", icon: "fas fa-tasks" },
    { id: "documents", label: "Documents", icon: "fas fa-file-alt" },
    { id: "history", label: "History", icon: "fas fa-history" },
  ] as const;

  return (
    <div className="fixed inset-0 overflow-hidden z-50" data-testid="permit-detail-panel">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        
        <section className="absolute inset-y-0 right-0 pl-10 max-w-full flex sm:pl-16">
          <div className="w-screen max-w-4xl">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
              {/* Header */}
              <div className="px-4 py-6 bg-primary sm:px-6">
                <div className="flex items-start justify-between space-x-3">
                  <div className="space-y-1">
                    <h2 className="text-lg font-medium text-white">
                      {permit.projectName}
                    </h2>
                    <p className="text-sm text-primary-foreground/80">
                      Permit {permit.permitNumber}
                    </p>
                  </div>
                  <div className="h-7 flex items-center">
                    <button 
                      type="button" 
                      className="text-primary-foreground/80 hover:text-white"
                      onClick={onClose}
                      data-testid="button-close-panel"
                    >
                      <span className="sr-only">Close panel</span>
                      <i className="fas fa-times text-xl"></i>
                    </button>
                  </div>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-4 sm:px-6" aria-label="Tabs">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`${
                        activeTab === tab.id
                          ? "border-primary text-primary"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                      data-testid={`tab-${tab.id}`}
                    >
                      <i className={tab.icon}></i>
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* Content */}
              <div className="flex-1 px-4 py-6 sm:px-6">
                {activeTab === "overview" && (
                  <div className="space-y-8">
                    {/* Project Information */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Project Information</h3>
                      <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Project Name</label>
                          <p className="mt-1 text-sm text-gray-900">{permit.projectName}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">County</label>
                          <p className="mt-1 text-sm text-gray-900">{permit.county.name}</p>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700">Address</label>
                          <p className="mt-1 text-sm text-gray-900">{permit.projectAddress}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Contractor</label>
                          <p className="mt-1 text-sm text-gray-900">{permit.contractor}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Created</label>
                          <p className="mt-1 text-sm text-gray-900">
                            {format(new Date(permit.createdAt), "MMM dd, yyyy")}
                          </p>
                        </div>
                        {permit.projectDescription && (
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <p className="mt-1 text-sm text-gray-900">{permit.projectDescription}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Overview */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Progress Overview</h3>
                      <div className="bg-white border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                          <span className="text-sm text-gray-500">{permit.progress}% complete</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${permit.progress}%` }}
                          ></div>
                        </div>
                        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                          <div>
                            <p className="text-2xl font-bold text-green-600">
                              {permit.checklistItems.filter(item => item.completed).length}
                            </p>
                            <p className="text-sm text-gray-500">Completed</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-yellow-600">
                              {permit.checklistItems.filter(item => !item.completed).length}
                            </p>
                            <p className="text-sm text-gray-500">Pending</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-blue-600">
                              {permit.documents.length}
                            </p>
                            <p className="text-sm text-gray-500">Documents</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "checklist" && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">County Requirements Checklist</h3>
                    <div className="space-y-3">
                      {permit.checklistItems.map((item) => (
                        <ChecklistItem key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "documents" && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Documents</h3>
                    <FileUploadArea permitId={permit.id} documents={permit.documents} />
                  </div>
                )}

                {activeTab === "history" && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Status Timeline</h3>
                    <StatusTimeline history={permit.statusHistory} />
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="px-4 py-4 sm:px-6 bg-gray-50 flex justify-between">
                <button 
                  type="button" 
                  className="bg-white px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  data-testid="button-save-draft"
                >
                  Save Draft
                </button>
                <div className="space-x-3">
                  <button 
                    type="button" 
                    className="bg-white px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                    onClick={onClose}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    className="bg-primary px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white hover:bg-primary/90"
                    data-testid="button-submit-review"
                  >
                    Submit for Review
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
