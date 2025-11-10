import Layout from '@/layouts';
import { Provider } from 'react-redux';
import { store } from './store';
import { AutosaveProvider } from '@/components/AutosaveProvider';

function App() {
  return (
    <Provider store={store}>
      <AutosaveProvider>
        <Layout />
      </AutosaveProvider>
    </Provider>
  );
}

export default App;
