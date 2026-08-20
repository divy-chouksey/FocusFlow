import { motion } from 'framer-motion';

export default function Modal({ title, children }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1a1d23]/45 px-5 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-surface-container-lowest p-6 shadow-soft"
      >
        <h3 className="font-display text-2xl font-bold text-primary">{title}</h3>
        <div className="mt-5">{children}</div>
      </motion.div>
    </div>
  );
}
