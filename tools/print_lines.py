import sys

if len(sys.argv) < 4:
    print('Usage: print_lines.py <file> <start> <end>')
    sys.exit(2)

fn = sys.argv[1]
start = int(sys.argv[2])
end = int(sys.argv[3])
with open(fn, 'r', encoding='utf-8') as f:
    for i, line in enumerate(f, 1):
        if start <= i <= end:
            print(f"{i:4}: {line.rstrip()}")
