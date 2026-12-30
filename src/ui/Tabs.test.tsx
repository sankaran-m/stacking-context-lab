import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TabList, TabPanel, Tabs } from './Tabs.tsx'

function Example() {
  const [value, setValue] = useState('one')
  return (
    <Tabs value={value} onChange={setValue}>
      <TabList
        label="Panels"
        tabs={[
          { value: 'one', label: 'One' },
          { value: 'two', label: 'Two' },
          { value: 'three', label: 'Three' },
        ]}
      />
      <TabPanel value="one">First panel</TabPanel>
      <TabPanel value="two">Second panel</TabPanel>
      <TabPanel value="three">Third panel</TabPanel>
    </Tabs>
  )
}

it('moves focus with arrow keys, opens with Enter and keeps hidden panels', async () => {
  await render(<Example />)
  const tabs = page.getByRole('tablist', { name: 'Panels' })
  await userEvent.tab()
  await expect.element(tabs.getByRole('tab', { name: 'One' })).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(tabs.getByRole('tab', { name: 'Two' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByText('Second panel')).toBeVisible()
  await expect.element(page.getByText('First panel')).toBeInTheDocument()
  await expect.element(page.getByText('First panel')).not.toBeVisible()
})
