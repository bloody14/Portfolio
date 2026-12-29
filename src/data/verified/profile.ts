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
  displayName: 'Kundan Kumar',
  portraitSrc: '/images/profile-matrix.svg',
  portraitAlt: 'Kundan Kumar dot-matrix halftone portrait blended in Warm Slate & Teal',
  friendlyIntro:
    'Computer Science Engineering student at NIMS University, Jaipur (2027) building intelligent AI workflows and scalable backend systems.'
};

export interface OwnerGalleryItem {
  readonly id: string;
  readonly title: string;
  readonly src: string;
  readonly alt: string;
  readonly badge: string;
  readonly caption: string;
}

export const OWNER_GALLERY_ITEMS: readonly OwnerGalleryItem[] = [
  {
    id: 'portrait-original',
    title: 'Original Portrait Photo',
    src: '/images/gallery/portrait-original.jpg',
    alt: 'Original studio developer portrait in suit',
    badge: 'Original',
    caption: 'Stored local studio photograph preserved in /images/gallery/portrait-original.jpg.'
  },
  {
    id: 'portrait-matrix',
    title: 'Dot-Matrix Profile Portrait',
    src: '/images/profile-matrix.svg',
    alt: 'Warm slate-teal halftone dot-matrix vector portrait',
    badge: 'Active Profile',
    caption: 'Harmonized Slate-Teal (#6BA6AB) & Warm Paper (#FAF6ED) vector halftone blended for Finder & Mobile.'
  }
];

export interface PersonalCornerSlot {
  readonly id: string;
  readonly category: 'Hobbies' | 'Personal Interests' | 'Favorite Things' | 'Learning Journey';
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
  }
];

export interface SpotifyPlaylistConfig {
  /**
   * Drop your official Spotify playlist URL here (for example:
   * 'https://open.spotify.com/playlist/<22-char-id>') or leave `null` until supplied.
   * Individual optional Spotify track URLs can be placed in `featuredTrackUrls`.
   */
  readonly playlistUrl: string | null;
  readonly featuredTrackUrls: readonly string[];
  readonly title: string;
  readonly ownerNote: string;
  readonly playbackNote: string;
}

export const SPOTIFY_PLAYLIST_CONFIG: SpotifyPlaylistConfig = {
  playlistUrl: 'https://open.spotify.com/playlist/37i9dQZF1EIgqwY0koJJp6',
  featuredTrackUrls: [],
  title: 'Kundan Kumar Coding Playlist (Official Spotify Embed)',
  ownerNote:
    'Awaiting verified owner Spotify playlist URL (https://open.spotify.com/playlist/...). No unverified tracks or copied audio files are bundled.',
  playbackNote:
    'Official Spotify embeds may require signing into a Spotify account (or Premium) in your browser for full track playback; 30-second previews play for signed-out visitors.'
};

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
