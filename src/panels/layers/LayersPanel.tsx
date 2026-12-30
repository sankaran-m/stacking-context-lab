import { useText } from '../../i18n/use-text.ts'
import { addBox } from '../../state/box-commands.ts'
import { Icon } from '../../ui/Icon/Icon.tsx'
import { IconButton } from '../../ui/IconButton/IconButton.tsx'
import { RichText } from '../../ui/RichText/RichText.tsx'
import { PanelHeading } from '../PanelHeading.tsx'
import { LayerTree } from './LayerTree.tsx'
import styles from './LayersPanel.module.scss'

export function LayersPanel() {
  const text = useText()
  return (
    <div className={styles.panel}>
      <div className={styles.top}>
        <PanelHeading>{text('panel.layers')}</PanelHeading>
        <IconButton icon="plus" label={text('stage.addBox')} onClick={addBox} />
      </div>
      <LayerTree />
      <ul className={styles.key}>
        <li>
          <span className={styles.context}>
            <Icon name="layers" />
          </span>
          {text('layers.keyContext')}
        </li>
        <li>
          <span className={styles.trapped}>
            <Icon name="lock" />
          </span>
          {text('layers.keyTrapped')}
        </li>
        <li>
          <RichText message={{ key: 'layers.keyOrder' }} />
        </li>
      </ul>
    </div>
  )
}
