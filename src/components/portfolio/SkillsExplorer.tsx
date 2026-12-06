"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { skillCategories, skills, type Skill, type SkillCategoryId } from "@/content/resume";
import { useSceneStore } from "@/lib/scene-store";
import { cn, formatIndex } from "@/lib/utils";

export function SkillsExplorer() {
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId>("programming");
  const [selectedSkillId, setSelectedSkillId] = useState("python");
  const hoveredSkillId = useSceneStore((state) => state.hoveredSkill);
  const setHoveredSkill = useSceneStore((state) => state.setHoveredSkill);

  const category = skillCategories.find((item) => item.id === activeCategory) ?? skillCategories[0];
  const categorySkills = useMemo(
    () => skills.filter((skill) => skill.category === activeCategory),
    [activeCategory],
  );
  const hoveredSkill = hoveredSkillId ? skills.find((skill) => skill.id === hoveredSkillId) : null;
  const selectedSkill = skills.find((skill) => skill.id === selectedSkillId) ?? categorySkills[0];
  const displayedSkill = hoveredSkill ?? selectedSkill;
  const displayedCategory =
    skillCategories.find((item) => item.id === displayedSkill?.category) ?? category;
  const connectedCount = displayedSkill
    ? skills.filter((skill) => skill.category === displayedSkill.category).length
    : 0;

  const selectCategory = (id: SkillCategoryId) => {
    setActiveCategory(id);
    const first = skills.find((skill) => skill.category === id);
    if (first) setSelectedSkillId(first.id);
  };

  const selectSkill = (skill: Skill) => {
    setSelectedSkillId(skill.id);
    setHoveredSkill(skill.id);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = skillCategories.findIndex((item) => item.id === activeCategory);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % skillCategories.length;
    if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + skillCategories.length) % skillCategories.length;
    }
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = skillCategories.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const next = skillCategories[nextIndex];
    selectCategory(next.id);
    requestAnimationFrame(() => {
      document.getElementById(`skill-tab-${next.id}`)?.focus();
    });
  };

  return (
    <div className="panel p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between border-b border-white/[0.12] pb-3">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-cyan">
          Skill topology / select a node
        </p>
        <span className="font-mono text-xs text-white/75">{skills.length} nodes</span>
      </div>

      <div
        className="mb-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6"
        role="tablist"
        aria-label="Skill categories"
        onKeyDown={handleTabKeyDown}
      >
        {skillCategories.map((item) => (
          <button
            key={item.id}
            id={`skill-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={activeCategory === item.id}
            aria-controls="skill-panel"
            tabIndex={activeCategory === item.id ? 0 : -1}
            onClick={() => selectCategory(item.id)}
            className={cn(
              "border px-2 py-2 font-mono text-[0.7rem] uppercase tracking-[0.06em] transition",
              activeCategory === item.id
                ? "border-cyan/60 bg-cyan/[0.1] text-cyan"
                : "border-white/20 text-white/82 hover:border-white/40 hover:text-white",
            )}
          >
            {item.shortLabel}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-lg tracking-[-0.03em] text-white">{category.label}</h3>
            <span className="font-mono text-xs text-white/72">{categorySkills.length}</span>
          </div>
          <div
            className="skill-list max-h-[260px] overflow-y-auto"
            id="skill-panel"
            role="tabpanel"
            aria-labelledby={`skill-tab-${activeCategory}`}
          >
            {categorySkills.map((skill, index) => (
              <button
                key={skill.id}
                type="button"
                className="skill-row"
                data-active={displayedSkill?.id === skill.id}
                onMouseEnter={() => setHoveredSkill(skill.id)}
                onMouseLeave={() => setHoveredSkill(null)}
                onFocus={() => setHoveredSkill(skill.id)}
                onBlur={() => setHoveredSkill(null)}
                onClick={() => selectSkill(skill)}
                aria-pressed={displayedSkill?.id === skill.id}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-xs text-white/65">{formatIndex(index + 1)}</span>
                  <span>{skill.name}</span>
                </span>
                <span className="skill-node-dot" style={{ color: category.color }} />
              </button>
            ))}
          </div>
        </div>

        <div className="skill-detail border border-white/[0.14] bg-black/40 p-4" aria-live="polite">
          {displayedSkill ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p
                    className="font-mono text-xs uppercase tracking-[0.12em]"
                    style={{ color: displayedCategory.color === "#8B5CF6" ? "#C4B5FD" : displayedCategory.color }}
                  >
                    {displayedCategory.shortLabel}
                  </p>
                  <h3 className="mt-2 font-display text-2xl tracking-[-0.045em] text-white">
                    {displayedSkill.name}
                  </h3>
                </div>
                <span
                  className="mt-1 h-2 w-2 rounded-full"
                  style={{
                    background: displayedCategory.color,
                    boxShadow: `0 0 12px ${displayedCategory.color}`,
                  }}
                />
              </div>
              <p className="mt-4 text-[0.9rem] leading-6 text-white/84">{displayedSkill.context}</p>
              <div className="mt-5 border-t border-white/[0.12] pt-3 font-mono text-xs uppercase leading-5 tracking-[0.08em] text-white/74">
                Connected to {formatIndex(connectedCount)} nodes
                <br />
                No proficiency scores / context only
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
