"""
Kiểm thử tự động dữ liệu ngữ âm 29 chữ cái sạch, khuôn chữ SVG Tiểu học,
thuật toán tách Tên Bé, bộ sinh nhiễu và 18 món Tủ Đồ (js/bakery_data.js).
"""

import json
import os
import subprocess
import shutil
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_node() -> str:
    n = shutil.which("node")
    if n:
        return n
    for c in (r"C:\Program Files\nodejs\node.exe",):
        if os.path.exists(c):
            return c
    raise RuntimeError("Node.js not found")


def main():
    node = find_node()
    bakery_js = os.path.join(ROOT, "js", "bakery_data.js")
    rig_js = os.path.join(ROOT, "js", "tho_kem_rig.js")
    sfx_js = os.path.join(ROOT, "js", "bakery_sfx.js")
    eng_js = os.path.join(ROOT, "js", "bakery_engine.js")
    app_js = os.path.join(ROOT, "js", "app.js")
    for jf in (bakery_js, rig_js, sfx_js, eng_js, app_js):
        chk = subprocess.run([node, "--check", jf], capture_output=True, text=True)
        assert chk.returncode == 0, f"Syntax error in {jf}: {chk.stderr}"

    eval_code = r"""
    global.window = {};
    require('./js/bakery_data.js');
    require('./js/tho_kem_rig.js');
    const B = window.BAKERY_DATA;
    const R = window.THO_KEM_RIG;

    // Check SVG Rig (b03)
    if (R.VOCAB_KEYS.length !== 29) throw new Error('Vocab icon count: ' + R.VOCAB_KEYS.length);
    for (const mood of ['idle', 'talking', 'cheering', 'hugging', 'sleepy']) {
      const s = R.renderThoKem(mood, { hat: 'hat_crown', dress: 'dress_strawberry', bow: 'bow_fairy_wings', wand: 'wand_star' });
      if (!s.includes('data-mood="' + mood + '"')) throw new Error('Missing mood: ' + mood);
    }
    for (const g of R.GUESTS) {
      if (!R.renderGuest(g.id, 'hungry').includes('<svg') || !R.renderGuest(g.id, 'munching').includes('<svg')) {
        throw new Error('Guest SVG error: ' + g.id);
      }
    }
    for (const l of B.ALPHABET_29) {
      if (!R.VOCAB_KEYS.includes(l.id)) throw new Error('Missing vocab key: ' + l.id);
      if (!R.renderVocabIcon(l.id).includes('<svg') || !R.renderShapedCake(l.id).includes('<svg')) {
        throw new Error('Vocab/cake SVG error: ' + l.id);
      }
    }

    // 1. Check 29 letters exact
    if (B.ALPHABET_29.length !== 29) throw new Error('Expected 29 letters, got ' + B.ALPHABET_29.length);
    const chars = B.ALPHABET_29.map(x => x.lower);
    for (const banned of ['f', 'j', 'w', 'z']) {
      if (chars.includes(banned)) throw new Error('Banned letter present: ' + banned);
    }

    // 2. Check 7 diacritic formulas
    const diacriticChars = B.ALPHABET_29.filter(x => x.diacritic).map(x => x.lower).sort().join(',');
    const expected7 = ['ă', 'â', 'ê', 'ô', 'ơ', 'ư', 'đ'].sort().join(',');
    if (diacriticChars !== expected7) throw new Error('Diacritics mismatch: ' + diacriticChars);

    // 3. Check SVG strokes & guidePoints & renderPrimaryLetterSVG
    for (const l of B.ALPHABET_29) {
      if (!Array.isArray(l.baseStrokes) || l.baseStrokes.length === 0) throw new Error('Missing strokes: ' + l.id);
      if (!Array.isArray(l.guidePoints) || l.guidePoints.length < 3) throw new Error('Too few guidePoints: ' + l.id);
      const svg1 = B.renderPrimaryLetterSVG(l.id, { showGuides: true });
      const svg2 = B.renderPrimaryLetterSVG(l.id, { showUpperPair: true });
      if (!svg1.includes('<svg') || !svg2.includes(l.upper)) throw new Error('Bad SVG render: ' + l.id);
    }

    // 4. Check buildStagesForChild
    const stBaoNgoc = B.buildStagesForChild('Bảo Ngọc');
    const baoNgocChars = stBaoNgoc[0].letterIds.map(id => B.BY_ID[id].lower).join('');
    if (baoNgocChars !== 'baongc') throw new Error('Bảo Ngọc failed: ' + baoNgocChars);

    const stMinhAnh = B.buildStagesForChild('Minh Anh');
    const minhAnhChars = stMinhAnh[0].letterIds.map(id => B.BY_ID[id].lower).join('');
    if (minhAnhChars !== 'minha') throw new Error('Minh Anh failed: ' + minhAnhChars);

    const stPhuongThao = B.buildStagesForChild('Phương Thảo');
    const ptChars = stPhuongThao[0].letterIds.map(id => B.BY_ID[id].lower).join('');
    if (ptChars !== 'phươngtao') throw new Error('Phương Thảo failed: ' + ptChars);

    const stDefaultCon = B.buildStagesForChild('con');
    if (stDefaultCon.length !== 5 || stDefaultCon[0].isNameTray) throw new Error('Default "con" should only have 5 islands');

    // 5. Check 5 islands cover all 29 unique letters
    const islandSet = new Set();
    B.CANDY_ISLANDS.forEach(isl => isl.letterIds.forEach(id => islandSet.add(id)));
    if (islandSet.size !== 29) throw new Error('Islands do not cover 29 unique letters: ' + islandSet.size);

    // 6. Check distractorGenerator 1000 runs never duplicates
    for (let round = 0; round < 40; round++) {
      for (const l of B.ALPHABET_29) {
        for (const cnt of [0, 1, 2, 5]) {
          const trio = B.generateDistractors(l.id, cnt);
          if (trio.length !== 3 || new Set(trio).size !== 3 || !trio.includes(l.id)) {
            throw new Error('Bad distractors for ' + l.id + ': ' + JSON.stringify(trio));
          }
        }
      }
    }

    // 7. Check 18 wardrobe items & non-duplicate Gift Box unlocking (b08)
    if (B.WARDROBE_ITEMS.length !== 18) throw new Error('Expected 18 wardrobe items, got ' + B.WARDROBE_ITEMS.length);
    require('./js/bakery_sfx.js');
    require('./js/bakery_engine.js');
    const mockSave = { unlockedItems: [], equipped: { hat: null, dress: null, bow: null, wand: null, decor: null } };
    for (let i = 0; i < 18; i++) {
      const got = window.BAKERY_ENGINE.unlockNextWardrobeItem(mockSave);
      if (!got) throw new Error('Expected item at step ' + i);
    }
    if (new Set(mockSave.unlockedItems).size !== 18) throw new Error('Duplicate wardrobe items unlocked!');
    if (window.BAKERY_ENGINE.unlockNextWardrobeItem(mockSave) !== null) throw new Error('Should return null after 18 items');

    console.log(JSON.stringify(B.ALPHABET_29.map(x => ({ lower: x.lower, category: x.category, word: x.word, wordHtml: x.wordHtml }))));
    """

    proc = subprocess.run([node, "-e", eval_code], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    assert proc.returncode == 0, f"Node unit test failed:\n{proc.stderr}"

    items = json.loads(proc.stdout.strip().splitlines()[-1])
    tone_marks = {"\u0300", "\u0301", "\u0303", "\u0309", "\u0323"}
    digraphs = ("ch", "gh", "gi", "kh", "ng", "nh", "ph", "th", "tr")

    for it in items:
        ch = it["lower"]
        word = it["word"].lower()
        # Mark highlighted chars with [[...]] before splitting words on spaces
        marked = it["wordHtml"].replace("<span class='bk-hl'>", "[[").replace("</span>", "]]")
        hl_syllables = [s for s in marked.split() if "[[" in s]
        assert hl_syllables, f"No highlighted syllable in {it}"

        if it["category"] == "vowel":
            # Target syllable containing highlighted vowel must NOT carry any Vietnamese tone mark!
            for hs in hl_syllables:
                clean_syl = hs.replace("[[", "").replace("]]", "")
                nfd = unicodedata.normalize("NFD", clean_syl)
                assert not any(tm in nfd for tm in tone_marks), f"Vowel keyword '{word}' has tone mark on target syllable '{clean_syl}'!"
        else:
            # Target syllable must start with the exact single consonant and NOT a digraph!
            for hs in hl_syllables:
                clean_syl = hs.replace("[[", "").replace("]]", "").lower()
                assert clean_syl.startswith(ch), f"Consonant '{ch}' highlighted syllable '{clean_syl}' does not start with '{ch}'"
                for dg in digraphs:
                    if dg.startswith(ch):
                        assert not clean_syl.startswith(dg), f"Consonant '{ch}' trapped by digraph '{dg}' in '{word}'!"

    print("[PASS] b01 Phonics Data, Clean Keywords, SVG Letter Paths, Name Stages, Distractors & 18 Wardrobe Items 100% verified!")


if __name__ == "__main__":
    main()
