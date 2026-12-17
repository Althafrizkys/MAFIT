/**
 * The still, soft lime light behind a screen (docs/glass-ui-design.md, 4.2). Put it
 * first inside a fixed screen container: -z-10 keeps it above that container's own
 * background and below everything else in it.
 */
export function GlassBackdrop() {
  return <div aria-hidden="true" className="glass-backdrop pointer-events-none fixed inset-0 -z-10" />
}
