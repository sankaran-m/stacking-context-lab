import { AppShell } from './shell/AppShell.tsx'
import { ShortcutHelp } from './shell/ShortcutHelp.tsx'
import { Messages } from './ui/Messages/Messages.tsx'

/** Messages and help are beside the shell, not in it, so nothing in the app can cover them. */
export default function App() {
  return (
    <>
      <AppShell />
      <Messages />
      <ShortcutHelp />
    </>
  )
}
