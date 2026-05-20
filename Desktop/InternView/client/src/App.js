
import './App.css';
import Navbar from './Components/navbar';
import Calculator from './Components/Calculator/Calculator';

function App() {
  return (
    <div className="App">
      <Navbar/>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: 'calc(100vh - 80px)',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px'
      }}>
        <Calculator/>
      </div>
    </div>
  );
}

export default App;
