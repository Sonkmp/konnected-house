// kmp-lib.js - helper library for building Instagram carousels in Affinity via the MCP execute_script tool.
// Self-contained. Either paste it at the top of a script, or load it with:
//   const K = require('/Users/Apple/Desktop/KMP-Affinity/kmp-lib.js');
// Pasting defines a global-ish `KMP` object (and K = KMP). All units are pixels; all x/y are
// relative to the artboard's top-left corner. Colours are hex strings '#rrggbb' (or '#rrggbbaa').

var KMP = (function () {
    'use strict';
    const { Document, NewDocumentOptions, UnitType, FileExportOptions, FileExportArea } = require('/document.js');
    const { AddChildNodesCommandBuilder, InsertionMode, NodeChildType, DocumentCommand } = require('/commands.js');
    const { ShapeNodeDefinition, ImageNodeDefinition, FrameTextNodeDefinition,
            BlackAndWhiteAdjustmentRasterNodeDefinition, AddNoiseFilterRasterNodeDefinition } = require('/nodes.js');
    const { Rectangle, Transform } = require('/geometry.js');
    const { ShapeRectangle, ShapeCornerType, ShapeEllipse } = require('/shapes.js');
    const { RGBA8, Gradient } = require('/colours.js');
    const { FillDescriptor, GradientFill, GradientFillType, BlendMode } = require('/fills.js');
    const { LineStyle, LineStyleDescriptor, StrokeAlignment } = require('/linestyle.js');
    const { Bitmap, RasterFormat } = require('/rasterobject.js');
    const { StoryBuilder } = require('/storybuilder.js');
    const { ParagraphAlignXType, ParagraphLeadingType } = require('/paragraphatts.js');
    const { FontFamily } = require('/fonts.js');
    const { TypographicLineType } = require('/glyphatts.js');
    const { Selection } = require('/selections.js');
    const { OuterShadowLayerEffect } = require('/layereffects.js');
    const { TextFlowOverflowState } = require('/textflow.js');

    let _doc = null;

    // ---------- colours ----------
    function hexToRGBA(hex, alpha) {
        let h = String(hex).replace('#', '').trim();
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
        let a = h.length >= 8 ? parseInt(h.substr(6, 2), 16) / 255 : 1;
        if (alpha != null) a = alpha;
        return { r, g, b, a };
    }
    function colour(hex, alpha) {
        const c = hexToRGBA(hex, alpha);
        return RGBA8(c.r, c.g, c.b, Math.round(Math.max(0, Math.min(1, c.a)) * 255));
    }
    function solid(hex, alpha) { return FillDescriptor.createSolid(colour(hex, alpha), BlendMode.Normal); }

    // ---------- document / artboards ----------
    function doc() {
        if (_doc && _doc.isOpen) return _doc;
        _doc = Document.current;
        if (!_doc) throw new Error('KMP: no document. Call KMP.newCarousel(...) or KMP.useDoc(uuid)');
        return _doc;
    }
    function useDoc(docOrUuid) {
        if (docOrUuid == null) { _doc = Document.current; return _doc; }
        if (typeof docOrUuid === 'string') {
            const d = Document.all.find(x => x.sessionUuid === docOrUuid || x.title === docOrUuid);
            if (!d) throw new Error('KMP.useDoc: no open document ' + docOrUuid);
            _doc = d;
        } else _doc = docOrUuid;
        return _doc;
    }

    function newCarousel(width, height, count, gap, opts) {
        opts = opts || {};
        gap = gap == null ? 100 : gap;
        const o = NewDocumentOptions.createDefault();
        o.units = UnitType.Pixel;
        o.dpi = 72;              // 72 dpi: 1 px = 1 pt, so font sizes in px == pt
        o.width = width;
        o.height = height;
        o.createArtboard = true;
        o.isTransparentBackground = false;
        const d = Document.create(o);
        _doc = d;
        for (let i = 1; i < count; i++)
            d.addRectangularArtboard(new Rectangle(i * (width + gap), 0, width, height));
        const abs = artboards();
        abs.forEach((a, i) => setName(a.node, String(i + 1).padStart(2, '0')));
        if (opts.background) abs.forEach((a, i) => rect(i, 0, 0, width, height, opts.background, { name: 'Background' }));
        return d;
    }

    // Returns [{index, node, x, y, w, h, name}] sorted left-to-right (x = spread offset of the artboard).
    function artboards() {
        const list = [...doc().artboards].map(a => {
            const bb = a.spreadBaseBox;
            return { node: a.node, iface: a, x: bb.x, y: bb.y, w: bb.width, h: bb.height, name: a.description };
        });
        list.sort((p, q) => (p.y - q.y) || (p.x - q.x));
        list.forEach((a, i) => a.index = i);
        return list;
    }
    function artboard(i) {
        if (typeof i === 'object' && i && i.node) return i;
        const list = artboards();
        if (typeof i === 'string') { const f = list.find(a => a.name === i); if (f) return f; }
        if (!list[i]) throw new Error('KMP: no artboard ' + i);
        return list[i];
    }

    // ---------- node helpers ----------
    function sel(nodes) { return Selection.create(doc(), Array.isArray(nodes) ? nodes : [nodes]); }
    function setName(node, name) {
        if (name == null) return node;
        doc().setLayerDescription(name, sel(node));
        return node;
    }
    // Adds a node definition inside `parent` (artboard or other container), on top of its siblings. Returns the new node.
    // If the parent's top child is the grain filter (made by grain()), new nodes go just below it so grain stays on top.
    function addInside(parentNode, def, kind) {
        const b = AddChildNodesCommandBuilder.create();
        const top = parentNode.lastChild;
        if (kind !== 'grain' && top && top.isAddNoiseFilterRasterNode && top.description === 'Grain') {
            b.setInsertionTarget(top);
            b.setInsertionMode(InsertionMode.Behind);
        } else {
            b.setInsertionTarget(parentNode);
            b.setInsertionMode(InsertionMode.Inside_AtBack);  // Inside_AtBack = last child = topmost (Inside_AtFront puts it at the bottom)
        }
        if (kind === 'image') b.addImageNode(def);
        else if (kind === 'shape') b.addShapeNode(def);
        else b.addNode(def);
        doc().executeCommand(b.createCommand(true, NodeChildType.Main));
        const s = doc().selection;
        const nodes = [...s.nodes];
        return nodes[nodes.length - 1];
    }
    // radius: number (all corners, px) or [tl, tr, br, bl]; a radius >= min(w,h)/2 gives a full pill.
    function roundedRectShape(radius, w, h) {
        const s = ShapeRectangle.create();
        if (!radius) return s;
        const rs = Array.isArray(radius) ? radius : [radius, radius, radius, radius];
        const maxR = Math.min(w, h) / 2;
        const same = rs.every(r => r === rs[0]);
        s.useSingleRadius = same;
        s.setAbsoluteSizes(true, w, h);
        const corners = [s.topLeft, s.topRight, s.bottomRight, s.bottomLeft];
        corners.forEach((c, i) => {
            const r = Math.min(rs[i] || 0, maxR);
            c.cornerType = r > 0 ? ShapeCornerType.Round : ShapeCornerType.None;  // cornerType must be set: default is None
            c.setRadius(r, w, h);
        });
        return s;
    }
    function strokeDesc(stroke) {
        if (!stroke) return { fill: null, style: null };
        const ls = LineStyle.create({ weight: stroke.width || 1 });
        const lsd = LineStyleDescriptor.create(ls, { strokeAlignment: stroke.align === 'outside' ? StrokeAlignment.Outside : stroke.align === 'center' ? StrokeAlignment.Centre : StrokeAlignment.Inside });
        return { fill: solid(stroke.colour || stroke.color || '#ffffff', stroke.alpha), style: lsd };
    }
    function setOpacity(node, opacity) {
        if (opacity == null || opacity >= 1) return node;
        doc().setOpacity(opacity, sel(node));
        return node;
    }

    // ---------- shapes ----------
    function rect(ai, x, y, w, h, fill, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const st = strokeDesc(opts.stroke);
        const fd = fill == null ? FillDescriptor.createNone() : (typeof fill === 'string' ? solid(fill, opts.fillAlpha) : fill);
        const def = ShapeNodeDefinition.create(roundedRectShape(opts.radius, w, h), new Rectangle(ab.x + x, ab.y + y, w, h), fd, st.fill, st.style, null);
        const n = addInside(opts.parent || ab.node, def, 'shape');
        setOpacity(n, opts.opacity);
        setName(n, opts.name);
        if (opts.shadow) shadow(n, opts.shadow);
        return n;
    }

    // Ellipse / circle in the box x,y,w,h. Same opts as rect (stroke, opacity, name, shadow).
    function ellipse(ai, x, y, w, h, fill, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const st = strokeDesc(opts.stroke);
        const fd = fill == null ? FillDescriptor.createNone() : (typeof fill === 'string' ? solid(fill, opts.fillAlpha) : fill);
        const def = ShapeNodeDefinition.create(ShapeEllipse.create(), new Rectangle(ab.x + x, ab.y + y, w, h), fd, st.fill, st.style, null);
        const n = addInside(opts.parent || ab.node, def, 'shape');
        setOpacity(n, opts.opacity);
        setName(n, opts.name);
        if (opts.shadow) shadow(n, opts.shadow);
        return n;
    }

    // stops: [{pos:0..1, colour:'#hex', alpha:0..1}]; direction: 'down' (top->bottom, default), 'up', 'right', 'left', or angle in degrees (0 = left->right, 90 = top->bottom)
    function gradientFill(ab, x, y, w, h, stops, direction) {
        const gstops = stops.map(s => ({ colour: colour(s.colour || s.color, s.alpha), position: s.pos != null ? s.pos : s.position, midpoint: s.midpoint != null ? s.midpoint : 0.5, smoothness: 0 }));
        const g = Gradient.create(gstops);
        const gf = GradientFill.create(g, GradientFillType.Linear);
        let deg = 90;
        if (typeof direction === 'number') deg = direction;
        else if (direction === 'up') deg = 270; else if (direction === 'right') deg = 0; else if (direction === 'left') deg = 180;
        const rad = deg * Math.PI / 180;
        const cx = ab.x + x + w / 2, cy = ab.y + y + h / 2;
        // half-length of the gradient line so it spans the box along the direction
        const half = Math.abs(Math.cos(rad)) * w / 2 + Math.abs(Math.sin(rad)) * h / 2;
        const len = 2 * half;
        const ux = Math.cos(rad), uy = Math.sin(rad);
        const sx = cx - ux * half, sy = cy - uy * half;
        // maps unit gradient (0,0)->(1,0) onto start->end; v axis perpendicular
        const t = new Transform(ux * len, -uy * len, sx, uy * len, ux * len, sy);
        return { gf, xf: t };
    }
    function gradientRect(ai, x, y, w, h, stops, direction, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const { gf, xf } = gradientFill(ab, x, y, w, h, stops, direction);
        const fd = FillDescriptor.create(gf, false, xf, BlendMode.Normal, true);
        const def = ShapeNodeDefinition.create(roundedRectShape(opts.radius, w, h), new Rectangle(ab.x + x, ab.y + y, w, h), fd, null, null, null);
        const n = addInside(opts.parent || ab.node, def, 'shape');
        setOpacity(n, opts.opacity);
        setName(n, opts.name || 'Gradient');
        return n;
    }

    // ---------- images ----------
    function placeImage(ai, path, x, y, w, h, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const bm = Bitmap.loadFromFile(path);
        const iw = bm.width, ih = bm.height;
        // frame (clipping container)
        const frameDef = ShapeNodeDefinition.create(opts.ellipse ? ShapeEllipse.create() : roundedRectShape(opts.cornerRadius, w, h), new Rectangle(ab.x + x, ab.y + y, w, h), FillDescriptor.createNone(), null, null, null);
        const frame = addInside(opts.parent || ab.node, frameDef, 'shape');
        setName(frame, opts.name || 'Photo frame');
        // cover scale
        const s = Math.max(w / iw, h / ih) * (opts.scale || 1);
        const dw = iw * s, dh = ih * s;
        const fx = opts.focusX == null ? 0.5 : opts.focusX, fy = opts.focusY == null ? 0.5 : opts.focusY;
        // place so that focus point of the image sits at the same relative point of the box, clamped to cover
        let ox = (ab.x + x) + w * fx - dw * fx;
        let oy = (ab.y + y) + h * fy - dh * fy;
        ox = Math.min(ab.x + x, Math.max(ab.x + x + w - dw, ox));
        oy = Math.min(ab.y + y, Math.max(ab.y + y + h - dh, oy));
        const idef = ImageNodeDefinition.create(RasterFormat.RGBA8);
        idef.setBitmap(bm);
        idef.transform = new Transform(s, 0, ox, 0, s, oy);
        const img = addInside(frame, idef, 'image');
        setName(img, opts.imageName || (path.split('/').pop()));
        if (opts.enhance) enhance(img, opts.enhance === true ? null : opts.enhance);
        if (opts.grayscale) grayscale(img);
        setOpacity(frame, opts.opacity);
        if (opts.shadow) shadow(frame, opts.shadow);
        return frame;
    }
    // Photo edit: live adjustments + filters nested in the image (editable later in Affinity's Layers panel).
    // opts (all optional, 0 = off): shadows, highlights (-1..1), contrast, brightness (-1..1), vibrance, saturation (-1..1),
    // clarity (-1..1), sharpen {radius px, factor, threshold}. Defaults = the KMP house edit.
    const ENHANCE_DEFAULT = { shadows: 0.12, highlights: -0.14, contrast: 0.13, brightness: 0, vibrance: 0.12, saturation: 0, clarity: 0.28, sharpen: { radius: 1.8, factor: 1.1, threshold: 0 } };
    function enhance(imgNode, opts) {
        const o = Object.assign({}, ENHANCE_DEFAULT, opts || {});
        const N = require('/nodes.js');
        const add = (cls, set, name) => { const def = N[cls].createDefault(); const p = def.parameters; set(p); def.parameters = p; const n = addInside(imgNode, def, 'node'); setName(n, name); return n; };
        if (o.shadows || o.highlights) add('ShadowsHighlightsAdjustmentRasterNodeDefinition', p => { p.shadows = o.shadows; p.highlights = o.highlights; }, 'Edit: shadows/highlights');
        if (o.contrast || o.brightness) add('BrightnessContrastAdjustmentRasterNodeDefinition', p => { p.contrast = o.contrast; p.brightness = o.brightness; }, 'Edit: contrast');
        if (o.vibrance || o.saturation) add('VibranceAdjustmentRasterNodeDefinition', p => { p.vibrance = o.vibrance; p.saturation = o.saturation; }, 'Edit: vibrance');
        if (o.clarity) add('ClarityFilterRasterNodeDefinition', p => { p.strength = o.clarity; }, 'Edit: clarity');
        if (o.sharpen && o.sharpen.factor) add('UnsharpMaskFilterRasterNodeDefinition', p => { p.radius = o.sharpen.radius; p.factor = o.sharpen.factor; p.threshold = o.sharpen.threshold || 0; }, 'Edit: sharpen');
        return imgNode;
    }
    function grayscale(imgNode) {
        const def = BlackAndWhiteAdjustmentRasterNodeDefinition.createDefault();
        return addInside(imgNode, def, 'node');
    }
    function placeLogo(ai, path, x, y, w, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const bm = Bitmap.loadFromFile(path);
        const s = w / bm.width;
        const idef = ImageNodeDefinition.create(RasterFormat.RGBA8);
        idef.setBitmap(bm);
        idef.transform = new Transform(s, 0, ab.x + x, 0, s, ab.y + y);
        const n = addInside(opts.parent || ab.node, idef, 'image');
        setName(n, opts.name || path.split('/').pop());
        setOpacity(n, opts.opacity);
        return n;
    }

    // ---------- text ----------
    const WEIGHTS = { thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400, book: 400, roman: 400,
        medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, heavy: 900, black: 900 };
    function weightNum(w) {
        if (w == null) return 400;
        if (typeof w === 'number') return w;
        return WEIGHTS[String(w).toLowerCase().replace(/[\s-]/g, '')] || 400;
    }
    const _fontCache = {};
    // Picks the installed face of `family` closest to weight/italic. Returns a Font.
    function findFont(family, weight, italic) {
        const key = family + '|' + weight + '|' + !!italic;
        if (_fontCache[key]) return _fontCache[key];
        const fam = FontFamily.all.find(f => f.name.toLowerCase() === String(family).toLowerCase());
        if (!fam) throw new Error('KMP: font family not installed: ' + family);
        const want = weightNum(weight);
        let best = null, bestScore = 1e9;
        for (const f of fam.fonts) {
            const tn = (f.traitsName || '').toLowerCase();
            const condensedPenalty = (/condensed|narrow|compressed/.test(tn) && !/condensed|narrow|compressed/.test(String(weight).toLowerCase())) ? 500 : 0;
            const score = Math.abs(f.weight - want) + (f.isItalic !== !!italic ? 1000 : 0) + condensedPenalty;
            if (score < bestScore) { bestScore = score; best = f; }
        }
        _fontCache[key] = best;
        return best;
    }

    // Builds a FrameTextNodeDefinition (spread coords) for runs/opts at font scale `k` (1 = as given).
    function _textDef(sx, sy, w, h, runs, opts, k) {
        const family = opts.font || opts.family || 'Helvetica Neue';
        const size = (opts.size || 48) * k;
        const sb = StoryBuilder.create();
        sb.setToFrameTextDefaultStyle(doc().dpi, RasterFormat.RGBA8);
        const pa = sb.paragraphAtts;
        pa.alignXType = { left: ParagraphAlignXType.Left, center: ParagraphAlignXType.Centre, centre: ParagraphAlignXType.Centre,
            right: ParagraphAlignXType.Right, justify: ParagraphAlignXType.JustifyLeft }[opts.align || 'left'];
        if (opts.leading != null) {
            pa.leadingType = ParagraphLeadingType.ExactlyAbsolute;
            pa.absoluteLeading = opts.leading > 4 ? opts.leading * k : opts.leading * size;
        }
        if (opts.spaceAfter != null) pa.spaceAfter = opts.spaceAfter * k;
        sb.setParagraphAtts(pa);
        for (const r of runs) {
            const ga = sb.glyphAtts;
            ga.font = findFont(r.family || r.font || family, r.weight != null ? r.weight : opts.weight, r.italic != null ? r.italic : opts.italic);
            ga.height = r.size ? r.size * k : size;
            ga.brushFill = solid(r.colour || r.color || opts.colour || opts.color || '#ffffff', r.alpha != null ? r.alpha : opts.alpha);
            const tr = r.tracking != null ? r.tracking : opts.tracking;
            ga.characterSpacing = tr != null ? tr / 1000 : 0;
            if (r.underline) ga.underlineType = TypographicLineType.Single;
            sb.setGlyphAtts(ga);
            let str = String(r.t != null ? r.t : r.text);
            if (r.upper || opts.upper) str = str.toUpperCase();
            str.split('\n').forEach((p, i) => { if (i > 0) sb.addParagraphBreak(); if (p) sb.addText(p); });
        }
        return FrameTextNodeDefinition.createFromStoryBuilder(new Rectangle(sx, sy, w, h), sb);
    }
    function _overflowState(textNode) {
        const st = textNode.textFrameInterface.textFlow.getOverflowInfo().state;
        return TextFlowOverflowState.keys.find(kk => TextFlowOverflowState[kk] && TextFlowOverflowState[kk].value === st.value) || String(st);
    }
    // Height (px) the text needs at width w (binary search on frame height with temporary frames, ~1 px precision).
    function _measure(parent, sx, sy, w, runs, opts, k, maxH) {
        const fits = (hh) => { const n = addInside(parent, _textDef(sx, sy, w, hh, runs, opts, k), 'node'); const ok = _overflowState(n) !== 'Warn'; n.delete(); return ok; };
        let lo = 1, hi = maxH || 3000;
        if (!fits(hi)) return Infinity;
        while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (fits(mid)) hi = mid; else lo = mid; }
        return hi;
    }

    // Frame text box. x,y,w,h artboard-relative px.
    // runs: 'plain string' or [{t, colour, alpha, weight, italic, size, family, tracking, upper, underline}] ('\n' in t = new paragraph)
    // opts: {font|family (exact family name), weight ('Regular'|'Medium'|'SemiBold'|'Bold'|'Heavy'|'Black'|100..900), italic,
    //        size (px), leading (px if > 4, else multiple of size), tracking (1/1000 em like the UI), align ('left'|'center'|'right'|'justify'),
    //        colour, alpha, upper, spaceAfter, name, opacity,
    //        verticalAlign ('top'|'middle'|'bottom'): measures the text and shrinks the frame to fit it, placed inside the box,
    //        fit: 'shrink' -> lowers the size (step 2%) until it fits the box, never below opts.minSize (default 60% of size)}
    // Returns the FrameTextNode. node._kmp = {size, height} when fit/verticalAlign used.
    function text(ai, x, y, w, h, runs, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const parent = opts.parent || ab.node;
        if (typeof runs === 'string') runs = [{ t: runs }];
        const sx = ab.x + x, sy = ab.y + y;
        let k = 1;
        if (opts.fit === 'shrink') {
            const minK = opts.minSize ? opts.minSize / (opts.size || 48) : 0.6;
            while (k > minK && _measure(parent, sx, sy, w, runs, opts, k, h) === Infinity) k = Math.max(minK, k - 0.02);
        }
        let fx = sx, fy = sy, fh = h, used = null;
        if (opts.verticalAlign && opts.verticalAlign !== 'top') {
            used = _measure(parent, sx, sy, w, runs, opts, k, Math.max(h, 3000));
            if (used !== Infinity) {
                fh = used + 2;
                fy = opts.verticalAlign === 'bottom' ? sy + h - fh : sy + (h - fh) / 2;
            }
        }
        const n = addInside(parent, _textDef(fx, fy, w, fh, runs, opts, k), 'node');
        setName(n, opts.name || ('Text: ' + runs.map(r => r.t || r.text).join('').slice(0, 40)));
        setOpacity(n, opts.opacity);
        n._kmp = { size: (opts.size || 48) * k, scale: k, height: used };
        return n;
    }
    // Height in px that runs/opts need at width w (no node is left behind).
    function measureText(ai, w, runs, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        if (typeof runs === 'string') runs = [{ t: runs }];
        return _measure(opts.parent || ab.node, ab.x, ab.y, w, runs, opts, 1, 3000);
    }

    // {overflows: bool, state: 'None' (fits) | 'Warn' (text cut off) | 'Safe' | 'Unknown'}
    function textOverflow(textNode) {
        const name = _overflowState(textNode);
        return { overflows: name === 'Warn', state: name };
    }
    // Checks every text frame in the document (or one artboard). Returns [{artboard, name, state}] for overflowing ones.
    function checkOverflow(ai) {
        const list = ai == null ? artboards() : [artboard(ai)];
        const bad = [];
        const walk = (node, a) => { for (const c of node.children) { if (c.isTextNode && c.textFrameInterface) { const st = _overflowState(c); if (st === 'Warn') bad.push({ artboard: a.name, name: c.description, state: st }); } walk(c, a); } };
        list.forEach(a => walk(a.node, a));
        return bad;
    }

    // ---------- effects ----------
    // opts: {colour, opacity (0..1), radius (blur px), offset (px), angle (deg, 90 = down)}
    function shadow(node, opts) {
        opts = opts === true ? {} : (opts || {});
        const e = OuterShadowLayerEffect.create();
        e.enabled = true;
        e.colour = colour(opts.colour || opts.color || '#000000');
        e.opacity = opts.opacity != null ? opts.opacity : 0.5;
        e.radius = opts.radius != null ? opts.radius : 30;
        e.offset = opts.offset != null ? opts.offset : 12;
        e.angle = (opts.angle != null ? opts.angle : 90) * Math.PI / 180;
        doc().setOuterShadowLayerEffect(sel(node), e, 0);
        return node;
    }
    // Live Add Noise filter layer on top of the artboard (affects everything below it in that artboard).
    function grain(ai, opts) {
        opts = opts || {};
        const ab = artboard(ai);
        const def = AddNoiseFilterRasterNodeDefinition.createDefault();
        const p = def.parameters;
        p.intensity = opts.intensity != null ? opts.intensity : 0.08;
        if (opts.mono !== false) p.isMonochromatic = true;
        def.parameters = p;
        const n = addInside(ab.node, def, 'grain');
        setName(n, 'Grain');
        return n;
    }

    // ---------- export / save ----------
    function exportArtboards(d, folder, scale, opts) {
        d = d || doc(); opts = opts || {};
        folder = folder.replace(/\/$/, '');
        const fs = require('/fs.js');
        if (!fs.exists(folder)) fs.createDirectories(folder);
        const out = [];
        const abs = artboards();
        const scales = Array.isArray(scale) ? scale : [scale || 1];
        for (const a of abs) {
            for (const sc of scales) {
                const opt = FileExportOptions.createWithPresetName(opts.preset || 'PNG');
                const area = FileExportArea.createForArtboard(a.iface);
                const suffix = sc === 1 ? '' : '@' + sc + 'x';
                const p = folder + '/' + (a.name || String(a.index + 1).padStart(2, '0')) + suffix + '.' + (opts.ext || 'png');
                const rec = d.export(p, opt, area, { width: Math.round(a.w * sc), height: Math.round(a.h * sc) });
                out.push(p);
            }
        }
        return out;
    }
    function saveDoc(d, path) { (d || doc()).saveAs(path); return path; }
    // Deletes every layer inside artboard ai (keeps the artboard). Handy when re-running a slide script.
    function clear(ai) {
        const ab = artboard(ai);
        for (let pass = 0; pass < 3; pass++) {
            const kids = [...ab.node.children]; if (!kids.length) return;
            for (const c of kids) { try { c.delete(); } catch (e) { /* retried next pass */ } }
        }
        const left = [...ab.node.children].length; if (left) throw new Error('KMP: clear left ' + left + ' layers on artboard ' + ai);
    }
    // Lists the layers of artboard ai bottom -> top: [{name, type, x, y, w, h}] (artboard-relative).
    function layers(ai) {
        const ab = artboard(ai);
        return [...ab.node.children].map(c => { const b = c.spreadBaseBox; return { name: c.description, type: c.constructor.name, x: b.x - ab.x, y: b.y - ab.y, w: b.width, h: b.height }; });
    }

    return {
        colour, solid, doc, useDoc, newCarousel, artboards, artboard,
        rect, ellipse, gradientRect, placeImage, placeLogo, grayscale, enhance, ENHANCE_DEFAULT, text, measureText, textOverflow, checkOverflow, findFont,
        shadow, grain, setName, setOpacity, addInside, exportArtboards, saveDoc, clear, layers, sel
    };
})();
var K = KMP;
if (typeof module !== 'undefined' && module && module.exports) module.exports = KMP;
