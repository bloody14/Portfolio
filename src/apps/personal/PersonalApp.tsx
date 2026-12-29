import { useState } from 'react';
import {
  MUSIC_PLAYLIST_PLACEHOLDERS,
  OWNER_GALLERY_ITEMS,
  PERSONAL_CORNER_SLOTS,
  SPOTIFY_PLAYLIST_CONFIG
} from '../../data/verified/profile.ts';
import { ExternalLink } from '../../components/ui/ExternalLink.tsx';
import { OwnerPortraitFrame } from '../../components/ui/OwnerPortraitFrame.tsx';
import { resolveSpotifyPlaylistPair } from '../../lib/urlSafety.ts';
import type { AppId } from '../../data/verified/types.ts';
import { SnakeGame } from './SnakeGame.tsx';
import { MemoryMatchGame } from './MemoryMatchGame.tsx';
import { Game2048Game } from './Game2048Game.tsx';

export interface PersonalAppProps {
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
  readonly onOpenContact?: (() => void) | undefined;
  readonly isWindowOccluded?: boolean | undefined;
  readonly spotifyUrlOverride?: string | null | undefined;
}

type PersonalTab = 'interests' | 'music' | 'games';
type ActiveGame = 'snake' | 'memory' | '2048';

export function PersonalApp({ isWindowOccluded = false, spotifyUrlOverride }: PersonalAppProps = {}) {
  const [tab, setTab] = useState<PersonalTab>('interests');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    MUSIC_PLAYLIST_PLACEHOLDERS[0]?.id ?? 'track-1'
  );
  const [activeGame, setActiveGame] = useState<ActiveGame>('snake');
  const [embedBlockedOrFallback, setEmbedBlockedOrFallback] = useState<boolean>(false);

  const activeTrack =
    MUSIC_PLAYLIST_PLACEHOLDERS.find((t) => t.id === selectedTrackId) ??
    MUSIC_PLAYLIST_PLACEHOLDERS[0];

  const configuredSpotifyRaw =
    spotifyUrlOverride !== undefined ? spotifyUrlOverride : SPOTIFY_PLAYLIST_CONFIG.playlistUrl;
  const hasInvalidSpotifyConfig =
    configuredSpotifyRaw !== null &&
    configuredSpotifyRaw.trim() !== '' &&
    resolveSpotifyPlaylistPair(configuredSpotifyRaw) === null;
  const resolvedSpotify = resolveSpotifyPlaylistPair(configuredSpotifyRaw);

  return (
    <div className="space-y-4 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
        <div role="tablist" aria-label="Personal Corner Sections" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'interests', label: 'My Corner' },
              { id: 'music', label: 'Music Playlist' },
              { id: 'games', label: 'Games (Snake, Match & 2048)' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-[var(--radius-control)] border px-3 py-1.5 font-mono text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-teal-primary)] ${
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
                  <div className="flex items-center justify-center overflow-hidden rounded-[5px] border border-dashed border-[var(--color-border-strong)] bg-[#1D2A35]">
                    <OwnerPortraitFrame
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      width={400}
                      height={400}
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
        <section aria-label="Personal Music Playlist" className="space-y-3.5">
          <div className="rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/80 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--color-ink-primary)]">
                  Spotify Playlist Integration
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)]">
                  Official Spotify Embed — zero copied audio, no autoplay, no OAuth secrets or external AI sync.
                </p>
              </div>
              {resolvedSpotify !== null ? (
                <ExternalLink
                  href={resolvedSpotify.externalUrl}
                  className="inline-flex items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[#1DB954]/20 px-3 py-1 font-mono text-xs font-bold text-[var(--color-ink-primary)] shadow-[1px_1px_0px_#2B2723]"
                >
                  Open in Spotify ↗
                </ExternalLink>
              ) : null}
            </div>

            {hasInvalidSpotifyConfig ? (
              <div
                role="alert"
                className="mt-2.5 rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-terracotta)]/15 p-2.5 font-mono text-xs font-semibold text-[var(--color-terracotta-text)]"
              >
                Configured Spotify URL was rejected by the strict `open.spotify.com` allowlist. Displaying safe
                placeholder slots instead.
              </div>
            ) : null}

            {resolvedSpotify !== null ? (
              <div className="mt-3 space-y-2.5">
                {!embedBlockedOrFallback ? (
                  isWindowOccluded ? (
                    <div
                      role="status"
                      className="flex h-[352px] w-full flex-col items-center justify-center gap-1 rounded-[var(--radius-control)] border-[1.5px] border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-paper)]/95 p-4 text-center text-xs text-[var(--color-ink-secondary)]"
                    >
                      <p className="font-mono font-bold text-[var(--color-ink-primary)]">
                        Spotify Player Hidden While Covered
                      </p>
                      <p>Focus Personal Corner or close active overlays to interact with the embed.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <iframe
                        src={resolvedSpotify.embedUrl}
                        title={`${SPOTIFY_PLAYLIST_CONFIG.title} — Official Spotify Embed`}
                        loading="lazy"
                        width="100%"
                        height={352}
                        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                        allow="encrypted-media; clipboard-write"
                        referrerPolicy="strict-origin-when-cross-origin"
                        onError={() => setEmbedBlockedOrFallback(true)}
                        className="min-w-[250px] w-full rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[#1B1D1B]"
                      />
                    </div>
                  )
                ) : (
                  <div
                    role="status"
                    className="rounded-[var(--radius-control)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3 text-xs text-[var(--color-ink-primary)]"
                  >
                    <p className="font-mono font-bold text-[var(--color-terracotta-text)]">
                      Embedded Spotify Player Blocked or Unavailable
                    </p>
                    <p className="mt-1 text-[var(--color-ink-secondary)]">
                      Your browser privacy shield or CSP sandbox blocked third-party embeds. Use{' '}
                      <strong>Open in Spotify ↗</strong> above to listen directly on open.spotify.com.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--color-ink-secondary)]">
                  <span>{SPOTIFY_PLAYLIST_CONFIG.playbackNote}</span>
                  <button
                    type="button"
                    onClick={() => setEmbedBlockedOrFallback((cur) => !cur)}
                    className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] px-2 py-0.5 font-mono font-semibold text-[var(--color-ink-primary)]"
                  >
                    {embedBlockedOrFallback ? 'Retry Embed' : 'Embed Blocked? Fallback'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2.5 rounded-[var(--radius-control)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3 text-xs text-[var(--color-ink-secondary)]">
                <p className="font-mono font-bold text-[var(--color-teal-primary)]">
                  Spotify Playlist URL Pending Owner Input
                </p>
                <p className="mt-1">{SPOTIFY_PLAYLIST_CONFIG.ownerNote}</p>
              </div>
            )}
          </div>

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
                    Open Official Link ↗
                  </ExternalLink>
                ) : (
                  <span className="inline-block rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--color-ink-secondary)]">
                    Link Pending Owner
                  </span>
                )}
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5" role="listbox" aria-label="Playlist Track Slots">
            {MUSIC_PLAYLIST_PLACEHOLDERS.map((track, idx) => {
              const isSelected = track.id === activeTrack?.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] shadow-[1px_1px_0px_#2B2723]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-paper)] hover:bg-[var(--color-surface-beige)]'
                  }`}
                >
                  <span className="min-w-0 truncate text-xs font-semibold text-[var(--color-ink-primary)]">
                    {String(idx + 1).padStart(2, '0')}. {track.title}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                    {track.durationLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {tab === 'games' ? (
        <section aria-label="Offline Mini Games" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={activeGame === 'snake'}
                onClick={() => setActiveGame('snake')}
                className={`rounded-[4px] border px-3 py-1 font-mono text-xs font-bold focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)] ${
                  activeGame === 'snake'
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                }`}
              >
                Snake
              </button>
              <button
                type="button"
                aria-pressed={activeGame === 'memory'}
                onClick={() => setActiveGame('memory')}
                className={`rounded-[4px] border px-3 py-1 font-mono text-xs font-bold focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)] ${
                  activeGame === 'memory'
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                }`}
              >
                Memory Match
              </button>
              <button
                type="button"
                aria-pressed={activeGame === '2048'}
                onClick={() => setActiveGame('2048')}
                className={`rounded-[4px] border px-3 py-1 font-mono text-xs font-bold focus-visible:outline-2 focus-visible:outline-[var(--color-teal-primary)] ${
                  activeGame === '2048'
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                }`}
              >
                2048
              </button>
            </div>
            <span className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
              Pure client games — zero tracking or network requests.
            </span>
          </div>

          {activeGame === 'snake' ? (
            <SnakeGame />
          ) : activeGame === 'memory' ? (
            <MemoryMatchGame />
          ) : (
            <Game2048Game />
          )}
        </section>
      ) : null}
    </div>
  );
}
