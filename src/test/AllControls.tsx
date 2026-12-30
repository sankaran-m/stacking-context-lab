import { useState } from 'react'
import { useText } from '../i18n/use-text.ts'
import { Button } from '../ui/Button/Button.tsx'
import { Checkbox } from '../ui/Checkbox/Checkbox.tsx'
import { Choice } from '../ui/Choice/Choice.tsx'
import { ColorChoice } from '../ui/ColorChoice/ColorChoice.tsx'
import { Dialog } from '../ui/Dialog/Dialog.tsx'
import { IconButton } from '../ui/IconButton/IconButton.tsx'
import { Messages } from '../ui/Messages/Messages.tsx'
import { NumberField } from '../ui/NumberField/NumberField.tsx'
import { RichText } from '../ui/RichText/RichText.tsx'
import { Select } from '../ui/Select/Select.tsx'
import { TabList, TabPanel, Tabs } from '../ui/Tabs/Tabs.tsx'
import { Toolbar, ToolbarSeparator } from '../ui/Toolbar/Toolbar.tsx'

const doNothing = () => {}

/** Every shared control, beside a Stage with the same kind of ancestors as in the app. */
export function AllControls() {
  const text = useText()
  const [isHelpOpen, setHelpOpen] = useState(false)
  const column = { display: 'grid', gap: 10, justifyItems: 'start' } as const
  return (
    <>
      <div style={{ isolation: 'isolate', maxWidth: 390, padding: 16 }}>
        <div style={{ contain: 'layout paint' }}>
          <div data-testid="stage" style={{ isolation: 'isolate' }} />
        </div>
        <div style={column}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <IconButton icon="undo" label={text('shell.undo')} />
            <IconButton icon="redo" label={text('shell.redo')} disabled />
            <Button
              icon="help"
              data-testid="help"
              onClick={() => setHelpOpen(true)}
            >
              {text('shortcut.help')}
            </Button>
            <Button variant="outline">{text('explain.copyCss')}</Button>
            <Button variant="primary" icon="code">
              {text('shell.copyHtml')}
            </Button>
            <Button variant="destructive" icon="trash">
              {text('properties.delete')}
            </Button>
          </div>
          <div style={{ display: 'grid', gap: 8, width: '100%' }}>
            <Select
              property="position"
              value="static"
              options={[{ value: 'static', label: 'static', translate: 'no' }]}
              onChange={doNothing}
            />
            <Select
              label={text('properties.parent')}
              value="stage"
              options={[{ value: 'stage', label: text('stage.name') }]}
              onChange={doNothing}
            />
            <NumberField property="z-index" value={9999} onChange={doNothing} />
            <NumberField
              property="left"
              value={40}
              disabled
              onChange={doNothing}
            />
            <Checkbox property="isolation" checked onChange={doNothing} />
            <Checkbox property="opacity" checked={false} onChange={doNothing} />
            <ColorChoice value="purple" onChange={doNothing} />
          </div>
          <Tabs value="layers" onChange={doNothing}>
            <TabList
              label={text('shell.panels')}
              tabs={[
                { value: 'layers', label: text('panel.layers') },
                { value: 'properties', label: text('panel.properties') },
                { value: 'explain', label: text('panel.explain') },
              ]}
            />
            <TabPanel value="layers">{text('layers.keyContext')}</TabPanel>
          </Tabs>
          <Toolbar label={text('stage.tools')}>
            <Button icon="box">{text('stage.box')}</Button>
            <ToolbarSeparator />
            <Choice
              label={text('stage.view')}
              options={[
                { value: '2d', label: text('stage.view2d') },
                { value: '3d', label: text('stage.view3d') },
              ]}
              value="2d"
              onChange={doNothing}
            />
            <IconButton
              icon="outline"
              label={text('stage.showContexts')}
              pressed
            />
          </Toolbar>
        </div>
      </div>
      <Dialog
        title={text('shortcut.help')}
        open={isHelpOpen}
        onOpenChange={setHelpOpen}
      >
        <p>
          <RichText message={{ key: 'layers.keyOrder' }} />
        </p>
      </Dialog>
      <Messages />
    </>
  )
}
