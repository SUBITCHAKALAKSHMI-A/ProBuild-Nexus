import { useState } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export function TenderUpload() {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    if (!file.type.includes("pdf")) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a PDF file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "File size must be less than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("document", file);

    try {
      const response = await fetch("/api/projects/default-project/tender", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const result = await response.json();
      toast({
        title: "Upload Successful",
        description: "Tender document uploaded and analyzed.",
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  return (
    <Card data-testid="tender-upload-card">
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center" data-testid="tender-upload-title">
          <i className="fas fa-file-upload mr-2 text-primary"></i>
          Upload Tender Document
        </h3>
      </CardHeader>
      <CardContent>
        <div 
          className={`
            border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${dragOver ? 'border-primary/50 bg-primary/5' : 'border-border'}
            ${uploading ? 'opacity-50 pointer-events-none' : 'hover:border-primary/50'}
          `}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          data-testid="file-drop-zone"
        >
          <i className="fas fa-cloud-upload-alt text-4xl text-muted-foreground mb-4"></i>
          <p className="text-foreground font-medium mb-2" data-testid="upload-instruction">
            {uploading ? "Uploading..." : "Drop your tender documents here"}
          </p>
          <p className="text-muted-foreground text-sm mb-4" data-testid="file-requirements">
            Supports PDF, DOC, DOCX files up to 10MB
          </p>
          <div>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileSelect}
              className="hidden"
              id="file-input"
              disabled={uploading}
              data-testid="file-input"
            />
            <Button 
              asChild
              disabled={uploading}
              data-testid="choose-files-button"
            >
              <label htmlFor="file-input" className="cursor-pointer">
                {uploading ? "Processing..." : "Choose Files"}
              </label>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
