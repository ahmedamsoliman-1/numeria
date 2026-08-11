import { analyzeNumber } from "@/lib/numbers/analyze";
import { NumberInput } from "@/components/NumberInput";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Hash, 
  Languages, 
  Ruler, 
  Info, 
  Clock, 
  Database, 
  Binary,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { parseNumberInput } from "@/lib/numbers/parse";

import { cn } from "@/lib/utils";

import { getScaleLadder } from "@/lib/numbers/magnitude";

interface NumberPageProps {
  params: Promise<{
    value: string;
  }>;
}

export async function generateMetadata({ params }: NumberPageProps) {
  const { value } = await params;
  const bigValue = parseNumberInput(value);
  
  if (!bigValue) return { title: "Number Not Found | Numeria" };
  
  const analysis = analyzeNumber(bigValue);
  if (!analysis) return { title: "Analysis Error | Numeria" };

  return {
    title: `${analysis.formatted} | Numeria`,
    description: `Explore ${analysis.compact} in words, scale, and comparisons. English: ${analysis.words.en.slice(0, 100)}...`,
    openGraph: {
      title: `${analysis.formatted} — Numeria`,
      description: `Detailed analysis of ${analysis.formatted} (${analysis.compact}). See it in multiple languages and relativistic perspectives.`,
    }
  };
}

export default async function NumberPage({ params }: NumberPageProps) {
  const { value } = await params;
  const bigValue = parseNumberInput(value);
  
  if (!bigValue) {
    notFound();
  }

  const analysis = analyzeNumber(bigValue);
  
  if (!analysis) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Numeria.</span>
          </Link>
          <div className="flex-1 max-w-md mx-4">
            <NumberInput initialValue={analysis.formatted} className="scale-75 origin-right" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Number Analysis</h2>
          <h1 className="text-5xl md:text-7xl font-black break-all text-slate-900 dark:text-white">
            {analysis.formatted}
          </h1>
          <p className="text-xl text-slate-500 dark:text-slate-400 font-mono italic">
            &ldquo;{analysis.words.en}&rdquo;
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Core Stats */}
          <div className="lg:col-span-2 space-y-8">
            {/* Anatomy Card */}
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                  <Info className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle>Anatomy</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <StatItem label="Digits" value={analysis.digits.toString()} />
                  <StatItem label="Sign" value={analysis.sign} className="capitalize" />
                  <StatItem label="Type" value={analysis.isInteger ? "Integer" : "Decimal"} />
                  <StatItem label="Magnitude" value={analysis.magnitude.name} />
                </div>
                
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                   <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Decomposition</p>
                   <div className="flex flex-wrap gap-2 items-center font-mono text-lg">
                      {analysis.formatted.split(',').map((part, i, arr) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm group relative">
                            {part}
                            <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white px-2 py-0.5 rounded pointer-events-none whitespace-nowrap">
                              {arr.length - 1 - i === 0 ? "Units" : 
                               arr.length - 1 - i === 1 ? "Thousands" :
                               arr.length - 1 - i === 2 ? "Millions" :
                               arr.length - 1 - i === 3 ? "Billions" : 
                               arr.length - 1 - i === 4 ? "Trillions" : "Scale"}
                            </span>
                          </div>
                          {i < arr.length - 1 && <span className="text-slate-300">|</span>}
                        </div>
                      ))}
                   </div>
                </div>
              </CardContent>
            </Card>

            {/* Multilingual Card */}
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                  <Languages className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle>Multilingual Interpretation</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="en">
                  <TabsList className="w-full justify-start overflow-x-auto">
                    <TabsTrigger value="en">English</TabsTrigger>
                    <TabsTrigger value="ar">Arabic</TabsTrigger>
                    <TabsTrigger value="fr">French</TabsTrigger>
                    <TabsTrigger value="hi">Hindi</TabsTrigger>
                  </TabsList>
                  <div className="mt-6 p-6 rounded-xl bg-slate-50 dark:bg-slate-900 min-h-[100px] flex items-center">
                    <TabsContent value="en" className="text-xl font-medium leading-relaxed">
                      {analysis.words.en}
                    </TabsContent>
                    <TabsContent value="ar" className="text-2xl font-bold leading-relaxed w-full text-right" dir="rtl">
                      {analysis.words.ar}
                    </TabsContent>
                    <TabsContent value="fr" className="text-xl font-medium leading-relaxed">
                      {analysis.words.fr}
                    </TabsContent>
                    <TabsContent value="hi" className="text-xl font-medium leading-relaxed">
                      {analysis.words.hi}
                    </TabsContent>
                  </div>
                </Tabs>
              </CardContent>
            </Card>

            {/* Properties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400">Mathematical Properties</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <PropertyRow label="Even Number" value={analysis.properties.even ? "Yes" : "No"} />
                  <PropertyRow label="Palindrome" value={analysis.properties.palindrome ? "Yes" : "No"} />
                  <PropertyRow label="Sum of Digits" value={analysis.properties.digitSum.toString()} />
                  <PropertyRow label="Digital Root" value={analysis.properties.digitalRoot.toString()} />
                  <PropertyRow label="Binary" value={analysis.properties.binary.length > 20 ? analysis.properties.binary.slice(0, 20) + "..." : analysis.properties.binary} />
                  <PropertyRow label="Hexadecimal" value={analysis.properties.hex} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400">Representations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <PropertyRow label="Scientific" value={analysis.scientific} />
                  <PropertyRow label="Compact" value={analysis.compact} />
                  <PropertyRow label="Normalized" value={analysis.normalized} />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Column: Perspective & Scale */}
          <div className="space-y-8">
            {/* Magnitude Ladder */}
            <Card className="bg-slate-900 dark:bg-slate-900 text-white overflow-hidden border-none shadow-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-slate-400 text-sm font-bold uppercase tracking-widest">
                  <Ruler className="w-4 h-4" />
                  Scale Ladder
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                {getScaleLadder().map((m) => {
                  const isActive = analysis.magnitude.power === m.power;
                  return (
                    <div 
                      key={m.power} 
                      className={cn(
                        "group flex justify-between items-center p-3 rounded-xl transition-all duration-300",
                        isActive 
                          ? "bg-primary text-white scale-[1.02] shadow-lg" 
                          : "hover:bg-white/5 opacity-40 hover:opacity-100"
                      )}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-sm tracking-tight">{m.name}</span>
                        <span className="text-[10px] opacity-70 font-mono">10^{m.power}</span>
                      </div>
                      {isActive && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-tighter bg-white/20 px-2 py-0.5 rounded">You are here</span>
                          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Relativistic Perspective (MVP example for time/storage) */}
            <Card className="relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Clock className="w-24 h-24 rotate-12" />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Time Perspective
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  If this number represented seconds, it would be approximately:
                </p>
                <div className="grid grid-cols-1 gap-3">
                  <PerspectiveItem 
                    value={`${(parseFloat(analysis.value.toString()) / 31536000).toFixed(1)}`} 
                    label="Years" 
                  />
                  <PerspectiveItem 
                    value={`${(parseFloat(analysis.value.toString()) / 86400).toFixed(0)}`} 
                    label="Days" 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Database className="w-24 h-24 -rotate-12" />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-primary" />
                  Data Perspective
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  If this number represented bytes, it would be:
                </p>
                <div className="grid grid-cols-1 gap-3">
                  <PerspectiveItem 
                    value={analysis.compact + "B"} 
                    label="Decimal Scale" 
                  />
                   <PerspectiveItem 
                    value={`${(parseFloat(analysis.value.toString()) / (1024 ** 3)).toFixed(2)} GiB`} 
                    label="Binary Scale" 
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatItem({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={cn("text-xl font-bold text-slate-900 dark:text-white", className)}>{value}</p>
    </div>
  );
}

function PropertyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2 overflow-hidden">
      <span className="text-sm text-slate-500 dark:text-slate-400 shrink-0">{label}</span>
      <span className="text-sm font-mono font-bold text-slate-900 dark:text-white truncate ml-4" title={value}>{value}</span>
    </div>
  );
}

function PerspectiveItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
      <div className="text-2xl font-black text-slate-900 dark:text-white">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
    </div>
  );
}
