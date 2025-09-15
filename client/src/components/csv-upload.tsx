import { useState, useCallback, useRef } from "react";
import { Upload, FileText, X, Check, AlertTriangle, Download, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ParsedContact {
  email: string;
  firstName?: string;
  lastName?: string;
  tags?: string[];
  isValid: boolean;
  errors?: string[];
}

interface ImportResult {
  added: number;
  updated: number;
  skipped: number;
  invalid: number;
  batchId: number;
}

interface CsvUploadProps {
  onImportComplete?: (result: ImportResult) => void;
  onClose?: () => void;
}

export function CsvUpload({ onImportComplete, onClose }: CsvUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedContacts, setParsedContacts] = useState<ParsedContact[]>([]);
  const [customTags, setCustomTags] = useState<string>("");
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const importMutation = useMutation({
    mutationFn: async (data: { contacts: any[], fileName: string, tags: string[] }) => {
      return apiRequest('/api/contacts/import', 'POST', data);
    },
    onSuccess: (result: ImportResult) => {
      toast({
        title: "Import completed successfully!",
        description: `Added ${result.added}, updated ${result.updated}, skipped ${result.skipped} contacts.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
      onImportComplete?.(result);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Import failed",
        description: error.message || "Failed to import contacts. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFile(null);
    setParsedContacts([]);
    setCustomTags("");
    setIsPreviewMode(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const parseCSV = (csvContent: string): ParsedContact[] => {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header row and one data row');
    }

    // Parse header row
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
    
    // Find column indices
    const emailIndex = headers.findIndex(h => 
      h.includes('email') || h.includes('e-mail') || h.includes('mail')
    );
    const firstNameIndex = headers.findIndex(h => 
      h.includes('first') || h.includes('given') || h.includes('fname')
    );
    const lastNameIndex = headers.findIndex(h => 
      h.includes('last') || h.includes('family') || h.includes('surname') || h.includes('lname')
    );
    const nameIndex = headers.findIndex(h => 
      h === 'name' || h === 'full name' || h === 'fullname'
    );

    if (emailIndex === -1) {
      throw new Error('CSV must contain an email column (e.g., "email", "e-mail", "Email Address")');
    }

    const contacts: ParsedContact[] = [];
    
    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const columns = line.split(',').map(c => c.trim().replace(/"/g, ''));
      const email = columns[emailIndex]?.toLowerCase().trim();
      
      if (!email) continue;

      const contact: ParsedContact = {
        email,
        isValid: true,
        errors: [],
      };

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        contact.isValid = false;
        contact.errors?.push('Invalid email format');
      }

      // Extract names
      if (firstNameIndex !== -1 && columns[firstNameIndex]) {
        contact.firstName = columns[firstNameIndex];
      }
      if (lastNameIndex !== -1 && columns[lastNameIndex]) {
        contact.lastName = columns[lastNameIndex];
      }
      
      // Handle full name column
      if (nameIndex !== -1 && columns[nameIndex] && !contact.firstName && !contact.lastName) {
        const fullName = columns[nameIndex].split(' ');
        contact.firstName = fullName[0];
        if (fullName.length > 1) {
          contact.lastName = fullName.slice(1).join(' ');
        }
      }

      contact.tags = [];
      contacts.push(contact);
    }

    return contacts;
  };

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      toast({
        title: "Invalid file type",
        description: "Please select a CSV file.",
        variant: "destructive",
      });
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
      toast({
        title: "File too large",
        description: "Please select a file smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const contacts = parseCSV(content);
        setParsedContacts(contacts);
        setIsPreviewMode(true);
      } catch (error: any) {
        toast({
          title: "Parse error",
          description: error.message,
          variant: "destructive",
        });
        setFile(null);
      }
    };
    reader.readAsText(selectedFile);
  }, [toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleImport = () => {
    if (!file || parsedContacts.length === 0) return;

    const validContacts = parsedContacts.filter(c => c.isValid);
    if (validContacts.length === 0) {
      toast({
        title: "No valid contacts",
        description: "Please fix the errors in your CSV file and try again.",
        variant: "destructive",
      });
      return;
    }

    // Add custom tags
    const tags = customTags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const contactsToImport = validContacts.map(contact => {
      // Combine firstName and lastName into single name field
      let name = '';
      if (contact.firstName && contact.lastName) {
        name = `${contact.firstName} ${contact.lastName}`;
      } else if (contact.firstName) {
        name = contact.firstName;
      } else if (contact.lastName) {
        name = contact.lastName;
      }

      return {
        email: contact.email,
        name: name || null,
        tags: tags,
        status: 'subscribed',
      };
    });

    importMutation.mutate({
      contacts: contactsToImport,
      fileName: file.name,
      tags,
    });
  };

  const validContacts = parsedContacts.filter(c => c.isValid);
  const invalidContacts = parsedContacts.filter(c => !c.isValid);

  if (isPreviewMode && file) {
    return (
      <Dialog open={true} onOpenChange={() => setIsPreviewMode(false)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Preview Import: {file.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Valid</span>
                    <Badge className="bg-green-100 text-green-800">
                      {validContacts.length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Invalid</span>
                    <Badge variant="destructive">
                      {invalidContacts.length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total</span>
                    <Badge variant="secondary">
                      {parsedContacts.length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tags Input */}
            <div className="space-y-2">
              <Label htmlFor="tags">Add Tags (comma-separated)</Label>
              <Input
                id="tags"
                data-testid="input-tags"
                placeholder="newsletter, leads, webinar-2024"
                value={customTags}
                onChange={(e) => setCustomTags(e.target.value)}
              />
              <p className="text-sm text-gray-600">
                These tags will be added to all imported contacts for easy segmentation
              </p>
            </div>

            {/* Contact Preview */}
            <div className="border rounded-lg max-h-60 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Status</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>First Name</TableHead>
                    <TableHead>Last Name</TableHead>
                    <TableHead>Issues</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedContacts.slice(0, 50).map((contact, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {contact.isValid ? (
                          <Check className="w-4 h-4 text-green-600" data-testid={`status-valid-${index}`} />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-600" data-testid={`status-invalid-${index}`} />
                        )}
                      </TableCell>
                      <TableCell data-testid={`email-${index}`}>{contact.email}</TableCell>
                      <TableCell data-testid={`firstName-${index}`}>{contact.firstName || '-'}</TableCell>
                      <TableCell data-testid={`lastName-${index}`}>{contact.lastName || '-'}</TableCell>
                      <TableCell>
                        {contact.errors?.length ? (
                          <span className="text-red-600 text-sm" data-testid={`errors-${index}`}>
                            {contact.errors.join(', ')}
                          </span>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {parsedContacts.length > 50 && (
                <div className="p-2 text-center text-sm text-gray-600 border-t">
                  Showing first 50 of {parsedContacts.length} contacts
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setIsPreviewMode(false)} data-testid="button-back">
                <X className="w-4 h-4 mr-2" />
                Back to Upload
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button 
                  onClick={handleImport}
                  disabled={validContacts.length === 0 || importMutation.isPending}
                  data-testid="button-import"
                >
                  {importMutation.isPending ? "Importing..." : `Import ${validContacts.length} Contacts`}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Import Email Contacts
        </CardTitle>
        <p className="text-sm text-gray-600">
          Upload a CSV file to import email contacts. Supports columns: email (required), first name, last name.
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Drag and Drop Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragOver 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            data-testid="dropzone"
          >
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isDragOver ? 'Drop your CSV file here' : 'Drag and drop your CSV file here'}
            </h3>
            <p className="text-gray-600 mb-4">or</p>
            <Button 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
              data-testid="button-browse"
            >
              Browse Files
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileInputChange}
              className="hidden"
              data-testid="file-input"
            />
          </div>

          {/* Sample CSV Download */}
          <div className="text-center">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => {
                const csvContent = 'email,first_name,last_name\njohn@example.com,John,Doe\njane@example.com,Jane,Smith';
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'sample-contacts.csv';
                a.click();
                URL.revokeObjectURL(url);
              }}
              data-testid="button-download-sample"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Sample CSV
            </Button>
          </div>

          {/* Format Guidelines */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">CSV Format Guidelines:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• <strong>Email column</strong> is required (can be named: email, e-mail, Email Address)</li>
              <li>• <strong>Name columns</strong> are optional (first_name, last_name, or name for full name)</li>
              <li>• Maximum file size: 5MB</li>
              <li>• Duplicate emails will be updated with new information</li>
              <li>• Invalid emails will be skipped during import</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}