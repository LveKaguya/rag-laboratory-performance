import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router'
import { AppRouter } from './AppRouter'
import { store } from './store'

export function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </Provider>
  )
}
