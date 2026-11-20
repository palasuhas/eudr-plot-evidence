/**
 * PURPOSE
 *
 *   A helper for the browser checks: reads a result tile's words and the citation a person opens
 *   from its information button, so a check can prove each figure carries its source.
 *
 * SUMMARY
 *
 *   - Opens the source note the way a person would, reads it, and closes it again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readPlotSource(page, line)
 *     `line` is the tile's data-line, such as gfc2020 or hansen. Throws if the note does not open.
 *
 * → ./forest-baseline-browser.mjs
 */
export async function readPlotSource(page, line) {
  const selector = `[data-plot-answer] [data-line="${line}"]`
  return page.run(`(() => {
    const tile = document.querySelector(${JSON.stringify(selector)})
    const reading = tile.innerText
    const button = tile.querySelector('[data-source] button[popovertarget]')
    button.click()
    const note = document.getElementById(button.getAttribute('popovertarget'))
    if (!note.matches(':popover-open')) throw new Error('Source details did not open')
    const citation = note.innerText
    note.hidePopover()
    return reading + '\\n' + citation
  })()`)
}
