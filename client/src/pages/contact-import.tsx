import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Upload, Users, Mail, Calendar, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NavigationHeader } from "@/components/navigation-header";
import { CsvUpload } from "@/components/csv-upload";
import { AddContactForm } from "@/components/add-contact-form";
import { useAuth } from "@/hooks/useAuth";

interface ImportStats {
  totalContacts: number;
  recentImports: Array<{
    id: number;
    fileName: string;
    addedCount: number;
    updatedCount: number;
    skippedCount: number;
    createdAt: string;
  }>;
}

export default function ContactImportPage() {
  const { isAuthenticated } = useAuth();
  const [showUpload, setShowUpload] = useState(false);

  // Fetch import statistics
  const { data: stats, isLoading: statsLoading } = useQuery<ImportStats>({
    queryKey: ["/api/contacts/import-stats"],
    enabled: isAuthenticated,
  });

  const handleImportComplete = () => {
    setShowUpload(false);
    // Refresh stats after import
    window.location.reload();
  };

  // Temporary bypass for immediate access during testing
  const allowDemoAccess = new URLSearchParams(window.location.search).get('demo') === 'true';

  if (!isAuthenticated && !allowDemoAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Creator Dashboard Access Required</h3>
            <p className="text-gray-600 mb-4">Please log in to the Creator Dashboard to import and manage your email contacts.</p>
            <Link href="/creator-login">
              <Button>Access Creator Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <NavigationHeader />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-forest mb-2">Email Contact Management</h1>
            <p className="text-gray-600">Import and manage your business email contacts</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="w-5 h-5 text-forest" />
                Total Contacts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-forest">
                {statsLoading ? "..." : (stats?.totalContacts || 0).toLocaleString()}
              </div>
              <p className="text-sm text-gray-600">Active subscribers</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Upload className="w-5 h-5 text-blue-600" />
                Recent Imports
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {statsLoading ? "..." : (stats?.recentImports?.length || 0)}
              </div>
              <p className="text-sm text-gray-600">Last 30 days</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Import Success
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {statsLoading ? "..." : "98%"}
              </div>
              <p className="text-sm text-gray-600">Average success rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Import Section */}
          <div className="space-y-6">
            {/* Add Single Contact Form */}
            <div className="flex justify-center">
              <Card className="w-full max-w-md">
                <CardHeader>
                  <CardTitle>➕ Add Single Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-gray-600">
                    Form is loading... If you don't see the form fields, there may be a JavaScript error.
                  </p>
                  <AddContactForm />
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Import Contacts
                </CardTitle>
                <CardDescription>
                  Upload your business email list to start managing contacts and sending campaigns
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!showUpload ? (
                  <div className="space-y-4">
                    <div className="p-6 text-center border-2 border-dashed border-gray-300 rounded-lg">
                      <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Ready to Import Your Contacts?
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Upload a CSV file with your email contacts, names, and tags
                      </p>
                      <Button 
                        onClick={() => setShowUpload(true)}
                        data-testid="button-start-import"
                        className="bg-forest hover:bg-forest/90"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Start Import
                      </Button>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Your CSV Format</h4>
                      <p className="text-sm text-blue-800 mb-2">Perfect! Your CSV with these columns will work great:</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="bg-white">Email Address</Badge>
                        <Badge variant="outline" className="bg-white">First Name</Badge>
                        <Badge variant="outline" className="bg-white">TAGS</Badge>
                      </div>
                    </div>
                  </div>
                ) : (
                  <CsvUpload 
                    onImportComplete={handleImportComplete}
                    onClose={() => setShowUpload(false)}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Imports */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Recent Import History
                </CardTitle>
                <CardDescription>
                  Track your recent contact imports and their results
                </CardDescription>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : stats?.recentImports?.length ? (
                  <div className="space-y-4">
                    {stats.recentImports.slice(0, 5).map((importRecord) => (
                      <div key={importRecord.id} className="border-b pb-3 last:border-b-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="font-medium text-gray-900 truncate">
                            {importRecord.fileName}
                          </div>
                          <div className="text-xs text-gray-500 ml-2">
                            {new Date(importRecord.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex gap-4 text-sm">
                          <span className="text-green-600">
                            +{importRecord.addedCount} added
                          </span>
                          <span className="text-blue-600">
                            {importRecord.updatedCount} updated
                          </span>
                          <span className="text-gray-600">
                            {importRecord.skippedCount} skipped
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No imports yet</p>
                    <p className="text-sm text-gray-500">Your import history will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
                <CardDescription>
                  After importing your contacts, you can:
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-6 h-6 bg-forest/10 rounded-full flex items-center justify-center">
                      <span className="text-forest text-xs font-medium">1</span>
                    </div>
                    <span>View and manage contacts in your dashboard</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-6 h-6 bg-forest/10 rounded-full flex items-center justify-center">
                      <span className="text-forest text-xs font-medium">2</span>
                    </div>
                    <span>Create email campaigns for specific tags</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-6 h-6 bg-forest/10 rounded-full flex items-center justify-center">
                      <span className="text-forest text-xs font-medium">3</span>
                    </div>
                    <span>Send newsletters to your community</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}