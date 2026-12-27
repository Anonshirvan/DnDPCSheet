/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.11. */
import { PageTitle, Panel, EmptyState, AddEntryButton, EntryCard } from "../primitives";
import { featCategoryMeta } from "../meta";
import { abilityMeta } from "../../data";
import { compareSheetEntries } from "../../sheet";
import type { SpecialAbilityGrantDefinition, FeatEntry, SpecialAbilityEntry, SheetEntry } from "../../types";
import type { SheetViewModel } from "../view-model";

export function FeaturesPage({ sheet }: { sheet: SheetViewModel }) {
  const {
    character,
    editing,
    scores,
    totalLevel,
    cappedFeats,
    mutate,
    setModalType,
    setPendingFeatureSectionRef,
    setPendingFeatCategory,
    setPendingSpecialAbilityGrant,
    raceDisplay,
    selectedBackground,
    classSummary,
    raceGrantedFeatures,
    backgroundGrantedFeatures,
    backgroundFeatEntries,
    classGrantedFeatures,
    activeSpecialAbilityGrants,
  } = sheet;
  const manualFeaturesFor = (sectionRef: string) =>
    character.features
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) =>
        sectionRef === "other"
          ? entry.sectionRef !== "race" && !character.classes.some(item => item.id === entry.sectionRef)
          : entry.sectionRef === sectionRef,
      )
      .sort((a, b) => compareSheetEntries(a.entry, b.entry));
  const renderFeatureCards = (
    automatic: SheetEntry[],
    sectionRef: string,
    empty: string,
  ) => {
    const manual = manualFeaturesFor(sectionRef);
    return (
      <div className="entry-grid">
        {[...automatic].sort(compareSheetEntries).map((entry) => (
          <EntryCard
            key={`auto-${entry.id}`}
            entry={entry}
            editing={false}
            badge="自动"
            onUpdate={() => undefined}
            onDelete={() => undefined}
          />
        ))}
        {manual.map(({ entry, index }) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            editing={editing}
            badge={entry.resourceId ? "资源" : "自定义"}
            onUpdate={(next) =>
              mutate((draft) => {
                draft.features[index] = next;
              })
            }
            onDelete={() =>
              mutate((draft) => {
                draft.features.splice(index, 1);
              })
            }
          />
        ))}
        {!automatic.length && !manual.length && (
          <EmptyState>{empty}</EmptyState>
        )}
      </div>
    );
  };
  const openFeatureModal = (sectionRef: string) => {
    setPendingFeatureSectionRef(sectionRef);
    setModalType("feature");
  };
  const renderFeatCategory = (category: string) => {
    const entries = character.feats
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) =>
        category === "其它专长"
          ? !featCategoryMeta.slice(0, -1).includes(entry.category)
          : entry.category === category,
      )
      .sort((a, b) => compareSheetEntries(a.entry, b.entry));
    const autoEntries = backgroundFeatEntries.filter(entry => entry.category === category);
    return (
      <Panel
        key={category}
        title={category}
        icon="feather"
        action={
          editing && (
            <AddEntryButton
              label={`添加${category}`}
              onClick={() => {
                setPendingFeatCategory(category);
                setModalType("feat");
              }}
            />
          )
        }
      >
        <div className="entry-grid">
          {autoEntries.map((entry) => (
            <EntryCard
              key={`auto-${entry.id}`}
              entry={entry}
              editing={false}
              badge="背景"
              onUpdate={() => undefined}
              onDelete={() => undefined}
            />
          ))}
          {entries.length ? (
            entries.map(({ entry, index }) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                editing={editing}
                badge={
                  entry.prerequisiteLevel
                    ? `${entry.prerequisiteLevel}级${entry.prerequisiteLevel > totalLevel ? " · 未解锁" : ""}`
                    : entry.resourceId
                      ? "资源"
                      : "自定义"
                }
                onUpdate={(next) =>
                  mutate((draft) => {
                    draft.feats[index] = {
                      ...(next as FeatEntry),
                      category: entry.category,
                      prerequisiteLevel: entry.prerequisiteLevel,
                    };
                  })
                }
                onDelete={() =>
                  mutate((draft) => {
                    draft.feats.splice(index, 1);
                  })
                }
              >
                {entry.abilityIncreases && (
                  <div className="feat-increases">
                    {entry.abilityIncreases.map((choice, slot) => (
                      <label key={slot}>
                        +1
                        <select
                          aria-label={entry.name + " 第" + (slot + 1) + "点"}
                          disabled={!editing}
                          value={choice}
                          onChange={event => {
                            const key = abilityMeta.find(item => item.key === event.currentTarget.value)?.key;
                            mutate(draft => {
                              const choices = draft.feats[index].abilityIncreases;
                              if (choices) choices[slot] = key ?? "";
                            });
                          }}
                        >
                          <option value="">选属性</option>
                          {abilityMeta.map(({ key, label }) => (
                            <option key={key} value={key} disabled={key !== choice && scores[key] >= 20}>
                              {label} {scores[key]}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                    <small>
                      {totalLevel < entry.prerequisiteLevel
                        ? "达到 " + entry.prerequisiteLevel + " 级后生效"
                        : cappedFeats.has(entry.id)
                          ? "超出 20 的加值未生效，请重选属性"
                          : "同一属性可选两次，最高 20"}
                    </small>
                  </div>
                )}
              </EntryCard>
            ))
          ) : (
            !autoEntries.length && <EmptyState>尚未选择{category}。</EmptyState>
          )}
        </div>
      </Panel>
    );
  };
  const renderSpecialAbilityGrant = (grant: SpecialAbilityGrantDefinition, availableLevel: number) => {
    const entries = character.specialAbilities
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) => entry.grantId === grant.id)
      .sort((a, b) => compareSheetEntries(a.entry, b.entry));
    return (
      <Panel
        key={grant.id}
        title={grant.label}
        icon="spark"
        action={
          editing && (
            <AddEntryButton
              label={`添加${grant.label}`}
              onClick={() => {
                setPendingSpecialAbilityGrant(grant);
                setModalType("specialAbility");
              }}
            />
          )
        }
      >
        <div className="entry-grid">
          {entries.length ? (
            entries.map(({ entry, index }) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                editing={editing}
                badge={
                  entry.prerequisiteLevel
                    ? `${entry.prerequisiteLevel}级${entry.prerequisiteLevel > availableLevel ? " · 未解锁" : ""}`
                    : "能力"
                }
                onUpdate={(next) =>
                  mutate((draft) => {
                    draft.specialAbilities[index] = {
                      ...(next as SpecialAbilityEntry),
                      grantId: entry.grantId,
                      prerequisiteLevel: entry.prerequisiteLevel,
                    };
                  })
                }
                onDelete={() =>
                  mutate((draft) => {
                    draft.specialAbilities.splice(index, 1);
                  })
                }
              />
            ))
          ) : (
            <EmptyState>尚未选择{grant.label}。</EmptyState>
          )}
        </div>
      </Panel>
    );
  };
  return (
    <>
      <PageTitle eyebrow="第三页 · 能力编目" title="特性与专长" />
      <Panel
        title={`${raceDisplay}特性`}
        icon="spark"
        action={
          editing && (
            <AddEntryButton
              label="向种族栏目添加特性"
              onClick={() => openFeatureModal("race")}
            />
          )
        }
      >
        {renderFeatureCards(
          raceGrantedFeatures,
          "race",
          "尚无种族特性。",
        )}
      </Panel>
      {backgroundGrantedFeatures.length > 0 && (
        <Panel
          title={`${selectedBackground?.name || "背景"} · 背景特性`}
          icon="feather"
        >
          <div className="entry-grid">
            {backgroundGrantedFeatures.map((entry) => (
              <EntryCard
                key={`auto-${entry.id}`}
                entry={entry}
                editing={false}
                badge="背景"
                onUpdate={() => undefined}
                onDelete={() => undefined}
              />
            ))}
          </div>
        </Panel>
      )}
      {classSummary.map(({ selection, className, subclassName }) => (
        <Panel
          key={selection.id}
          title={`${className}${subclassName ? ` · ${subclassName}` : ""}特性`}
          icon="book"
          action={
            editing && (
              <AddEntryButton
                label={`向${className}栏目添加特性`}
                onClick={() => openFeatureModal(selection.id)}
              />
            )
          }
        >
          {renderFeatureCards(
            classGrantedFeatures(selection.id),
            selection.id,
            "尚无职业特性。",
          )}
        </Panel>
      ))}
      <Panel
        title="其他与自定义特性"
        icon="spark"
        action={
          editing && (
            <AddEntryButton
              label="添加其它特性"
              onClick={() => openFeatureModal("other")}
            />
          )
        }
      >
        {renderFeatureCards([], "other", "尚未记录其它特性。")}
      </Panel>
      {featCategoryMeta.map(renderFeatCategory)}
      {activeSpecialAbilityGrants.map(({ grant, availableLevel }) =>
        renderSpecialAbilityGrant(grant, availableLevel),
      )}
    </>
  );
}
