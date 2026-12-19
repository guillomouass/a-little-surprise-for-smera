// ============================================================
// A Little Surprise for Smera — configuration
// Edit the values below; the rest of the app reads from here.
// ============================================================

const SITE_CONFIG = {
  // The four story clips, played in order.
  clips: [
    { src: 'assets/video/clip-1.mp4', poster: 'assets/images/poster-1.jpg' },
    { src: 'assets/video/clip-2.mp4', poster: 'assets/images/poster-2.jpg' },
    { src: 'assets/video/clip-3.mp4', poster: 'assets/images/poster-3.jpg' },
    { src: 'assets/video/clip-4.mp4', poster: 'assets/images/poster-4.jpg' },
  ],

  // The still frame the interactive scene continues from
  // (the last frame of clip 4), used as the frozen background
  // the moment the film ends.
  frozenFrame: 'assets/images/final-frame.jpg',

  // -----------------------------------------------------------
  // THE EPILOGUE — clip 5 (the answer) through clip 6C (the goodbye)
  // -----------------------------------------------------------
  // Played back-to-back, full-screen, like clips 1-4, but only once
  // Smera clicks "YES, I'D LOVE TO! ❤️" — never automatically, never
  // before. Set to an empty array instead and the site falls back to
  // a graceful "not filmed yet" placeholder in the response card,
  // with no broken player and no missing-file error.
  acceptanceClips: [
    'assets/video/clip-5.mp4',
    'assets/video/clip-6a.mp4',
    'assets/video/clip-6b.mp4',
    'assets/video/clip-6c.mp4',
  ],

  // The invitation letter's text. Shown with a progressive
  // reveal once the envelope is opened.
  letterText: [
    'Dear Smera,',
    'I was a little shy to ask you in person…',
    'But there’s something I’ve been wanting to ask you.',
    'Would you let me take you on a date? ❤️',
    'I’d love to spend some quality time with you, discover new places, try new activities and create beautiful memories together.',
    'So… what do you say?',
  ],
};
