import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';

export default function Flashcard({ question, answer, index }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="h-44 cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div 
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5 }}
        className="w-full h-full relative border border-slate-700/80 rounded-xl bg-slate-800 p-5 flex flex-col justify-between shadow-md hover:border-indigo-500/50 transition-colors"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front (Question) */}
        <div 
          className="absolute inset-0 p-5 flex flex-col justify-between backface-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div>
            <span className="text-[10px] font-bold tracking-wider text-indigo-400 uppercase">
              Question #{index + 1}
            </span>
            <p className="text-sm font-medium text-slate-100 mt-2">{question}</p>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <RotateCw size={12} /> Click to flip answer
          </div>
        </div>

        {/* Back (Answer) */}
        <div 
          className="absolute inset-0 p-5 flex flex-col justify-between bg-indigo-950/90 rounded-xl border border-indigo-500/40 backface-hidden"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div>
            <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
              Answer
            </span>
            <p className="text-sm text-slate-200 mt-2">{answer}</p>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-indigo-300">
            <RotateCw size={12} /> Click to view question
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}