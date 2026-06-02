import sys

if len(sys.argv) < 2:
    print('Usage: check_braces.py <file>')
    sys.exit(2)

fn = sys.argv[1]
try:
    s = open(fn, 'r', encoding='utf-8').read()
except Exception as e:
    print('Error opening', fn, e)
    sys.exit(2)

line = 1
in_single = False
in_double = False
in_back = False
in_block = False
in_line = False
prev = ''
brace = 0
paren = 0
brack = 0

for ch in s:
    if ch == '\n':
        in_line = False
        line += 1
    if in_line:
        prev = ch
        continue
    if in_block:
        if prev == '*' and ch == '/':
            in_block = False
        prev = ch
        continue

    # detect comment starts
    if not (in_single or in_double or in_back):
        if prev == '/' and ch == '/':
            in_line = True
            prev = ch
            continue
        if prev == '/' and ch == '*':
            in_block = True
            prev = ch
            continue

    # strings (simple heuristics)
    if not in_double and not in_back and ch == "'" and prev != '\\':
        in_single = not in_single
        prev = ch
        continue
    if not in_single and not in_back and ch == '"' and prev != '\\':
        in_double = not in_double
        prev = ch
        continue
    if not in_single and not in_double and ch == '`' and prev != '\\':
        in_back = not in_back
        prev = ch
        continue

    if in_single or in_double or in_back:
        prev = ch
        continue

    if ch == '{':
        brace += 1
    elif ch == '}':
        brace -= 1
        if brace < 0:
            print(f"Unmatched '}}' at line {line}")
            sys.exit(1)
    elif ch == '(':
        paren += 1
    elif ch == ')':
        paren -= 1
        if paren < 0:
            print(f"Unmatched ')' at line {line}")
            sys.exit(1)
    elif ch == '[':
        brack += 1
    elif ch == ']':
        brack -= 1
        if brack < 0:
            print(f"Unmatched ']' at line {line}")
            sys.exit(1)

    prev = ch

print('Counts -> braces:', brace, 'parens:', paren, 'brackets:', brack)
if brace != 0 or paren != 0 or brack != 0:
    print('Possible mismatches detected')
    sys.exit(2)
print('OK')
