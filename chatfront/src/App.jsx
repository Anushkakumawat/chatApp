import { BrowserRouter as Router } from 'react-router-dom';
import RoutePage from './routes/route';
import { AuthProvider } from './components/Auth/AuthContext';

function App() {
  return (
      <AuthProvider>
        <RoutePage />
      </AuthProvider>
  );
}

export default App;
