import { useState, useRef, useEffect } from "react";
import { useAiChat, useListTrips } from "@workspace/api-client-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Compass, Send, Loader2, User, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What are the best street food spots in Bangkok?",
  "Plan a 3-day itinerary for Jaipur under ₹15,000",
  "What's the best time to visit Bali?",
  "How do I get from Tokyo to Kyoto cheaply?",
  "What should I pack for a tropical vacation?",
  "Recommend budget hotels in Barcelona",
];

export function AiChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [tripId, setTripId] = useState<string>("none");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: trips } = useListTrips();
  const chat = useAiChat();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (content: string) => {
    if (!content.trim()) return;

    const userMsg: Message = { role: "user", content };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");

    chat.mutate(
      {
        data: {
          message: content,
          tripId: tripId !== "none" ? Number(tripId) : undefined,
          conversationHistory: messages.map(m => ({ role: m.role, content: m.content })),
        },
      },
      {
        onSuccess: (data: any) => {
          setMessages(prev => [...prev, { role: "assistant", content: data.message }]);
        },
        onError: () => {
          setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b mb-4">
        <div>
          <h1 className="text-3xl font-serif font-bold flex items-center gap-3">
            <Compass className="h-7 w-7 text-primary" />
            AI Travel Assistant
          </h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Ask anything about your travels — destinations, tips, budgets, itineraries.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Trip context:</span>
          <Select value={tripId} onValueChange={setTripId}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="None" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No trip selected</SelectItem>
              {trips?.map((trip: any) => (
                <SelectItem key={trip.id} value={String(trip.id)}>{trip.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-semibold mb-2">Your AI travel companion</h3>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed mb-8">
              Ask me anything about destinations, travel tips, budgeting, packing, or let me help you plan your next adventure.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="text-left text-sm px-4 py-3 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-muted-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
            }`}>
              {msg.role === "user" ? <User className="h-4 w-4" /> : <Compass className="h-4 w-4 text-primary" />}
            </div>
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-primary text-primary-foreground rounded-tr-sm"
                : "bg-card border border-border rounded-tl-sm"
            }`}>
              {msg.role === "assistant" ? (
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-0.5">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-0.5">{children}</ol>,
                    li: ({ children }) => <li className="leading-snug">{children}</li>,
                    h3: ({ children }) => <h3 className="font-semibold mt-3 mb-1 first:mt-0">{children}</h3>,
                    h2: ({ children }) => <h2 className="font-bold mt-3 mb-1 first:mt-0">{children}</h2>,
                    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                    code: ({ children }) => <code className="bg-muted px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {chat.isPending && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
              <Compass className="h-4 w-4 text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t pt-4">
        <div className="flex gap-3">
          <Input
            placeholder="Ask anything about travel..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={chat.isPending}
            className="flex-1 h-12 text-base"
          />
          <Button
            size="lg"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || chat.isPending}
            className="h-12 px-5"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
