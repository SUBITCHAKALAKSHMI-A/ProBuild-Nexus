import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Bot, Send, Mic, Square } from "lucide-react";

interface ChatMessage {
  id: string;
  message: string;
  response: string;
  messageType: "text" | "voice";
  createdAt: string;
}

export function AIAssistant() {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/chat/messages"],
    queryFn: async () => {
      const response = await fetch("/api/chat/messages?userId=default-user-id");
      if (!response.ok) throw new Error("Failed to fetch messages");
      return response.json();
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "default-user-id",
          message: messageText,
          context: "Construction project dashboard"
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to send message");
      }
      return response.json();
    },
    onSuccess: () => {
      setMessage("");
      // In a real app, you'd invalidate and refetch messages
    },
    onError: (error: Error) => {
      toast({
        title: "Chat temporarily unavailable",
        description: "AI assistant is currently unavailable. Please try again later.",
        variant: "destructive",
      });
    },
  });

  const sendVoiceMutation = useMutation({
    mutationFn: async (audioBlob: Blob) => {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.wav");
      formData.append("userId", "default-user-id");

      const response = await fetch("/api/chat/voice", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to process voice");
      return response.json();
    },
    onSuccess: () => {
      setIsRecording(false);
      // In a real app, you'd invalidate and refetch messages
    },
    onError: () => {
      setIsRecording(false);
      toast({
        title: "Voice processing failed",
        description: "Please try again or use text input.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  };

  const handleVoiceRecording = async () => {
    if (!navigator.mediaDevices) {
      toast({
        title: "Voice not supported",
        description: "Your browser doesn't support voice recording.",
        variant: "destructive",
      });
      return;
    }

    if (isRecording) {
      // Stop recording logic would go here
      setIsRecording(false);
      return;
    }

    try {
      setIsRecording(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Basic recording implementation - in a real app you'd use MediaRecorder
      setTimeout(() => {
        stream.getTracks().forEach(track => track.stop());
        setIsRecording(false);
        toast({
          title: "Recording complete",
          description: "Voice recording feature is in development.",
        });
      }, 3000);
      
    } catch (error) {
      setIsRecording(false);
      toast({
        title: "Microphone access denied",
        description: "Please allow microphone access to use voice input.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mock messages for display
  const displayMessages = messages.length > 0 ? messages : [
    {
      id: "1",
      message: "",
      response: "Hello! I've analyzed your latest tender. Would you like me to explain the bidder rankings?",
      messageType: "text" as const,
      createdAt: new Date().toISOString(),
      isAI: true
    },
    {
      id: "2", 
      message: "Yes, why is BuildCorp ranked first?",
      response: "",
      messageType: "text" as const,
      createdAt: new Date().toISOString(),
      isUser: true
    },
    {
      id: "3",
      message: "",
      response: "BuildCorp scored highest due to their excellent safety record (A+ rating), competitive pricing within 5% of median, and 95% on-time completion rate. They also have specific experience with similar commercial projects.",
      messageType: "text" as const,
      createdAt: new Date().toISOString(),
      isAI: true
    }
  ];

  return (
    <Card data-testid="ai-assistant-card">
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center" data-testid="ai-assistant-title">
          <Bot className="mr-2 text-primary w-5 h-5" />
          AI Assistant
        </h3>
      </CardHeader>
      <CardContent>
        <div 
          className="h-80 overflow-y-auto space-y-3 mb-4 p-3 bg-muted/30 rounded-lg"
          data-testid="chat-messages"
        >
          {displayMessages.map((msg: any, index: number) => (
            <div key={msg.id || index} className="space-y-2">
              {msg.isUser && (
                <div className="flex justify-end">
                  <div 
                    className="chat-bubble-user max-w-xs px-3 py-2 rounded-lg rounded-br-none"
                    data-testid={`user-message-${index}`}
                  >
                    <p className="text-sm">{msg.message}</p>
                  </div>
                </div>
              )}
              {(msg.isAI || msg.response) && (
                <div className="flex justify-start">
                  <div 
                    className="chat-bubble-ai max-w-xs px-3 py-2 rounded-lg rounded-bl-none"
                    data-testid={`ai-message-${index}`}
                  >
                    <p className="text-sm">{msg.response}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="flex space-x-2">
          <Input
            type="text"
            placeholder="Ask about schedules, bids, team recommendations..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            disabled={sendMessageMutation.isPending}
            data-testid="chat-input"
          />
          <Button 
            onClick={handleSendMessage}
            disabled={sendMessageMutation.isPending || !message.trim()}
            data-testid="send-message-button"
          >
            <Send className="w-4 h-4" />
          </Button>
          <Button 
            variant="secondary"
            onClick={handleVoiceRecording}
            disabled={sendVoiceMutation.isPending}
            className={isRecording ? "bg-red-500 hover:bg-red-600" : ""}
            data-testid="voice-record-button"
          >
            {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </Button>
        </div>
        
        {isRecording && (
          <div className="mt-2 text-sm text-muted-foreground flex items-center" data-testid="recording-indicator">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></div>
            Recording... (speak for up to 30 seconds)
          </div>
        )}
      </CardContent>
    </Card>
  );
}
