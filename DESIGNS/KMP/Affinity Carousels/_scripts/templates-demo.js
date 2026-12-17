// Builds "KMP Templates.afdesign": one artboard per template, filled with BigGodwin sample content.
// Title markup: one line per \n, _word_ = Playfair Display Bold Italic, *words* = light blue (boxed with box: true).
// Run in Affinity: require('/Users/Apple/Desktop/KMP-Affinity/templates-demo.js').build(existingDocOrNull)
const T = require('/Users/Apple/Desktop/KMP-Affinity/kmp-templates.js');
const K = T.K;
const OUT = '/Users/Apple/Desktop/KMP-Affinity/templates';
const NAMES = ['T1 Cover', 'T1b Cover (highlight box)', 'T2 Conversation', 'T3 Story', 'T4 Last slide'];

function build(d) {
    if (!d) { d = K.newCarousel(T.W, T.H, NAMES.length, 100, { background: '#181818' }); }
    K.useDoc(d);
    NAMES.forEach((n, i) => K.setName(K.artboard(i).node, n));
    T.cover(0, { photo: 'shot-6.41-24.png', focusX: 0.47, focusY: 0.3, title: 'I was\n_imprisoned_\nbecause of\n*38 Ghana cedis*' });
    T.cover(1, { photo: 'shot-6.41-24.png', focusX: 0.47, focusY: 0.3, title: 'I was\n_imprisoned_\nbecause of\n*38 Ghana cedis*', box: true });
    T.conversation(2, {
        top: { photo: 'shot-6.40-43.png', focusX: 0.3, focusY: 0.3, line: 'A power surge burnt out the computer I’d borrowed.' },
        bottom: { photo: 'shot-6.40-56.png', focusX: 0.42, focusY: 0.3, line: 'I couldn’t pay 38 cedis to fix it, so the owner had me arrested.' } });
    T.story(3, { photo: 'DSC05293-13.jpg', focusX: 0.45, focusY: 0.4, head: 'Nobody came to bail me, so I spent *the weekend in a cell.*', sub: 'On Monday, a friend came and paid, and then I was released.' });
    T.last(4, { photo: 'shot-6.40-43.png', focusX: 0.35, focusY: 0.4, episodeTitle: 'Why People Who Grew Up POOR Destroy Their Own Success', question: 'Would you have given up after *one weekend in that cell?*' });
    const issues = [];
    for (let i = 0; i < NAMES.length; i++) { T.safeGuide(i); issues.push(...T.checkSafe(i)); }
    return { doc: d, safeIssues: issues, overflow: K.checkOverflow() };
}
module.exports = { build, OUT, NAMES };
