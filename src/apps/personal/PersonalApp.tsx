import { useState } from 'react';
import {
  MUSIC_PLAYLIST_PLACEHOLDERS,
  OWNER_GALLERY_ITEMS,
  PERSONAL_CORNER_SLOTS
} from '../../data/verified/profile.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { OwnerPortraitFrame } from '../../components/ui/OwnerPortraitFrame.tsx';
import { SnakeGame } from './SnakeGame.tsx';
import { MemoryMatchGame } from './MemoryMatchGame.tsx';

type PersonalTab = 'interests' | 'music' | 'games';
type ActiveGame = 'snake' | 'memory';

export function PersonalApp() {
  const [tab, setTab] = useState<PersonalTab>('interests');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    MUSIC_PLAYLIST_PLACEHOLDERS[0]?.id ?? 'track-1'
  );
  const [activeGame, setActiveGame] = useState<ActiveGame>('snake');

  const activeTrack =
    MUSIC_PLAYLIST_PLACEHOLDERS.find((t) => t.id === selectedTrackId) ??
    MUSIC_PLAYLIST_PLACEHOLDERS[0];

  return (
    <div className="space-y-4 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
        <div role="tablist" aria-label="Personal Corner Sections" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'interests', label: 'My Corner' },
              { id: 'music', label: 'Music Playlist' },
              { id: 'games', label: 'Games (Snake & Match)' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-[var(--radius-control)] border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                tab === item.id
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
          Personal Computer Corner
        </span>
      </div>

      {tab === 'interests' ? (
        <section aria-label="My Corner & Interests" className="space-y-3">
          <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3.5">
            <h2 className="text-lg font-bold text-[var(--color-ink-primary)]">
              My Corner — Hobbies, Interests & Gallery
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-primary)]">
              Reserved personal space cleanly separated from professional project credentials. Unverified owner slots
              are explicitly marked below until supplied.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PERSONAL_CORNER_SLOTS.map((slot) => (
              <div
                key={slot.id}
                className="rounded-[var(--radius-control)] border-[1.5px] border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
                    {slot.category}
                  </span>
                  <span className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--color-ink-secondary)]">
                    Placeholder
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-[var(--color-ink-primary)]">{slot.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-secondary)]">{slot.description}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-1.5">
              <h3 className="font-mono text-xs font-bold uppercase text-[var(--color-teal-primary)]">
                Selected Gallery (Local Assets)
              </h3>
              <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                {OWNER_GALLERY_ITEMS.length} saved
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {OWNER_GALLERY_ITEMS.map((item) => (
                <figure
                  key={item.id}
                  className="overflow-hidden rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2.5 shadow-[var(--shadow-hard-sm)]"
                >
                  <div className="overflow-hidden rounded-[5px] border border-dashed border-[var(--color-border-strong)] bg-[#1D2A35] flex items-center justify-center">
                    <OwnerPortraitFrame
                      src={item.src}
                      alt={item.alt}
                      sizeClass="aspect-square w-full"
                    />
                  </div>
                  <figcaption className="mt-2 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--color-ink-primary)]">{item.title}</span>
                      <span className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug text-[var(--color-ink-secondary)]">{item.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {tab === 'music' ? (
        <section aria-label="Personal Music Playlist" className="space-y-3">
          {activeTrack !== undefined ? (
            <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3">
              <div
                aria-hidden="true"
                style={{ backgroundColor: activeTrack.coverAccent }}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] font-mono text-lg font-bold text-[#1D1E1C]"
              >
                ♫
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-sans text-sm font-bold text-[var(--color-ink-primary)]">
                  {activeTrack.title}
                </p>
                <p className="truncate text-xs text-[var(--color-ink-secondary)]">
                  {activeTrack.artist} · {activeTrack.album}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[var(--color-ink-primary)]">{activeTrack.note}</p>
              </div>
              <div className="shrink-0">
                {activeTrack.externalListenUrl !== null ? (
                  <ExternalLink
                    href={activeTrack.externalListenUrl}
                    className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--color-ink-primary)]"
                  >
                    Open Official Link
                  </ExternalLink>
                ) : (
                  <span className="inline-block rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                    Link Pending Owner
                  </span>
                )}
              </div>
            </div>
          ) : null}

          <ul className="space-y-1.5" aria-label="Playlist Tracks">
            {MUSIC_PLAYLIST_PLACEHOLDERS.map((track) => {
              const selected = track.id === activeTrack?.id;
              return (
                <li key={track.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedTrackId(track.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] border px-3 py-2 text-left transition-colors ${
                      selected
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] hover:bg-[var(--color-surface-beige)]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-sans text-xs font-bold text-[var(--color-ink-primary)]">
                        {track.title}
                      </span>
                      <span className="block truncate text-[11px] text-[var(--color-ink-secondary)]">
                        {track.artist}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-[var(--color-ink-secondary)]">
                      {track.durationLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {tab === 'games' ? (
        <section aria-label="Offline Personal Games" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setActiveGame('snake')}
                aria-pressed={activeGame === 'snake'}
                className={`rounded-[4px] border px-3 py-1 font-mono text-xs font-bold ${
                  activeGame === 'snake'
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                }`}
              >
                Snake
              </button>
              <button
                type="button"
                onClick={() => setActiveGame('memory')}
                aria-pressed={activeGame === 'memory'}
                className={`rounded-[4px] border px-3 py-1 font-mono text-xs font-bold ${
                  activeGame === 'memory'
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                }`}
              >
                Memory Match
              </button>
            </div>
            <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
              Local Offline Mode
            </span>
          </div>

          {activeGame === 'snake' ? <SnakeGame /> : <MemoryMatchGame />}
        </section>
      ) : null}
    </div>
  );
}
