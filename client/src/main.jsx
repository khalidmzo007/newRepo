import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import rideShareStore from "./store/rideShareStore.jsx"
import { Provider } from 'react-redux';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={rideShareStore}>
      <App />
    </Provider>
  </StrictMode>,
)
