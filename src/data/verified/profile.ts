export interface OwnerProfileConfig {
  readonly displayName: string | null;
  /**
   * Drop your local dotted portrait asset into `public/` (for example `/portrait-dotted.png`)
   * and update this path to replace the vector dotted placeholder in Finder -> About Me.
   */
  readonly portraitSrc: string | null;
  readonly portraitAlt: string;
  readonly friendlyIntro: string;
}

export const OWNER_PROFILE_CONFIG: OwnerProfileConfig = {
  displayName: null,
  portraitSrc: null,
  portraitAlt: 'Owner portrait frame (awaiting supplied photograph)',
  friendlyIntro:
    'Welcome! I build reliable backend services and practical AI systems. Explore my work using the icons on screen—no technical commands required.'
};

export interface PersonalCornerSlot {
  readonly id: string;
  readonly category: 'Hobbies' | 'Personal Interests' | 'Favorite Things' | 'Learning Journey' | 'Selected Gallery';
  readonly title: string;
  readonly description: string;
  readonly isPlaceholder: true;
}

export const PERSONAL_CORNER_SLOTS: readonly PersonalCornerSlot[] = [
  {
    id: 'hobbies',
    category: 'Hobbies',
    title: 'Hobbies — Placeholder',
    description: 'Awaiting owner-supplied hobbies. Nothing fabricated or assumed.',
    isPlaceholder: true
  },
  {
    id: 'interests',
    category: 'Personal Interests',
    title: 'Interests — Placeholder',
    description: 'Awaiting verified personal interests outside work.',
    isPlaceholder: true
  },
  {
    id: 'favorites',
    category: 'Favorite Things',
    title: 'Favorites — Placeholder',
    description: 'Reserved slot for favorite books, tools, or creative works.',
    isPlaceholder: true
  },
  {
    id: 'journey',
    category: 'Learning Journey',
    title: 'Learning Notes — Placeholder',
    description: 'Reserved for genuine milestones verified directly by the owner.',
    isPlaceholder: true
  },
  {
    id: 'gallery',
    category: 'Selected Gallery',
    title: 'Photo Frame — Placeholder',
    description: 'Reserved local photo slot awaiting owner-supplied images.',
    isPlaceholder: true
  }
];

export interface PlaylistTrackPlaceholder {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly album: string;
  readonly durationLabel: string;
  readonly coverAccent: string;
  readonly externalListenUrl: string | null;
  readonly note: string;
}

export const MUSIC_PLAYLIST_PLACEHOLDERS: readonly PlaylistTrackPlaceholder[] = [
  {
    id: 'track-1',
    title: 'Track Slot 01 — Focus Session (Placeholder)',
    artist: 'Artist Pending Owner Input',
    album: 'Curated Coding Mix (Draft)',
    durationLabel: '03:42',
    coverAccent: '#6BA6AB',
    externalListenUrl: null,
    note: 'Awaiting official Spotify / YouTube / Apple Music link from owner.'
  },
  {
    id: 'track-2',
    title: 'Track Slot 02 — Late Build Ambient (Placeholder)',
    artist: 'Artist Pending Owner Input',
    album: 'Deep Work Rotation (Draft)',
    durationLabel: '04:15',
    coverAccent: '#E6B85C',
    externalListenUrl: null,
    note: 'No audio files copied; official external link activates once verified.'
  },
  {
    id: 'track-3',
    title: 'Track Slot 03 — Weekend Horizon (Placeholder)',
    artist: 'Artist Pending Owner Input',
    album: 'Personal Favorites (Draft)',
    durationLabel: '03:18',
    coverAccent: '#8FB893',
    externalListenUrl: null,
    note: 'Zero autoplay; click an external verified link when configured.'
  }
];
