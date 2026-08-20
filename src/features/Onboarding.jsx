import { motion } from 'framer-motion';
import Icon from '../components/Icon';
import { useFocusFlowStore } from '../store/useFocusFlowStore';

export default function Onboarding() {
  const completeOnboarding = useFocusFlowStore((state) => state.completeOnboarding);

  return (
    <div className="grid h-screen w-screen place-items-center overflow-hidden bg-surface-dim px-6 text-on-surface">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,220,229,0.1),transparent_44%)]" />
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex w-full max-w-lg flex-col items-center text-center"
      >
        <div className="relative mb-stack-lg aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-white/50 bg-[#1a1d23] shadow-[0_0_54px_rgba(0,220,229,0.14)]">
          <div className="absolute inset-8 rounded-xl border border-cyan/30 bg-[radial-gradient(circle_at_center,rgba(0,220,229,0.38),rgba(26,29,35,0.9)_58%)]" />
          <div className="absolute left-1/2 top-[44%] h-24 w-48 -translate-x-1/2 rounded-lg border border-cyan/50 bg-cyan/35 shadow-glow" />
          <div className="absolute left-1/2 top-[36%] -translate-x-1/2 font-display text-xl font-bold text-white">
            Focus<span className="text-cyan">Flow</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-surface-dim to-transparent" />
        </div>
        <h1 className="font-display text-5xl font-bold text-primary-fixed">FocusFlow</h1>
        <p className="mt-stack-sm max-w-md text-lg leading-7 text-on-surface-variant">
          Level up your learning with FocusFlow's adaptive study ecosystem.
        </p>
        <button
          type="button"
          onClick={completeOnboarding}
          className="mt-stack-lg flex w-full items-center justify-center gap-3 rounded-xl bg-primary-fixed-dim px-12 py-4 text-xl font-bold text-black transition hover:bg-primary-fixed active:scale-[0.98] sm:w-auto"
        >
          Get Started
          <Icon name="arrow_forward" className="text-2xl" />
        </button>
        <div className="mt-stack-lg flex gap-2 opacity-60">
          <div className="h-1 w-8 rounded-full bg-primary-fixed-dim" />
          <div className="h-1 w-2 rounded-full bg-surface-variant" />
          <div className="h-1 w-2 rounded-full bg-surface-variant" />
        </div>
      </motion.main>
    </div>
  );
}
