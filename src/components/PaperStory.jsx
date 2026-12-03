import { Scroll, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { projects, skills } from "../data/portfolio";
import { Magnetic } from "./Magnetic";
import { RoleTyper, WobbleText } from "./Interactive";
import { scrollBridge } from "../lib/scrollBridge";
import { MAILTO, LINKS } from "../config";
import { useBridge } from "../lib/useBridge";

const reveal = {
  hidden: { opacity: 0, y: 34, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
  }
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.14, delayChildren: 0.1 } }
};

const textStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055, delayChildren: 0.04 } }
};

const floatIn = {
  hidden: { opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" },
  visible: {
    opacity: 1, y: 0, scale: 1, filter: "blur(0px)",
    transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] }
  }
};

const lineReveal = {
  hidden: { y: "110%", rotate: 3 },
  visible: { y: "0%", rotate: 0, transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] } }
};

const lineStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13, delayChildren: 0.05 } }
};

// One masked line of a headline: the text slides up from behind its own baseline.
function Line({ children }) {
  return (
    <span className="h-line">
      <motion.span className="h-line-inner" variants={lineReveal}>{children}</motion.span>
    </span>
  );
}

// `gate` chapters wait for the loader to lift instead of waiting to scroll into view.
function Chapter({ index, label, children, className = "", gate = false }) {
  const ready = useBridge(scrollBridge.getReady);
  const active = useBridge(scrollBridge.getActive);
  const [revealed, setRevealed] = useState(false);
  // A chapter appears once the story reaches it and then stays visible. This uses the
  // same scroll state as the chapter nav instead of IntersectionObserver, so the text
  // cannot stay hidden after the scene or layout changes.
  const due = gate ? ready : ready && active >= index - 1;
  useEffect(() => {
    if (due && !revealed) setRevealed(true);
  }, [due, revealed]);
  const shown = due || revealed;
  return (
    <section className={`paper-chapter ${className}`}>
      <motion.div
        className="paper-chapter-inner"
        variants={stagger}
        initial="hidden"
        animate={shown ? "visible" : "hidden"}
      >
        <motion.div className="paper-kicker" variants={reveal}>
          <span>✳</span> {label}
        </motion.div>
        {children}
      </motion.div>
      <span className="paper-chapter-index">0{index}</span>
    </section>
  );
}

function ProjectCard({ project, index, isActive }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(0, { stiffness: 160, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 160, damping: 18 });
  const glareX = useSpring(px, { stiffness: 200, damping: 25 });
  const glareY = useSpring(py, { stiffness: 200, damping: 25 });
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,.12), transparent 55%)`;

  const onMove = (event) => {
    if (reduce || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    rotateY.set((x - 0.5) * 7);
    rotateX.set((0.5 - y) * 6);
    px.set(x * 100);
    py.set(y * 100);
  };
  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.article
      className={`project-paper ${isActive ? "project-paper-active" : ""}`}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      animate={isActive ? { y: [0, -7, 0], boxShadow: ["4px 7px 0 rgba(0,0,0,.3)", "0 22px 48px rgba(0,0,0,.42)", "4px 7px 0 rgba(0,0,0,.3)"] } : { y: 0 }}
      transition={{ duration: 0.65, ease: "easeInOut" }}
      variants={reveal}
      whileHover={{ y: -9, scale: 1.018, transition: { duration: 0.28 } }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="project-image-wrap">
        <motion.img
          src={project.image}
          alt={`${project.name} project preview`}
          loading="lazy"
          whileHover={{ scale: 1.045 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
        <span className="project-image-index">PROJECT / {String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="project-paper-top">
        <span>FIELD NOTES / 0{index + 1}</span>
        <span>{project.type}</span>
      </div>
      <div className="project-paper-body">
        <div className="project-stamp">
          {String(index + 1).padStart(2, "0")}
          <small>PROJECT</small>
        </div>
        <div>
          <motion.div variants={textStagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
            <motion.h3 variants={floatIn}>{project.name}</motion.h3>
            <motion.p className="project-lead" variants={floatIn}>{project.summary}</motion.p>
            <motion.p className="project-detail" variants={floatIn}>{project.details}</motion.p>
            <motion.div className="paper-tags" variants={textStagger}>
              {project.stack.map((tag, tagIndex) => (
                <motion.span key={tag} variants={floatIn} whileHover={{ y: -3, scale: 1.06, rotate: tagIndex % 2 ? 1 : -1 }}>{tag}</motion.span>
              ))}
            </motion.div>
            <motion.div className="paper-project-links" variants={textStagger}>
              <motion.a variants={floatIn} whileHover={{ x: 4 }} href={project.link} target="_blank" rel="noreferrer">{project.linkLabel} ↗</motion.a>
              {project.relatedLinks?.map(link => (
                <motion.a variants={floatIn} whileHover={{ x: 4 }} key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</motion.a>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
      <motion.span className="project-glare" style={{ background: glare }} aria-hidden="true" />
      <div className="paper-tape" />
    </motion.article>
  );
}

export function PaperStory() {
  const scroll = useScroll();
  const progress = useRef(null);
  const storyRef = useRef(null);
  const reduce = useReducedMotion();
  const projectGallery = useRef(null);
  const [activeProject, setActiveProject] = useState(0);

  const moveProject = (direction) => {
    const nextIndex = (activeProject + direction + projects.length) % projects.length;
    const gallery = projectGallery.current;
    if (!gallery) return;
    setActiveProject(nextIndex);
    gallery.scrollTo({
      left: nextIndex * gallery.clientWidth,
      behavior: "smooth"
    });
  };

  const syncActiveProject = () => {
    const gallery = projectGallery.current;
    if (!gallery) return;
    const nextIndex = Math.round(gallery.scrollLeft / gallery.clientWidth);
    setActiveProject(Math.max(0, Math.min(projects.length - 1, nextIndex)));
  };

  // Let UI outside the canvas (chapter dots) drive this scroll surface.
  useEffect(() => {
    scrollBridge.setScroller({
      to: (index) => {
        const chapter = storyRef.current?.children[index];
        if (!chapter) return;
        // drei moves the HTML layer by (pages - 1) * height * offset, where
        // offset = scrollTop / (scrollHeight - height). Invert that to land the chapter at the top.
        const viewport = scroll.el.clientHeight;
        const travel = (scroll.pages - 1) * viewport;
        const threshold = scroll.el.scrollHeight - viewport;
        const top = Math.min(chapter.offsetTop, travel) * (threshold / travel);
        scroll.el.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      },
      by: (deltaY) => scroll.el.scrollBy({ top: deltaY })
    });
    return () => scrollBridge.setScroller(null);
  }, [scroll, reduce]);

  useFrame(({ size }) => {
    // WebKit can update an overflow element's scrollTop during momentum scrolling
    // without the scroll event and Drei's internal target staying in sync.
    // Reconcile the target from the actual scroll container every frame so the
    // damped offset driving both the HTML story and 3D scene cannot get stranded.
    const scrollElement = scroll.el;
    if (scrollElement) {
      const maxScroll = Math.max(0, scrollElement.scrollHeight - scrollElement.clientHeight);
      const nativeOffset = maxScroll > 0
        ? Math.max(0, Math.min(1, scrollElement.scrollTop / maxScroll))
        : 0;
      if (Number.isFinite(nativeOffset) && Math.abs(scroll.scroll.current - nativeOffset) > 0.0001) {
        scroll.scroll.current = nativeOffset;
      }
    }

    if (progress.current) {
      progress.current.style.transform = `scaleX(${Math.max(0.015, scroll.offset)})`;
    }
    const story = storyRef.current;
    if (!story) return;
    const top = scroll.el.scrollTop;
    // Where the HTML layer actually is on screen (damped offset, same formula as drei).
    const layerTop = scroll.offset * (scroll.pages - 1) * size.height;
    const middle = layerTop + size.height * 0.5;
    let current = 0;
    for (let i = 0; i < story.children.length; i++) {
      if (story.children[i].offsetTop <= middle) current = i;
    }
    scrollBridge.setActive(current);
    scrollBridge.setScrolled(top > 40);
  });

  return (
    <Scroll html>
      <div className="paper-html-layer">
        <div className="paper-scroll-progress" ref={progress} />
        <div className="paper-story" ref={storyRef}>
          <Chapter index={1} label="A SMALL INTRODUCTION" className="paper-hero" gate>
            <motion.div variants={textStagger}>
              <motion.p className="paper-overline" variants={floatIn}><span>✳</span><RoleTyper /></motion.p>
              <motion.h1 variants={lineStagger}>
                <Line><WobbleText text="Hi, I am" /></Line>
                <Line><em><WobbleText text="Manoj" /></em></Line>
                <Line><WobbleText text="Bhandari." /></Line>
              </motion.h1>
            </motion.div>
            <motion.p className="paper-intro" variants={reveal}>
              I build web and mobile applications, from clean, intuitive interfaces to the APIs and databases behind them. I enjoy solving practical problems and turning ideas into reliable products.
            </motion.p>
            <motion.div className="paper-hero-actions" variants={reveal}>
              <Magnetic><a href="#work" onClick={(e) => { e.preventDefault(); scrollBridge.goTo(3); }}>FOLLOW THE PATH <span>↓</span></a></Magnetic>
              <Magnetic><a href={MAILTO}>SAY HELLO ↗</a></Magnetic>
            </motion.div>
            <motion.div className="paper-doodle" animate={{ rotate: [15, 35, 15], scale: [1, 1.08, 1] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>✳</motion.div>
          </Chapter>

          <Chapter index={2} label="A LITTLE ABOUT ME" className="paper-about">
            <motion.div className="paper-note" variants={reveal} whileHover={{ rotate: 0, y: -5 }} transition={{ duration: 0.35 }}>
              <span className="note-pin">✳</span>
              <p className="paper-overline">THE PERSON BEHIND THE PIXELS</p>
              <h2>Curious by nature.<br/><em>Builder</em> by choice.</h2>
              <p>Based in Scotland, with a Master's in Information Technology with Web Development from the University of the West of Scotland. I enjoy working across the stack — shaping interfaces, building APIs and connecting the pieces into products people can use.</p>
              <div className="paper-signature">Manoj Bhandari</div>
            </motion.div>
            <div className="paper-side-label">A JOURNEY FROM NEPAL TO THE UK · ALWAYS LEARNING</div>
          </Chapter>

          <Chapter index={3} label="TOOLS IN MY BACKPACK" className="paper-skills">
            <motion.h2 variants={reveal}>Things I use<br/>to make <em>things.</em></motion.h2>
            <motion.div className="paper-skill-grid" variants={stagger}>
              {skills.map((skill, index) => (
                <motion.div
                  className={`skill-tile ${["JavaScript", "Java"].includes(skill.name) ? "skill-featured" : ""}`}
                  key={skill.name}
                  variants={reveal}
                  whileHover={{ y: -8, scale: 1.035, rotate: index % 2 ? 0.7 : -0.7, boxShadow: "0 16px 32px rgba(0,0,0,.28)" }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="skill-number">{String(index + 1).padStart(2, "0")}</span>
                  <motion.div variants={textStagger}>
                    <motion.b variants={floatIn}>{skill.name}</motion.b>
                    <motion.p variants={floatIn}>{skill.group}</motion.p>
                  </motion.div>
                  <motion.small variants={floatIn}>{skill.level}</motion.small>
                </motion.div>
              ))}
            </motion.div>
          </Chapter>

          <Chapter index={4} label="SOME THINGS I'VE BUILT" className="paper-work">
            <motion.div className="paper-work-heading" variants={reveal}>
              <motion.div variants={textStagger}>
                <motion.p className="paper-overline" variants={floatIn}>SELECTED WORK / 2023—2026</motion.p>
                <motion.h2 variants={reveal}>Little ideas.<br/><em>Real projects.</em></motion.h2>
              </motion.div>
              <motion.p variants={floatIn}>Academic experiments, professional contributions and products built to solve real problems.</motion.p>
            </motion.div>
            <div className="project-gallery-shell">
              <button className="project-gallery-arrow" type="button" onClick={() => moveProject(-1)} aria-label="Previous project">←</button>
              <motion.div
                className="paper-project-grid"
                variants={stagger}
                ref={projectGallery}
                onScroll={syncActiveProject}
              >
                {projects.map((project, index) => (
                  <ProjectCard
                    key={project.name}
                    project={project}
                    index={index}
                    isActive={activeProject === index}
                  />
                ))}
              </motion.div>
              <button className="project-gallery-arrow" type="button" onClick={() => moveProject(1)} aria-label="Next project">→</button>
              <div className="project-gallery-count">
                {String(activeProject + 1).padStart(2, "0")} <i>/</i> {String(projects.length).padStart(2, "0")}
              </div>
            </div>
          </Chapter>

          <Chapter index={5} label="THE NEXT CHAPTER" className="paper-contact-chapter">
            <motion.div variants={reveal}>
              <motion.p className="paper-overline" variants={floatIn}>THE PATH DOESN'T END HERE</motion.p>
              <motion.h2 variants={reveal}>Have a good<br/><em>idea?</em></motion.h2>
            </motion.div>
            <motion.p className="paper-intro" variants={reveal}>
              I'm open to software development opportunities, collaborations and conversations about building useful things.
            </motion.p>
            <motion.div variants={reveal}>
              <Magnetic strength={0.2}><a className="paper-big-link" href={MAILTO}>LET'S MAKE SOMETHING ↗</a></Magnetic>
            </motion.div>
            <motion.div className="paper-socials" variants={reveal}>
              <a href={LINKS.github} target="_blank" rel="noreferrer">GITHUB ↗</a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LINKEDIN ↗</a>
              <a href={LINKS.portfolio} target="_blank" rel="noreferrer">OLD PORTFOLIO ↗</a>
            </motion.div>
            <small className="paper-copyright">MADE WITH CURIOSITY · MANOJ BHANDARI · 2026</small>
          </Chapter>
        </div>
      </div>
    </Scroll>
  );
}
