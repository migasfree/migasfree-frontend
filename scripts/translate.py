from collections import Counter
import os
import re
import time
import polib
from deep_translator import GoogleTranslator

PLACEHOLDER_RE = re.compile(r'%\{[^}]+\}')


def extract_placeholders(text):
    return Counter(PLACEHOLDER_RE.findall(text))


def translate_po(file_path, lang_code):
    print(f'Processing {file_path} into language: {lang_code}')
    po = polib.pofile(file_path)

    translator = GoogleTranslator(source='en', target=lang_code)

    translated_count = 0
    skipped_placeholders = 0

    # Process both untranslated and fuzzy entries
    entries_to_translate = po.untranslated_entries() + po.fuzzy_entries()

    for entry in entries_to_translate:
        if not entry.msgid:
            continue
        try:
            translated = translator.translate(entry.msgid)
            if translated:
                src_placeholders = extract_placeholders(entry.msgid)
                dst_placeholders = extract_placeholders(translated)
                if src_placeholders != dst_placeholders:
                    skipped_placeholders += 1
                    print(
                        f"[{lang_code}] SKIPPED placeholder mismatch for '{entry.msgid}'"
                        f" -> '{translated}' "
                        f'(expected {dict(src_placeholders)}, got {dict(dst_placeholders)})'
                    )
                    continue

                entry.msgstr = translated

                # Keep/mark machine translations as fuzzy for human review
                if 'fuzzy' not in entry.flags:
                    entry.flags.append('fuzzy')

                translated_count += 1
                print(f"[{lang_code}] '{entry.msgid}' -> '{translated}' [fuzzy]")
                time.sleep(0.5)
        except Exception as e:
            print(f"Error translating '{entry.msgid}': {e}")

    if translated_count > 0:
        po.save()
        print(f'Saved {translated_count} translations to {file_path}')
    else:
        print(f'No new translations needed for {file_path}')

    if skipped_placeholders > 0:
        print(
            f'Skipped {skipped_placeholders} entries due to placeholder mismatch in {file_path}'
        )


def main():
    target_dir = os.path.join(os.getcwd(), 'src', 'i18n')

    lang_mapping = {
        'es_ES.po': 'es',
        'ca_ES.po': 'ca',
        'eu_ES.po': 'eu',
        'gl_ES.po': 'gl',
        'fr_FR.po': 'fr',
    }

    for filename, lang_code in lang_mapping.items():
        file_path = os.path.join(target_dir, filename)
        if os.path.exists(file_path):
            translate_po(file_path, lang_code)
        else:
            print(f'Warning: {file_path} does not exist.')


if __name__ == '__main__':
    main()
