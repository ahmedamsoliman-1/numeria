import { analyzeNumber } from "@/lib/numbers/analyze";
import { NumberInput } from "@/components/NumberInput";
import Link from "next/link";
import { ArrowRight, Hash, Languages, Ruler, Info } from "lucide-react";

export default function Home() {
  const exampleNumber = "2592846145";
  const analysis = analyzeNumber(exampleNumber);

  if (!analysis) return null;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      <div className="w-full max-w-4xl text-center space-y-12">
        {/* Hero Header */}
        <div className="space-y-6">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium animate-in fade-in slide-in-from-bottom-2 duration-700">
            <Hash className="w-4 h-4 mr-2" />
            Discover the stories behind numbers
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tight text-slate-900 dark:text-white">
            Numeria<span className="text-primary">.</span>
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            The ultimate number engine. Precise calculations, multilingual interpretations, and relativistic perspectives for any value you can imagine.
          </p>
        </div>

        {/* Main Interaction */}
        <NumberInput />

        {/* Example Preview */}
        <div className="pt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600">
            Featured Discovery
          </p>
          
          <Link 
            href={`/number/${exampleNumber}`}
            className="group block p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur hover:bg-white dark:hover:bg-slate-900 transition-all shadow-xl hover:shadow-2xl"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
              <div className="space-y-2">
                <span className="text-primary font-mono text-lg font-bold">2,592,846,145</span>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                  Two Billion, Five Hundred Ninety-Two Million...
                </h3>
                <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <Languages className="w-4 h-4" />
                    <span>EN, AR, FR, HI</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Ruler className="w-4 h-4" />
                    <span>Billion Scale</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-primary group-hover:text-white transition-all">
                <ArrowRight className="w-6 h-6" />
              </div>
            </div>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-20">
          {[
            {
              icon: Languages,
              title: "Multilingual",
              desc: "Full number-to-words conversion in 4+ languages with RTL support."
            },
            {
              icon: Ruler,
              title: "Magnitude",
              desc: "Understand the scale with magnitude analysis and comparison ladders."
            },
            {
              icon: Info,
              title: "Anatomy",
              desc: "Deep dive into digit sums, properties, and scientific notations."
            }
          ].map((feature, i) => (
            <div key={i} className="space-y-4 p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <feature.icon className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white">{feature.title}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
