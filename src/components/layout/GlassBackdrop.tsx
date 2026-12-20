/**
 * The still, soft lime light behind a screen (docs/glass-ui-design.md, 4.2). Put it
 * first inside a fixed screen container: -z-10 keeps it above that container's own
 * background and below everything else in it.
 *
 * The same backdrop is drawn once more on top, only behind the iOS status bar: the status
 * bar is see-through, so scrolled content would otherwise show through the clock.
 */
export function GlassBackdrop() {
  return (
    <>
      <div aria-hidden="true" className="glass-backdrop pointer-events-none fixed inset-0 -z-10" />
      <div aria-hidden="true" className="status-bar-cover pointer-events-none fixed inset-0 z-20 bg-bg">
        <div className="glass-backdrop h-full" />
      </div>
    </>
  )
}
