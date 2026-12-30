import { use } from 'react'
import type { Entry } from '../../engine/explanation.ts'
import { ExplanationContext } from '../../state/explanation-context.ts'
import { RichText } from '../../ui/RichText/RichText.tsx'
import { Checks } from './Checks.tsx'
import { Comparison } from './Comparison.tsx'
import { Fixes } from './Fixes.tsx'
import { NothingSelected } from './NothingSelected.tsx'
import { Sentences } from './Sentences.tsx'
import { Title } from './Title.tsx'
import styles from './ExplainView.module.scss'

/** What cuts off or covers the selected box, what it covers, why, and what would change it. */
export function ExplainView() {
  const explanation = use(ExplanationContext)
  if (!explanation) return <NothingSelected hint="explain.selectForReason" />
  const { title, anchor, checks, trappedFixes, cutOff } = explanation
  const { entries, nothingOverlaps } = explanation
  return (
    <>
      <Title message={title} />
      {anchor.length > 0 && <Sentences messages={anchor} />}
      {checks.length > 0 && <Checks checks={checks} />}
      <Fixes fixes={trappedFixes} />
      {cutOff && (
        <section className={styles.entry}>
          <h3 className={styles.covered}>
            <RichText message={cutOff.title} />
          </h3>
          <Sentences messages={cutOff.reason} />
          <Fixes fixes={cutOff.fixes} />
        </section>
      )}
      {entries.map((entry) => (
        <EntryDetails key={keyOf(entry)} entry={entry} />
      ))}
      {nothingOverlaps && (
        <p className={styles.nothing}>
          <RichText message={nothingOverlaps} />
        </p>
      )}
    </>
  )
}

/** An entry stays the same one while the boxes in it are dragged around. */
const keyOf = ({ isCovered, compared }: Entry) =>
  [isCovered, ...compared.map(({ box }) => box.id)].join(' ')

function EntryDetails({ entry }: { entry: Entry }) {
  const { isCovered, title, place, compared, reason, fixes } = entry
  return (
    <section className={styles.entry}>
      <h3 className={isCovered ? styles.covered : styles.title}>
        <RichText message={title} />
      </h3>
      <Comparison place={place} compared={compared} />
      <Sentences messages={reason} />
      <Fixes fixes={fixes} />
    </section>
  )
}
