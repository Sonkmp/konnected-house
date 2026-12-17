// BigGodwin Martey, "I was imprisoned because of 38 Ghana cedis" (approved copy of 16 Dec, trimmed DOAC-style on 17 Dec).
// v3 (17 Dec): split screen on every two-line slide, 'my company' instead of Websoft, copy notes applied.
// Built on kmp-templates.js. Run in Affinity: require('/Users/Apple/Desktop/KMP-Affinity/godwin-carousel.js').build(docOrNull)
const T = require('/Users/Apple/Desktop/KMP-Affinity/kmp-templates.js');
const K = T.K;
const OUT = '/Users/Apple/Desktop/KMP-Affinity/out/godwin-02';

const SLIDES = [
    { name: '01 Cover', kind: 'cover', photo: 'shot-6.41-24.png', focusX: 0.47, focusY: 0.3,
      title: 'I was\n_imprisoned_\nbecause of\n*38 Ghana cedis*' },
    { name: '02 Arrested', kind: 'conversation',
      top: { photo: 'shot-6.40-43.png', focusX: 0.3, focusY: 0.3, line: 'A power surge burnt out the computer I’d borrowed.' },
      bottom: { photo: 'shot-6.40-56.png', focusX: 0.42, focusY: 0.3, line: 'I couldn’t pay 38 cedis to fix it, so the owner had me arrested.' } },
    { name: '03 Cell', kind: 'conversation',
      top: { photo: 'DSC05293-13.jpg', focusX: 0.5, focusY: 0.47, line: 'Nobody came to bail me, so I spent *the weekend in a cell.*' },
      bottom: { photo: 'DSC05300-19.jpg', focusX: 0.48, focusY: 0.5, fade: 'strong', line: 'On Monday, a friend paid and I was released.' } },
    { name: '04 Koforidua', kind: 'conversation',
      top: { photo: 'DSC05364-50.jpg', focusX: 0.33, focusY: 0.35, line: 'Later, my company moved to Accra, and *I had nowhere to sleep.*' },
      bottom: { photo: 'DSC05277-3.jpg', focusX: 0.6, focusY: 0.47, line: 'So I woke up at 4am every day to travel from Koforidua.' } },
    { name: '05 Locked', kind: 'story', photo: 'DSC05367-52.jpg', focusX: 0.36, focusY: 0.35,
      head: 'Later, UT Bank *locked my office* over a 600 cedi loan.' },
    { name: '06 Bank', kind: 'conversation',
      top: { photo: 'DSC05325-32.jpg', focusX: 0.45, focusY: 0.25, line: 'I never hide from people I owe, so *I went to the bank myself.*' },
      bottom: { photo: 'DSC05380-57.jpg', focusX: 0.5, focusY: 0.5, fade: 'strong', line: 'I borrowed a tie and offered to work for free to get my key back.' } },
    { name: '07 Key', kind: 'conversation',
      top: { photo: 'DSC05376-55.jpg', focusX: 0.5, focusY: 0.4, fade: 'strong', line: 'The manager heard my story and *gave me back my key.*' },
      bottom: { photo: 'DSC05377-56.jpg', focusX: 0.5, focusY: 0.53, fade: 'strong', line: 'UT Bank later became my client.' } },
    { name: '08 Lesson', kind: 'conversation',
      top: { photo: 'DSC05368-53.jpg', focusX: 0.38, focusY: 0.35, line: 'My company is still running today.' },
      bottom: { photo: 'DSC05387-59.jpg', focusX: 0.5, focusY: 0.5, fade: 'heavy', line: 'Life is full of challenges, and to win, *you must be unwilling to give up.*' } },
    { name: '09 Last', kind: 'last', photo: 'DSC05361-47.jpg', focusX: 0.42, focusY: 0.35,
      episodeTitle: 'Why People Who Grew Up POOR Destroy Their Own Success',
      question: 'Would you have given up after *one weekend in that cell?*' },
];

// from/to: build only slides [from, to) so a long build can be split across runs.
function build(d, from, to) {
    if (!d) { d = K.newCarousel(T.W, T.H, SLIDES.length, 100, { background: '#181818' }); }
    K.useDoc(d);
    from = from || 0; to = to == null ? SLIDES.length : to;
    const issues = [];
    for (let i = from; i < to; i++) {
        const s = SLIDES[i];
        K.setName(K.artboard(i).node, s.name);
        T[s.kind](i, s);
        T.safeGuide(i);
        issues.push(...T.checkSafe(i));
    }
    return { doc: d, safeIssues: issues, overflow: K.checkOverflow() };
}
module.exports = { build, OUT, SLIDES };
