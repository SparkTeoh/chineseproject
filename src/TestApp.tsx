import React from 'react';

function TestApp() {
  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#f0f0f0', 
      minHeight: '100vh',
      color: '#333',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: 'red', fontSize: '24px' }}>测试页面</h1>
      <p>如果你能看到这个页面，说明React正在工作！</p>
      <button 
        onClick={() => alert('按钮点击成功！')}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        点击测试
      </button>
    </div>
  );
}

export default TestApp;