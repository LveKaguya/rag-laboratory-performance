import { renderToReadableStream, renderToStaticMarkup } from 'react-dom/server'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from './AppRouter'
import { createAppStore } from './store'

function route(path: string) {
  return (
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={[path]}>
        <AppRouter />
      </MemoryRouter>
    </Provider>
  )
}

describe('workspace loading boundaries', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('renders Knowledge Base immediately with its own document loading state', () => {
    const html = renderToStaticMarkup(route('/knowledge-base'))
    expect(html).toContain('<h1>Knowledge Base</h1>')
    expect(html).toContain('Loading documents…')
    expect(html).not.toContain('Loading Knowledge Base…')
  })

  it.each([
    ['/experiments', 'Experiments', 'Loading documents…'],
    ['/dashboard', 'Dashboard', 'No completed experiments yet'],
  ])('keeps navigation visible while %s loads and resolves the public entry', async (path, title, content) => {
    const page = route(path)
    const pending = renderToStaticMarkup(page)
    expect(pending).toContain('<nav aria-label="Workspace">')
    expect(pending).toContain('role="status"')
    expect(pending).toContain(`Loading ${title}…`)
    expect(pending).not.toContain(content)

    const stream = await renderToReadableStream(page)
    await stream.allReady
    const loaded = await new Response(stream).text()
    expect(loaded).toContain(`<h1>${title}</h1>`)
    expect(loaded).toContain(content)
    expect(loaded).not.toContain(`Loading ${title}…`)
  })
})
