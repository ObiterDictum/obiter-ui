export function IntegrationRule({
  id,
  label,
  count,
}: {
  id: string
  label: string
  count: number
}) {
  return (
    <div className="ob-integration-rule">
      <h3 id={id} className="ob-integration-rule__label">
        {label}
      </h3>
      <span aria-hidden className="ob-integration-rule__line" />
      <span className="ob-integration-rule__count">{count}</span>
    </div>
  )
}
