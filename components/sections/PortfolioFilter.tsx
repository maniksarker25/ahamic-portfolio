'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/cn';
import { ProjectCard } from './ProjectCard';
import type { Project } from '@/lib/content/types';

export function PortfolioFilter({ projects }: { projects: Project[] }) {
  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const [active, setActive] = useState('All');
  const filtered = active === 'All' ? projects : projects.filter((p) => p.category === active);

  if (!projects.length) {
    return <p className="text-center text-muted">Case studies are on their way. In the meantime, get in touch and we will walk you through our work.</p>;
  }

  return (
    <>
      {categories.length > 2 &&
      <div className="mb-12 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter projects by category">
          {categories.map((c) =>
        <button
          key={c}
          type="button"
          onClick={() => setActive(c)}
          aria-pressed={active === c}
          className={cn(
            'rounded-full border px-5 py-2 text-sm font-medium transition-colors',
            active === c ? 'border-accent bg-accent/15 text-ink' : 'border-border bg-card text-muted hover:text-ink'
          )}>
              {c}
            </button>
        )}
        </div>
      }

      <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((project) =>
          <motion.div
            key={project.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <ProjectCard project={project} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>);

}
