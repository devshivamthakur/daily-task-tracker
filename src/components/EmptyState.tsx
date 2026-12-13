import { motion } from "framer-motion";
import { FiCheck, FiPlus } from "react-icons/fi";

export function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface-sunken grid place-items-center px-5 py-14 text-center sm:py-20"
    >
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground">
        <FiCheck className="h-8 w-8" strokeWidth={2.2} />
      </div>
      <h3 className="mt-5 text-xl font-bold tracking-tight">A clear day starts here.</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Add one thing you want to get done. Small steps build momentum.
      </p>
      <button className="btn btn-primary mt-6" onClick={onAdd}>
        <FiPlus className="h-4 w-4" />
        Create your first task
      </button>
    </motion.div>
  );
}
