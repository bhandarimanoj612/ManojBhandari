// Tiny external store that lets the DOM UI (outside the <Canvas>) and the
// scroll-driven story (inside drei's ScrollControls) talk to each other without
// React context, which does not cross the R3F / drei HTML root boundaries.

const listeners = new Set();

const state = {
  active: 0, // index of the chapter currently in view
  scrolled: false, // true once the visitor has left the very top
  ready: false, // loader finished: fonts + first 3D frames + minimum time
  sceneReady: false, // first real frames rendered by the 3D scene
};

let scroller = null;

const emit = () => listeners.forEach((fn) => fn());

function patch(next) {
  let changed = false;
  for (const key of Object.keys(next)) {
    if (state[key] !== next[key]) {
      state[key] = next[key];
      changed = true;
    }
  }
  if (changed) emit();
}

export const scrollBridge = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getActive: () => state.active,
  getScrolled: () => state.scrolled,
  getReady: () => state.ready,
  getSceneReady: () => state.sceneReady,

  setActive: (active) => patch({ active }),
  setScrolled: (scrolled) => patch({ scrolled }),
  setReady: (ready) => patch({ ready }),
  setSceneReady: () => patch({ sceneReady: true }),

  // The story registers { to(index), by(deltaY) } so UI outside the canvas can drive it.
  setScroller(api) {
    scroller = api;
  },
  goTo(index) {
    scroller?.to(index);
  },
  scrollBy(deltaY) {
    scroller?.by(deltaY);
  },
};
