import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

/** Every file that is or could be committed. */
export function listFiles() {
  return execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    { encoding: 'utf8' },
  )
    .split('\0')
    .filter((file) => file && existsSync(file))
}
