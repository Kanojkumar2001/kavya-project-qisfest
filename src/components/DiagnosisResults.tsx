import { motion } from 'framer-motion';
import { X, AlertTriangle, Leaf, Heart, Droplets, Wind, Eye, CheckCircle } from 'lucide-react';
import { SkinCondition } from '../hooks/useSkinDiagnosis';
import { useState } from 'react';
import { submitDiagnosisFeedback, DiagnosisType } from '@/services/backendApi';
import { Loader2, Sparkles } from 'lucide-react';

interface DiagnosisResultsProps {
  conditions: SkinCondition[];
  onClose: () => void;
  type?: string;
  scanId?: string;
}

const TrainingFeedback = ({ scanId, diagnosisType, predictedCondition }: { scanId?: string; diagnosisType: string; predictedCondition: string }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctCondition, setCorrectCondition] = useState(predictedCondition);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!scanId || !diagnosisType) return;
    setIsSubmitting(true);
    try {
      await submitDiagnosisFeedback(scanId, diagnosisType as any, isCorrect ? predictedCondition : correctCondition);
      setIsSubmitted(true);
    } catch (e) {
      console.error(e);
      alert("Failed to submit feedback. Check console for details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 rounded-3xl bg-green-500/10 border-green-500/20 flex items-center gap-4 mt-8"
      >
        <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
          <CheckCircle size={24} />
        </div>
        <div>
          <h4 className="font-display text-lg text-foreground">Diagnosis feedback received</h4>
          <p className="text-sm text-muted-foreground">This image will be used to improve the accuracy of our AI models.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="glass-card p-6 rounded-3xl border border-dashed border-border/60 bg-secondary/5 mt-8">
      <div className="flex items-center gap-3 mb-4">
        <Sparkles className="text-sacred-gold" size={20} />
        <h4 className="font-medium text-foreground">Was this diagnosis accurate?</h4>
      </div>

      {isCorrect === null ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Help our Ayurvedic AI learn by confirming the detection of <span className="text-foreground font-bold">{predictedCondition || 'Healthy'}</span>.</p>
          <div className="flex gap-3">
            <button
              onClick={() => setIsCorrect(true)}
              className="flex-1 py-2 px-4 bg-green-500/10 text-green-600 rounded-xl hover:bg-green-500/20 transition-colors font-medium text-sm"
            >
              Correct
            </button>
            <button
              onClick={() => setIsCorrect(false)}
              className="flex-1 py-2 px-4 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive/20 transition-colors font-medium text-sm"
            >
              Incorrect
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {!isCorrect && (
            <div>
              <label className="text-xs text-muted-foreground uppercase font-bold mb-1 block">What was the actual condition?</label>
              <input
                type="text"
                value={correctCondition}
                onChange={(e) => setCorrectCondition(e.target.value)}
                placeholder="e.g. Jaundice, Acne, Healthy..."
                className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => setIsCorrect(null)}
              className="py-2 px-4 border border-border rounded-xl text-muted-foreground hover:bg-secondary/50 transition-colors text-sm"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || (!isCorrect && !correctCondition)}
              className="flex-1 py-2 px-4 bg-primary text-primary-foreground rounded-xl shadow-lg hover:shadow-primary/20 transition-all font-bold text-sm flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
              Confirm & Train AI
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const DiagnosisResults = ({ conditions, onClose, type = 'skin', scanId }: DiagnosisResultsProps) => {
  const getIcon = () => {
    switch (type) {
      case 'eye': return <Eye className="w-5 h-5 text-blue-500" />;
      case 'tongue': return <Wind className="w-5 h-5 text-purple-500" />;
      case 'nail': return <Droplets className="w-5 h-5 text-amber-500" />;
      default: return <Leaf className="w-5 h-5 text-herbal" />;
    }
  };

  const getHeaderColor = () => {
    switch (type) {
      case 'eye': return 'border-blue-500/30';
      case 'tongue': return 'border-purple-500/30';
      case 'nail': return 'border-amber-500/30';
      default: return 'border-herbal/30';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Results for each condition */}
      <div className="space-y-6">
        {conditions.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center bg-gradient-to-br from-herbal/10 to-sacred-gold/10 border-herbal/20">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"
            >
              <CheckCircle className="w-12 h-12 text-herbal" />
            </motion.div>
            <h3 className="text-2xl font-display text-foreground">Sama Dosha (Balanced)</h3>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">Your {type} analysis shows optimal health with no acute abnormalities detected. Keep maintaining your natural lifestyle!</p>
          </div>
        ) : conditions[0].condition === "Incorrect Image Category" ? (
          <div className="glass-card p-10 rounded-[2.5rem] border-2 border-amber-500/30 bg-amber-500/5 text-center">
            <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-amber-600" />
            </div>
            <h3 className="text-2xl font-display text-amber-700 dark:text-amber-400 mb-4">Wrong Image Type?</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
              It looks like you might have scanned a <strong>medicine package</strong> or a non-relevant object. {conditions[0].causes[0]}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.location.href = '/converter'}
                className="px-8 py-3 bg-amber-600 text-white rounded-2xl font-bold shadow-lg shadow-amber-600/20 hover:scale-105 transition-transform"
              >
                Go to Medicine Scanner
              </button>
              <button
                onClick={onClose}
                className="px-8 py-3 bg-secondary text-foreground rounded-2xl font-bold"
              >
                Try Scanning Again
              </button>
            </div>
          </div>
        ) : (
          conditions.map((condition, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`glass-card p-6 md:p-8 rounded-3xl border ${getHeaderColor()} shadow-xl relative overflow-hidden`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

              {/* Condition Title */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {getIcon()}
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{type} Analysis</span>
                  </div>
                  <h3 className="font-display text-2xl md:text-3xl text-foreground">{condition.condition}</h3>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-tight ${condition.severity === 'severe'
                      ? 'bg-destructive/10 text-destructive border border-destructive/20'
                      : condition.severity === 'moderate'
                        ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                        : 'bg-green-500/10 text-green-600 border border-green-500/20'
                      }`}
                  >
                    {condition.severity}
                  </span>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold">Accuracy</span>
                    <span className={`text-sm font-mono font-bold ${condition.confidence > 0.8 ? 'text-green-500' :
                      condition.confidence > 0.5 ? 'text-amber-500' :
                        'text-destructive'
                      }`}>
                      {(condition.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Causes */}
              <div className="mb-8">
                <h4 className="font-bold text-foreground mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Diagnostic Insights
                </h4>
                <div className="bg-secondary/20 rounded-2xl p-5 border border-border/10">
                  {condition.causes.map((cause, i) => (
                    <p key={i} className="text-base text-muted-foreground leading-relaxed">
                      {cause}
                    </p>
                  ))}
                </div>
              </div>

              {/* Ayurvedic Remedies */}
              <div>
                <h4 className="font-bold text-foreground mb-5 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <Leaf className="w-4 h-4 text-herbal" />
                  Personalized Ayurvedic Protocol
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Internal Remedies */}
                  {condition.ayurvedicRemedies.internal.length > 0 && (
                    <div className="bg-gradient-to-br from-herbal/10 to-transparent rounded-2xl p-5 border border-herbal/10">
                      <h5 className="font-bold text-foreground mb-4 text-sm flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-herbal" />
                        Internal Healing
                      </h5>
                      <ul className="space-y-3">
                        {condition.ayurvedicRemedies.internal.map((remedy, i) => (
                          <li key={i} className="text-sm text-foreground/80 flex items-start gap-3">
                            <CheckCircle className="w-4 h-4 text-herbal shrink-0 mt-0.5" />
                            <span>{remedy}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* External Remedies */}
                  {condition.ayurvedicRemedies.external.length > 0 && (
                    <div className="bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl p-5 border border-blue-500/10">
                      <h5 className="font-bold text-foreground mb-4 text-sm flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        External Application
                      </h5>
                      <ul className="space-y-3">
                        {condition.ayurvedicRemedies.external.map((remedy, i) => (
                          <li key={i} className="text-sm text-foreground/80 flex items-start gap-3">
                            <CheckCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                            <span>{remedy}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Lifestyle Changes */}
                  <div className="bg-gradient-to-br from-amber-500/10 to-transparent rounded-2xl p-5 border border-amber-500/10">
                    <h5 className="font-bold text-foreground mb-4 text-sm flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Lifestyle & Diet
                    </h5>
                    <ul className="space-y-3">
                      {condition.ayurvedicRemedies.lifestyle.map((change, i) => (
                        <li key={i} className="text-sm text-foreground/80 flex items-start gap-3">
                          <CheckCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>{change}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Healing Herbs */}
                  <div className="bg-gradient-to-br from-green-600/10 to-transparent rounded-2xl p-5 border border-green-600/10">
                    <h5 className="font-bold text-foreground mb-4 text-sm flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
                      Key Herbs
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {condition.ayurvedicRemedies.herbs.map((herb, i) => (
                        <span key={i} className="px-3 py-1 bg-green-600/10 text-green-700 rounded-lg text-xs font-bold border border-green-600/10">
                          {herb}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Warnings */}
              {condition.warnings.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 + 0.3 }}
                  className="mt-8 bg-destructive/5 border border-destructive/20 rounded-2xl p-5"
                >
                  <h5 className="font-bold text-destructive mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    Medical Precautions
                  </h5>
                  <ul className="space-y-2">
                    {condition.warnings.map((warning, i) => (
                      <li key={i} className="text-sm text-destructive/80 flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-destructive" />
                        {warning}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* Training Feedback */}
      {scanId && (
        <TrainingFeedback
          scanId={scanId}
          diagnosisType={type}
          predictedCondition={conditions.length > 0 ? conditions[0].condition : 'Healthy'}
        />
      )}

      {/* General Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-8 rounded-3xl border border-primary/10 mt-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
        <h3 className="font-display text-2xl text-foreground mb-6">Holistic Wellness Foundation</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Hydration</p>
              <p className="text-xs text-muted-foreground mt-1">Drink 3-4 liters of warm water daily</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
              <Wind className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Respiration</p>
              <p className="text-xs text-muted-foreground mt-1">Practice Pranayama for 15 mins daily</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 text-pink-500" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Restoration</p>
              <p className="text-xs text-muted-foreground mt-1">Synchronized sleep pattern (10PM-6AM)</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-herbal/10 flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5 text-herbal" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">Nutrition</p>
              <p className="text-xs text-muted-foreground mt-1">Eat fresh, seasonal Satvic meals</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 p-6 bg-secondary/30 rounded-2xl border border-border/50 text-center"
      >
        <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          <strong className="text-foreground">Medical Disclaimer:</strong> This AI-driven analysis is for wellness educational purposes only and does not constitute medical advice or diagnosis. Always consult with a qualified health professional or Ayurvedic physician before starting any new treatment protocol.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default DiagnosisResults;
