function App() {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1 style={{ color: '#2d5016', marginBottom: '20px' }}>
        EarthSong Movement - Simple Test
      </h1>
      <p style={{ color: '#4a7c59' }}>
        If you can see this, React is working!
      </p>
      <a href="/course-invitation" style={{ 
        display: 'inline-block', 
        padding: '10px 20px', 
        backgroundColor: '#2d5016', 
        color: 'white', 
        textDecoration: 'none', 
        borderRadius: '8px',
        marginTop: '20px'
      }}>
        Go to Course Invitation
      </a>
    </div>
  );
}

export default App;