import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    Activity,
    Droplets,
    Thermometer,
    Moon,
    AlertCircle,
    TrendingUp,
    Plus,
    ArrowRight,
    Info,
    CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';

interface CycleEntry {
    date: string;
    flow: 'None' | 'Light' | 'Medium' | 'Heavy';
    pain: number; // 0-10
    energy: number; // 0-10
    water: number; // glasses
    sleep: number; // hours
    symptoms: string[];
}

const STORAGE_KEY = 'devi_arogya_cycle_logs';

const CycleTracker = () => {
    const [logs, setLogs] = useState<CycleEntry[]>([]);
    const [isLogging, setIsLogging] = useState(false);
    const [todayForm, setTodayForm] = useState<CycleEntry>({
        date: new Date().toISOString().split('T')[0],
        flow: 'Medium',
        pain: 2,
        energy: 7,
        water: 8,
        sleep: 7,
        symptoms: []
    });

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            setLogs(JSON.parse(saved));
        }
    }, []);

    const saveLog = () => {
        const newLogs = [...logs.filter(l => l.date !== todayForm.date), todayForm];
        setLogs(newLogs);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newLogs));
        setIsLogging(false);
        toast.success("Daily cycle metrics logged accurately!");
    };

    const calculateNextPeriod = () => {
        if (logs.length < 1) return 'Not enough data';
        const periodStarts = logs
            .filter(l => l.flow !== 'None')
            .sort((a, b) => b.date.localeCompare(a.date));

        if (periodStarts.length === 0) return 'Log your last period to predict';

        const lastStart = new Date(periodStarts[0].date);
        const nextStart = new Date(lastStart);
        nextStart.setDate(nextStart.getDate() + 28); // Default 28 day cycle

        return nextStart.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
    };

    const getSymptomInsights = () => {
        const last7 = logs.slice(-7);
        const avgPain = last7.reduce((acc, l) => acc + l.pain, 0) / (last7.length || 1);
        const avgEnergy = last7.reduce((acc, l) => acc + l.energy, 0) / (last7.length || 1);

        if (avgPain > 6) return "Pitta imbalance detected (Excess heat). Try cooling herbs like Shatavari.";
        if (avgEnergy < 4) return "Vata imbalance detected (Prana depletion). Ensure warm, grounding foods.";
        return "Your hormonal rhythms appear balanced (Sama Dosha).";
    };

    return (
        <div className="space-y-6">
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-3xl border-primary/20 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 opacity-10">
                        <Calendar className="w-24 h-24" />
                    </div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">Next Predicted Cycle</p>
                    <h4 className="text-2xl font-display text-primary">{calculateNextPeriod()}</h4>
                    <p className="text-[10px] text-muted-foreground mt-2 leading-tight">Based on a standardized 28-day lunar rhythm</p>
                </div>

                <div className="glass-card p-6 rounded-3xl border-herbal/20 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 opacity-10">
                        <Activity className="w-24 h-24" />
                    </div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">Cycle Phase</p>
                    <h4 className="text-2xl font-display text-herbal">Follicular (Kapha)</h4>
                    <p className="text-[10px] text-muted-foreground mt-2 leading-tight">Ideal for new beginnings and active rituals</p>
                </div>

                <div className="glass-card p-6 rounded-3xl border-sacred-gold/20 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 opacity-10">
                        <TrendingUp className="w-24 h-24" />
                    </div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">Wellness Insight</p>
                    <div className="flex gap-2 items-start mt-1">
                        <CheckCircle2 className="w-4 h-4 text-sacred-gold shrink-0 mt-1" />
                        <p className="text-sm font-medium leading-tight">{getSymptomInsights()}</p>
                    </div>
                </div>
            </div>

            {/* Main Tracker Container */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-6">
                    <div className="glass-card p-8 rounded-[2rem] border-border/40">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-display text-2xl">Cycle Log</h3>
                            <button
                                onClick={() => setIsLogging(true)}
                                className="px-6 py-2 rounded-xl bg-primary text-white text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                            >
                                Log Today's Detail
                            </button>
                        </div>

                        <div className="space-y-4">
                            {logs.length === 0 ? (
                                <div className="text-center py-10 opacity-50">
                                    <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                                    <p className="text-muted-foreground italic">No metrics recorded yet. Start tracking for accurate insights.</p>
                                </div>
                            ) : (
                                logs.slice(-5).reverse().map((log) => (
                                    <div key={log.date} className="flex items-center justify-between p-5 rounded-2xl bg-secondary/20 border border-border/30">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-muted-foreground">{new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                                            <span className="text-base font-medium">Flow: <span className="text-primary">{log.flow}</span></span>
                                        </div>
                                        <div className="flex gap-6 items-center">
                                            <div className="text-center">
                                                <span className="text-[10px] text-muted-foreground uppercase font-bold px-2 py-0.5 rounded-full bg-red-400/10 text-red-400">Pain</span>
                                                <p className="font-display text-lg">{log.pain}/10</p>
                                            </div>
                                            <div className="text-center">
                                                <span className="text-[10px] text-muted-foreground uppercase font-bold px-2 py-0.5 rounded-full bg-blue-400/10 text-blue-400">Energy</span>
                                                <p className="font-display text-lg">{log.energy}/10</p>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-herbal" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="p-6 rounded-3xl bg-secondary/10 border border-border/50">
                        <h4 className="font-bold flex items-center gap-2 mb-4 text-lg">
                            <Info className="w-5 h-5 text-sacred-gold" />
                            Tracking Guidelines
                        </h4>
                        <ul className="space-y-4">
                            {[
                                "Measure Flow: Estimate based on pad/cup usage (Light=1-2, Medium=2-4, Heavy=4+)",
                                "Pain Levels: Scale 1-3 is mild, 4-7 moderate, 8-10 severe Pitta/Vata aggravation.",
                                "Hydration: Aim for 8-12 glasses (2-3L) during menstruation.",
                                "Sleep: Prioritize 7-9 hours for Ojas (vitality) recovery."
                            ].map((t, i) => (
                                <li key={i} className="flex gap-3 text-sm text-muted-foreground">
                                    <span className="w-1.5 h-1.5 rounded-full bg-sacred-gold shrink-0 mt-1.5 shadow-[0_0_8px_rgba(255,215,0,0.5)]" />
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="p-8 rounded-[2rem] bg-gradient-to-br from-primary/10 to-sacred-gold/10 border border-primary/20">
                        <h4 className="font-display text-xl mb-4">Lunar Wisdom</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed italic">
                            "The female biological rhythm is deeply connected to the moon's phases. Tracking these shifts allows you to adjust your life to your natural state of flow rather than fighting against it."
                        </p>
                    </div>
                </div>
            </div>

            {/* Logging Dialog */}
            <AnimatePresence>
                {isLogging && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsLogging(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative bg-background w-full max-w-xl rounded-[2.5rem] shadow-2xl p-8 space-y-8"
                        >
                            <h3 className="font-display text-3xl">Log Metrics</h3>

                            <div className="grid grid-cols-2 gap-6 pb-2">
                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                                        <Droplets className="w-4 h-4" /> Flow Intensity
                                    </label>
                                    <select
                                        value={todayForm.flow}
                                        onChange={(e: any) => setTodayForm({ ...todayForm, flow: e.target.value })}
                                        className="w-full bg-secondary/20 border border-border/50 p-4 rounded-2xl outline-none focus:border-primary transition-colors text-foreground"
                                    >
                                        {['None', 'Light', 'Medium', 'Heavy'].map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                                        <Thermometer className="w-4 h-4" /> Pain Level (1-10)
                                    </label>
                                    <input
                                        type="range" min="0" max="10"
                                        value={todayForm.pain}
                                        onChange={e => setTodayForm({ ...todayForm, pain: Number(e.target.value) })}
                                        className="w-full accent-primary h-2 bg-secondary rounded-lg appearance-none cursor-pointer mt-4"
                                    />
                                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                                        <span>NONE</span>
                                        <span className="text-primary text-base font-display">{todayForm.pain}</span>
                                        <span>SEVERE</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                                        <Activity className="w-4 h-4" /> Energy level
                                    </label>
                                    <input
                                        type="range" min="0" max="10"
                                        value={todayForm.energy}
                                        onChange={e => setTodayForm({ ...todayForm, energy: Number(e.target.value) })}
                                        className="w-full accent-herbal h-2 bg-secondary rounded-lg appearance-none cursor-pointer mt-4"
                                    />
                                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                                        <span>LOW</span>
                                        <span className="text-herbal text-base font-display">{todayForm.energy}</span>
                                        <span>HIGH</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase text-muted-foreground">Water</label>
                                        <input type="number" value={todayForm.water} onChange={e => setTodayForm({ ...todayForm, water: Number(e.target.value) })} className="bg-secondary/20 border border-border/50 p-3 rounded-xl w-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase text-muted-foreground">Sleep</label>
                                        <input type="number" value={todayForm.sleep} onChange={e => setTodayForm({ ...todayForm, sleep: Number(e.target.value) })} className="bg-secondary/20 border border-border/50 p-3 rounded-xl w-full" />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={saveLog}
                                className="w-full py-5 rounded-2xl bg-gradient-to-r from-primary to-rose-400 text-white font-bold shadow-xl shadow-primary/30 flex items-center justify-center gap-3 active:scale-[0.98] transition-all"
                            >
                                Save Accurate Metrics <ArrowRight className="w-5 h-5" />
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CycleTracker;
