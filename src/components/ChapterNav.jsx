import { AnimatePresence, motion } from "framer-motion";
import { scrollBridge } from "../lib/scrollBridge";
import { useBridge } from "../lib/useBridge";

const chapters = ["Intro", "About", "Skills", "Work", "Contact"];

export function ChapterNav() {
  const active = useBridge(scrollBridge.getActive);
  const ready = useBridge(scrollBridge.getReady);

  return (
    <AnimatePresence>
      {ready && (
        <motion.nav
          className="chapter-nav"
          aria-label="Chapters"
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          // The nav sits above the scroll surface, so forward wheel gestures to it.
          onWheel={(event) => scrollBridge.scrollBy(event.deltaY)}
        >
          {chapters.map((label, index) => (
            <button
              key={label}
              type="button"
              className={index === active ? "is-active" : ""}
              onClick={() => scrollBridge.goTo(index)}
              aria-label={`Go to ${label}`}
              aria-current={index === active ? "step" : undefined}
            >
              <span className="cn-label">{label}</span>
              <i />
            </button>
          ))}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
