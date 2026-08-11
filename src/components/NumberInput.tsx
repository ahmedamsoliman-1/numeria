"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { parseNumberInput } from "@/lib/numbers/parse";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberInputProps {
  initialValue?: string;
  className?: string;
}

export function NumberInput({ initialValue = "", className }: NumberInputProps) {
  const [input, setInput] = useState(initialValue);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseNumberInput(input);
    if (parsed) {
      router.push(`/number/${parsed.toFixed()}`);
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      className={cn("relative w-full max-w-2xl mx-auto", className)}
    >
      <div className="relative group">
        <Input
          type="text"
          placeholder="Enter any number... (e.g. 2,592,846,145)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="h-16 pl-6 pr-14 text-xl rounded-2xl border-2 border-primary/10 bg-background/50 backdrop-blur-sm transition-all focus:border-primary/30 focus:ring-0 shadow-lg group-hover:shadow-xl"
        />
        <button
          type="submit"
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-md"
        >
          <Search className="w-6 h-6" />
        </button>
      </div>
    </form>
  );
}
