#!/usr/bin/env python3
"""Oracle seed importer with progress, stage tracking and a live heartbeat.

Run from anywhere: python backend/db/create_seed_bundle/apply_seed.py
"""
import argparse
import re
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path

START = '__SEED_START__'
DONE = '__SEED_DONE__'


def find_backend(require_env=True):
    for start in (Path(__file__).resolve().parent, Path.cwd().resolve()):
        for directory in (start, *start.parents):
            candidate = directory if directory.name.lower() == 'backend' else directory / 'backend'
            if (candidate / 'db' / 'scripts').is_dir() and (not require_env or (candidate / '.env').is_file()):
                return candidate
    raise RuntimeError('Nenasiel som backend/.env a backend/db/scripts.')


def find_compose(backend):
    for directory in (backend, *backend.parents):
        for name in ('compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'):
            file = directory / name
            if file.is_file():
                return file
    raise RuntimeError('Nenasiel som compose.yaml/docker-compose.yml; pouzi --compose.')


def statement_stream(path):
    """Emit SQL lines with markers outside statements, never inside PL/SQL.

    Mirrors the original importer's statement boundaries; SQL*Plus commands are
    preserved as-is. START is printed before a top-level SQL/PLSQL statement,
    DONE after its terminator. SQL*Plus output within a block is still emitted.
    """
    index = 0
    in_block = False
    in_sql = False
    with path.open('r', encoding='utf-8-sig', errors='replace') as stream:
        for lineno, line in enumerate(stream, 1):
            stripped = line.strip()
            upper = stripped.upper()
            if not stripped or stripped.startswith('--'):
                yield line
                continue
            if not in_block and not in_sql:
                # SQL*Plus EXIT/QUIT in setup.sql must not terminate before our DONE marker.
                if re.match(r'^(EXIT|QUIT)(\s|;|$)', upper):
                    continue
                if upper.startswith(('DECLARE', 'BEGIN', 'CREATE OR REPLACE ')):
                    in_block = True
                    index += 1
                    yield f'PROMPT {START}|{index}|{lineno}|PLSQL\n'
                elif re.match(r'^(INSERT|UPDATE|DELETE|MERGE|SELECT|WITH)\b', upper):
                    in_sql = True
                    index += 1
                    verb = upper.split(None, 1)[0]
                    yield f'PROMPT {START}|{index}|{lineno}|{verb}\n'
            # Ensure the final '/' is on its own line even if the file has no trailing newline.
            yield line if line.endswith('\n') else line + '\n'
            if in_block and stripped == '/':
                in_block = False
                yield f'PROMPT {DONE}|{index}\n'
            elif in_sql and stripped.endswith(';'):
                in_sql = False
                yield f'PROMPT {DONE}|{index}\n'


def count_statements(path):
    return sum(1 for line in statement_stream(path) if line.startswith('PROMPT ' + DONE))


def fmt(seconds):
    seconds = int(seconds)
    return f'{seconds // 3600:02d}:{seconds // 60 % 60:02d}:{seconds % 60:02d}'


def apply_sql(base, name, path, heartbeat, docker_exec=False):
    total = count_statements(path)
    print(f'\n[SQL] {name}: {total:,} prikazov/blokov', flush=True)
    if docker_exec:
        # Execute SQL*Plus in the existing Oracle container. The Oracle container
        # expands its own APP_USER and APP_USER_PASSWORD, never on the host.
        cmd = ['docker', 'exec', '-i', 'cinema-oracle', '/bin/bash', '-c',
               'sqlplus -s "${APP_USER}/${APP_USER_PASSWORD}@//localhost:1521/FREEPDB1"']
    else:
        cmd = [*base, 'run', '--rm', '-T', '--no-deps', '--entrypoint', '/bin/bash', 'init', '-c',
               'set -o pipefail; sqlplus -s "${APP_USER}/${APP_USER_PASSWORD}@//oracle:1521/FREEPDB1"']
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, text=True, bufsize=1,
                            encoding='utf-8', errors='replace')
    state = {'completed': 0, 'current': None, 'since': None, 'last': 0.0, 'done_ids': set(), 'started_ids': set()}
    lock = threading.Lock()
    stop = threading.Event()
    write_error = []
    sqlplus_errors = []
    began = time.monotonic()

    def writer():
        try:
            proc.stdin.write('WHENEVER OSERROR EXIT FAILURE\n')
            proc.stdin.write('WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK\n')
            proc.stdin.write('SET ECHO OFF\nSET FEEDBACK OFF\nSET SERVEROUTPUT ON SIZE UNLIMITED\n')
            for line in statement_stream(path):
                proc.stdin.write(line)
            proc.stdin.write('\nEXIT\n')
        except (BrokenPipeError, OSError) as exc:
            write_error.append(str(exc))
        finally:
            try:
                proc.stdin.close()
            except OSError:
                pass

    def watcher():
        while not stop.wait(heartbeat):
            now = time.monotonic()
            with lock:
                done = state['completed']
                current = state['current']
                since = state['since']
                last = state['last']
            if now - last < heartbeat - 0.5:
                continue
            pct = done / total * 100 if total else 100
            extra = ''
            if current and since is not None:
                idx, line, kind = current
                extra = f' | bezi {kind} #{idx} (riadok {line}), uz {fmt(now - since)}'
            print(f'  [CAKAM] {done:,}/{total:,} ({pct:.1f} %) | celkom {fmt(now - began)}{extra}', flush=True)

    writer_thread = threading.Thread(target=writer, daemon=True)
    watcher_thread = threading.Thread(target=watcher, daemon=True)
    writer_thread.start()
    watcher_thread.start()
    try:
        for raw in proc.stdout:
            line = raw.strip()
            if line.startswith(START + '|'):
                parts = line.split('|')
                if len(parts) == 4:
                    with lock:
                        state['started_ids'].add(int(parts[1]))
                        state['current'] = (parts[1], parts[2], parts[3])
                        state['since'] = time.monotonic()
            elif line.startswith(DONE + '|'):
                now = time.monotonic()
                with lock:
                    state['done_ids'].add(int(line.split('|', 1)[1]))
                    state['completed'] = len(state['done_ids'])
                    state['current'] = None
                    state['since'] = None
                    done = state['completed']
                    should_print = done == 1 or done == total or now - state['last'] >= 2
                    if should_print:
                        state['last'] = now
                if should_print:
                    pct = done / total * 100 if total else 100
                    print(f'  [OK] {done:,}/{total:,} ({pct:.1f} %) | {fmt(now - began)}', flush=True)
            elif line.strip():
                if line.startswith(('SP2-', 'ORA-', 'PLS-')):
                    sqlplus_errors.append(line)
                print('  ' + line, flush=True)
        code = proc.wait()
    except KeyboardInterrupt:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
        raise
    finally:
        stop.set()
        watcher_thread.join(timeout=2)
        writer_thread.join(timeout=2)
    if code:
        raise RuntimeError(f'{name} zlyhal (exit code {code}). ' + '; '.join(write_error))
    if sqlplus_errors:
        raise RuntimeError(f'{name}: SQL*Plus vypisal chyby: ' + '; '.join(sqlplus_errors[:8]))
    if state['completed'] != total:
        missing = sorted(set(range(1, total + 1)) - state['done_ids'])
        started = sorted(state['started_ids'] - state['done_ids'])
        raise RuntimeError(f'{name}: potvrdenych {state["completed"]:,}/{total:,}; '
                           f'chybajuce ID: {missing[:20]}; zacate bez potvrdenia: {started[:20]}. '
                           'Mozna chyba parsera alebo predcasny EXIT v SQL subore.')
    print(f'[HOTOVO] {name}: {fmt(time.monotonic() - began)}', flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--compose', type=Path)
    parser.add_argument('--timeout', type=int, default=300)
    parser.add_argument('--heartbeat', type=int, default=10,
                        help='Kazdych N sekund vypis stav aj pocas dlheho PL/SQL bloku.')
    parser.add_argument('--skip-setup', action='store_true')
    parser.add_argument('--docker-exec', action='store_true', default=True)
    args = parser.parse_args()
    try:
        if not shutil.which('docker'):
            raise RuntimeError('Docker nie je v PATH.')
        if args.heartbeat < 1:
            raise RuntimeError('--heartbeat musi byt aspon 1 sekunda.')
        backend = find_backend(require_env=not args.docker_exec)
        scripts = backend / 'db' / 'scripts'
        compose = None if args.docker_exec else (args.compose.resolve() if args.compose else find_compose(backend))
        if compose is not None and not compose.is_file():
            raise RuntimeError(f'Chyba compose: {compose}')
        if not (scripts / 'seed.sql').is_file():
            raise RuntimeError(f'Chyba seed.sql v {scripts}')
        if not args.skip_setup and not (scripts / 'setup.sql').is_file():
            raise RuntimeError(f'Chyba setup.sql v {scripts}')
        base = [] if args.docker_exec else ['docker', 'compose', '--env-file', str(backend / '.env'), '-f', str(compose)]
        print(f'Rezim: {"docker exec" if args.docker_exec else "docker compose"}\nSQL: {scripts}', flush=True)
        print('POZOR: setup.sql moze zmenit/obnovit schemu. Over, ze chces seedovat nanovo.', flush=True)
        if not args.docker_exec:
            result = subprocess.run([*base, 'up', '-d', '--no-deps', 'oracle'], check=False)
            if result.returncode:
                raise RuntimeError('Nepodarilo sa spustit Oracle.')
        print('\n[ORACLE] Cakam na healthy...', flush=True)
        deadline = time.monotonic() + args.timeout
        while time.monotonic() < deadline:
            check = subprocess.run(['docker', 'inspect', '--format',
                                    '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}',
                                    'cinema-oracle'], capture_output=True, text=True)
            status = check.stdout.strip()
            if status == 'healthy':
                print('[OK] Oracle je pripraveny.', flush=True)
                break
            if status in ('unhealthy', 'exited', 'dead'):
                raise RuntimeError(f'Oracle ma stav {status}.')
            print(f'  stav: {status or "starting"}', flush=True)
            time.sleep(5)
        else:
            raise RuntimeError('Timeout cakania na Oracle.')
        if not args.skip_setup:
            apply_sql(base, 'setup.sql', scripts / 'setup.sql', args.heartbeat, args.docker_exec)
        apply_sql(base, 'seed.sql', scripts / 'seed.sql', args.heartbeat, args.docker_exec)
        print('\nHOTOVO: Import sa dokoncil.', flush=True)
        return 0
    except (OSError, RuntimeError, KeyboardInterrupt) as exc:
        print(f'\nCHYBA: {exc}', file=sys.stderr, flush=True)
        return 1


if __name__ == '__main__':
    sys.exit(main())
