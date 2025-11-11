import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { X } from "lucide-react";

interface AddContactFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AddContactForm({ onSuccess, onCancel }: AddContactFormProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");

  const addContactMutation = useMutation({
    mutationFn: async (data: { email: string; name?: string; tags?: string[]; notes?: string }) => {
      return apiRequest('/api/contacts', 'POST', data);
    },
    onSuccess: (data: any) => {
      const wasUpdated = data?.wasUpdated;
      toast({
        title: wasUpdated ? "Contact updated successfully!" : "Contact added successfully!",
        description: wasUpdated 
          ? `${email} has been updated in your contacts.`
          : `${email} has been added to your contacts.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
      
      // Reset form
      setEmail("");
      setName("");
      setTags("");
      setNotes("");
      
      onSuccess?.();
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 
        (error?.response?.data?.error) || 
        "Please check the email address and try again.";
      
      toast({
        title: error?.response?.status === 409 ? "Contact updated" : "Failed to add contact",
        description: error?.response?.status === 409 
          ? `${email} already exists. Contact information has been updated.`
          : errorMessage,
        variant: error?.response?.status === 409 ? "default" : "destructive",
      });
      
      // If it was actually updated successfully, treat as success
      if (error?.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
        setEmail("");
        setName("");
        setTags("");
        setNotes("");
        onSuccess?.();
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter an email address.",
        variant: "destructive",
      });
      return;
    }

    // Parse tags from comma-separated string
    const tagsArray = tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    addContactMutation.mutate({
      email: email.trim(),
      name: name.trim() || undefined,
      tags: tagsArray.length > 0 ? tagsArray : undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Add Single Contact</CardTitle>
            <CardDescription>Manually add a contact to your list</CardDescription>
          </div>
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              placeholder="contact@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={addContactMutation.isPending}
            />
          </div>

          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Contact name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={addContactMutation.isPending}
            />
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              type="text"
              placeholder="newsletter, collaborator (comma-separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              disabled={addContactMutation.isPending}
            />
            <p className="text-sm text-gray-500 mt-1">
              Separate multiple tags with commas
            </p>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes about this contact..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={addContactMutation.isPending}
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={addContactMutation.isPending}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              disabled={addContactMutation.isPending || !email.trim()}
              className="bg-forest hover:bg-forest/90 text-white"
            >
              {addContactMutation.isPending ? "Adding..." : "Add Contact"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
