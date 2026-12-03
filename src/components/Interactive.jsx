import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const ROLES = [
  "FULL-STACK DEVELOPER",
  "WEB & MOBILE BUILDER",
  "API & DATABASE TINKERER",
  "PIXEL-PERFECT UI CRAFTER",
];

// Types out one role at a time, deletes it, then moves to the next.
// Hovering pauses it so a visitor can read the line.
export function RoleTyper() {
  const reduce = useReducedMotion();
  const [text, setText] = useState(reduce ? ROLES[0] : "");
  const [roleIndex, setRoleIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return undefined;
    const target = ROLES[roleIndex];
    let timer;
    if (!deleting && text === target) {
      timer = setTimeout(() => setDeleting(true), 1800);
    } else if (deleting && text === "") {
      timer = setTimeout(() => {
        setDeleting(false);
        setRoleIndex((i) => (i + 1) % ROLES.length);
      }, 300);
    } else {
      timer = setTimeout(
        () => setText((prev) => (deleting ? target.slice(0, prev.length - 1) : target.slice(0, prev.length + 1))),
        deleting ? 32 : 70
      );
    }
    return () => clearTimeout(timer);
  }, [text, deleting, roleIndex, paused, reduce]);

  return (
    <span
      className="role-typed"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-live="off"
    >
      {text}
      <i className="role-caret" aria-hidden="true" />
    </span>
  );
}

// Splits text into characters that each react to the pointer.
export function WobbleText({ text }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          className="wobble-char"
          whileHover={{ y: -5, rotate: i % 2 ? 8 : -8, scale: 1.08 }}
          transition={{ type: "spring", stiffness: 420, damping: 12 }}
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}
